import { toArrayBuffer } from "@/lib/bytes";
import { fail } from "@/lib/validation";
import type {
  ConvertOptions,
  ConvertResult,
  PairId,
  RejectionCode,
  ResourceCeilings,
} from "@/types/conversion";
import type { WorkerConvertRequest, WorkerToMain } from "@/workers/protocol";

const REJECTION_CODES: readonly RejectionCode[] = [
  "unsupported-format",
  "svg-rejected",
  "avif-rejected",
  "animation-rejected",
  "identity-pair",
  "unregistered-pair",
  "mime-mismatch",
  "extension-mismatch",
  "signature-mismatch",
  "malformed-input",
  "truncated-input",
  "decode-failed",
  "encode-failed",
  "encoder-fallback",
  "capability-failed",
  "over-file-bytes",
  "over-decoded-pixels",
  "over-longest-edge",
  "over-batch-bytes",
  "over-batch-pixels",
  "over-peak-memory",
  "timeout",
  "source-mismatch",
  "cancelled",
];

function asRejectionCode(code: string): RejectionCode {
  return REJECTION_CODES.includes(code as RejectionCode)
    ? (code as RejectionCode)
    : "capability-failed";
}

type Pending = {
  resolve: (result: ConvertResult) => void;
  timer: number | undefined;
};

export class ConversionWorkerClient {
  private worker: Worker | null = null;
  private readonly pending = new Map<string, Pending>();
  private nextId = 0;
  private started: Promise<boolean> | null = null;
  private resolveStarted: ((ok: boolean) => void) | null = null;

  start(): Promise<boolean> {
    if (this.started) {
      return this.started;
    }
    this.started = new Promise((resolve) => {
      const timer = self.setTimeout(() => finish(false), 8_000);
      const finish = (ok: boolean) => {
        if (this.resolveStarted) {
          self.clearTimeout(timer);
          this.resolveStarted = null;
          resolve(ok);
        }
      };
      this.resolveStarted = finish;
      try {
        this.worker = new Worker(new URL("../workers/convert.worker.ts", import.meta.url), {
          type: "module",
        });
      } catch {
        finish(false);
        return;
      }
      this.worker.onmessage = (event: MessageEvent<WorkerToMain>) => {
        const message = event.data;
        if (message.type === "ready") {
          this.resolveStarted?.(true);
          return;
        }
        const waiter = this.pending.get(message.requestId);
        if (!waiter) {
          return;
        }
        this.pending.delete(message.requestId);
        if (waiter.timer !== undefined) {
          self.clearTimeout(waiter.timer);
        }
        if (message.type === "error") {
          waiter.resolve({
            ok: false,
            error: fail(asRejectionCode(message.code), message.message),
          });
          return;
        }
        const bytes = new Uint8Array(message.bytes);
        waiter.resolve({
          ok: true,
          pairId: message.pairId,
          blob: new Blob([bytes], { type: message.mime }),
          bytes,
          mime: message.mime,
          extension: message.extension,
          width: message.width,
          height: message.height,
          sourceWidth: message.sourceWidth,
          sourceHeight: message.sourceHeight,
          orientation: message.orientation,
        });
      };
      this.worker.onerror = () => {
        this.resolveStarted?.(false);
        this.rejectAll("The conversion worker failed.", "capability-failed");
      };
    });
    return this.started;
  }

  isRunning(): boolean {
    return this.worker !== null;
  }

  async convert(input: {
    pairId: PairId;
    bytes: Uint8Array;
    mime?: string;
    filename?: string;
    options?: ConvertOptions;
    ceilings?: ResourceCeilings;
    timeoutMs?: number;
    batchSoFar?: { bytes: number; pixels: number };
  }): Promise<ConvertResult> {
    const started = await this.start();
    if (!started || !this.worker) {
      return { ok: false, error: fail("capability-failed", "The conversion worker is unavailable.") };
    }

    const requestId = `req-${this.nextId++}`;
    const copy = toArrayBuffer(input.bytes);

    return new Promise((resolve) => {
      const timer =
        input.timeoutMs && Number.isFinite(input.timeoutMs)
          ? self.setTimeout(() => {
              this.pending.delete(requestId);
              resolve({
                ok: false,
                error: fail("timeout", `Conversion exceeded ${input.timeoutMs} ms.`),
              });
              if (this.pending.size === 0) {
                this.abandonWorker();
              }
            }, input.timeoutMs)
          : undefined;

      this.pending.set(requestId, { resolve, timer });

      const message: WorkerConvertRequest = {
        type: "convert",
        requestId,
        pairId: input.pairId,
        bytes: copy,
        mime: input.mime,
        filename: input.filename,
        options: input.options,
        ceilings: input.ceilings,
        batchSoFar: input.batchSoFar,
      };
      this.worker?.postMessage(message, [copy]);
    });
  }

  terminate(): void {
    this.rejectAll("The conversion worker was terminated.", "cancelled");
    this.abandonWorker();
  }

  private abandonWorker(): void {
    this.worker?.terminate();
    this.worker = null;
    this.started = null;
    this.resolveStarted = null;
  }

  private rejectAll(message: string, code: "cancelled" | "capability-failed"): void {
    for (const [id, waiter] of this.pending) {
      if (waiter.timer !== undefined) {
        self.clearTimeout(waiter.timer);
      }
      waiter.resolve({ ok: false, error: fail(code, message) });
      this.pending.delete(id);
    }
  }
}
