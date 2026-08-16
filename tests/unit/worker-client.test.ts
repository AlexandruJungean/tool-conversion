import { afterEach, describe, expect, it, vi } from "vitest";
import { ConversionWorkerClient } from "@/lib/worker-client";

const workers: FakeWorker[] = [];

class FakeWorker {
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: (() => void) | null = null;
  terminated = false;
  messages: unknown[] = [];

  constructor() {
    workers.push(this);
    queueMicrotask(() => {
      this.onmessage?.({ data: { type: "ready" } } as MessageEvent);
    });
  }

  postMessage(message: unknown): void {
    this.messages.push(message);
  }

  terminate(): void {
    this.terminated = true;
  }
}

describe("ConversionWorkerClient", () => {
  afterEach(() => {
    workers.length = 0;
    vi.unstubAllGlobals();
  });

  it("rejects in-flight convert jobs as cancelled when terminated", async () => {
    vi.stubGlobal("Worker", FakeWorker);
    const client = new ConversionWorkerClient();
    expect(await client.start()).toBe(true);

    const job = client.convert({
      pairId: "jpeg-to-png",
      bytes: new Uint8Array([0xff, 0xd8, 0xff]),
    });
    await vi.waitFor(() => {
      expect(workers[0]?.messages.length).toBe(1);
    });
    client.terminate();

    const result = await job;
    expect(result).toMatchObject({ ok: false, error: { code: "cancelled" } });
    expect(client.isRunning()).toBe(false);
  });

  it("times out a stuck job and stops the worker when nothing else is pending", async () => {
    vi.stubGlobal("Worker", FakeWorker);
    const client = new ConversionWorkerClient();
    expect(await client.start()).toBe(true);

    const job = client.convert({
      pairId: "jpeg-to-png",
      bytes: new Uint8Array([0xff, 0xd8, 0xff]),
      timeoutMs: 20,
    });
    await vi.waitFor(() => {
      expect(workers[0]?.messages.length).toBe(1);
    });

    const result = await job;
    expect(result).toMatchObject({ ok: false, error: { code: "timeout" } });
    expect(client.isRunning()).toBe(false);
  });
});
