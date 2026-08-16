import { toArrayBuffer } from "@/lib/bytes";
import { probeAllPairs } from "@/lib/capability";
import { convertImage } from "@/lib/convert";
import { ObjectUrlRegistry } from "@/lib/object-urls";
import { PAIRS } from "@/lib/registry";
import { inspectBytes, inspectPair } from "@/lib/validation";
import { ConversionWorkerClient } from "@/lib/worker-client";
import type {
  ConvertOptions,
  ConvertResult,
  InspectResult,
  PairId,
  ProbeResult,
  ResourceCeilings,
} from "@/types/conversion";

export type Phase0ConvertInput = {
  pairId: PairId;
  bytes: Uint8Array;
  mime?: string;
  filename?: string;
  options?: ConvertOptions;
  ceilings?: ResourceCeilings;
  timeoutMs?: number;
  useWorker?: boolean;
};

export type Phase0SerializedResult = {
  ok: boolean;
  pairId?: PairId;
  mime?: string;
  extension?: string;
  width?: number;
  height?: number;
  sourceWidth?: number;
  sourceHeight?: number;
  orientation?: number;
  byteLength?: number;
  signatureHex?: string;
  bytesBase64?: string;
  objectUrl?: string;
  code?: string;
  message?: string;
};

export type Phase0Pixel = { r: number; g: number; b: number; a: number };

export type Phase0Api = {
  ready: true;
  pairs: typeof PAIRS;
  inspect: (bytes: Uint8Array, declared?: { mime?: string; filename?: string }) => InspectResult;
  inspectPair: typeof inspectPair;
  convert: (input: Phase0ConvertInput) => Promise<ConvertResult>;
  convertSerialized: (input: Phase0ConvertInput) => Promise<Phase0SerializedResult>;
  probeAll: () => Promise<ProbeResult[]>;
  readPixel: (bytes: Uint8Array, mime: string, x: number, y: number) => Promise<Phase0Pixel>;
  workerReady: boolean;
  preloadWorker: () => Promise<void>;
  createObjectUrl: (bytes: Uint8Array, mime: string) => string;
  revokeAll: () => void;
  objectUrlCount: () => number;
  terminateWorker: () => void;
};

function toHex(bytes: Uint8Array, length = 12): string {
  return Array.from(bytes.subarray(0, length))
    .map((value) => value.toString(16).padStart(2, "0"))
    .join(" ");
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function serialize(result: ConvertResult, objectUrl?: string): Phase0SerializedResult {
  if (!result.ok) {
    return { ok: false, code: result.error.code, message: result.error.message };
  }
  return {
    ok: true,
    pairId: result.pairId,
    mime: result.mime,
    extension: result.extension,
    width: result.width,
    height: result.height,
    sourceWidth: result.sourceWidth,
    sourceHeight: result.sourceHeight,
    orientation: result.orientation,
    byteLength: result.bytes.byteLength,
    signatureHex: toHex(result.bytes),
    bytesBase64: result.bytes.byteLength <= 512_000 ? toBase64(result.bytes) : undefined,
    objectUrl,
  };
}

export function createPhase0Api(): Phase0Api {
  const urls = new ObjectUrlRegistry();
  const worker = new ConversionWorkerClient();
  let workerReady = false;

  const convert = async (input: Phase0ConvertInput): Promise<ConvertResult> => {
    if (input.useWorker) {
      return worker.convert(input);
    }
    return convertImage(input);
  };

  return {
    ready: true,
    pairs: PAIRS,
    inspect: (bytes, declared = {}) => inspectBytes(bytes, declared),
    inspectPair,
    convert,
    convertSerialized: async (input) => {
      const result = await convert(input);
      if (!result.ok) {
        return serialize(result);
      }
      const objectUrl = urls.create(result.blob);
      return serialize(result, objectUrl);
    },
    probeAll: () => probeAllPairs(),
    readPixel: async (bytes, mime, x, y) => {
      const bitmap = await createImageBitmap(new Blob([toArrayBuffer(bytes)], { type: mime }));
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const context = canvas.getContext("2d");
      if (!context) {
        bitmap.close();
        throw new Error("2D context unavailable.");
      }
      context.drawImage(bitmap, 0, 0);
      const pixel = context.getImageData(x, y, 1, 1).data;
      bitmap.close();
      return { r: pixel[0] ?? 0, g: pixel[1] ?? 0, b: pixel[2] ?? 0, a: pixel[3] ?? 0 };
    },
    get workerReady() {
      return workerReady;
    },
    preloadWorker: async () => {
      await worker.start();
      workerReady = true;
    },
    createObjectUrl: (bytes, mime) => urls.create(new Blob([toArrayBuffer(bytes)], { type: mime })),
    revokeAll: () => urls.revokeAll(),
    objectUrlCount: () => urls.size(),
    terminateWorker: () => worker.terminate(),
  };
}

