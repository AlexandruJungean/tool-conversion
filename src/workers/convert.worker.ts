import { toArrayBuffer } from "@/lib/bytes";
import { convertImage } from "@/lib/convert";
import type { ConvertOptions, PairId, ResourceCeilings } from "@/types/conversion";

export type WorkerConvertRequest = {
  type: "convert";
  requestId: string;
  pairId: PairId;
  bytes: ArrayBuffer;
  mime?: string;
  filename?: string;
  options?: ConvertOptions;
  ceilings?: ResourceCeilings;
};

export type WorkerOk = {
  type: "ok";
  requestId: string;
  pairId: PairId;
  bytes: ArrayBuffer;
  mime: string;
  extension: string;
  width: number;
  height: number;
  sourceWidth: number;
  sourceHeight: number;
  orientation: number;
};

export type WorkerErr = {
  type: "error";
  requestId: string;
  code: string;
  message: string;
};

self.onmessage = async (event: MessageEvent<WorkerConvertRequest>) => {
  const message = event.data;
  if (!message || message.type !== "convert") {
    return;
  }

  const result = await convertImage({
    pairId: message.pairId,
    bytes: new Uint8Array(message.bytes),
    mime: message.mime,
    filename: message.filename,
    options: message.options,
    ceilings: message.ceilings,
  });

  if (!result.ok) {
    const response: WorkerErr = {
      type: "error",
      requestId: message.requestId,
      code: result.error.code,
      message: result.error.message,
    };
    self.postMessage(response);
    return;
  }

  const copy = toArrayBuffer(result.bytes);
  const response: WorkerOk = {
    type: "ok",
    requestId: message.requestId,
    pairId: result.pairId,
    bytes: copy,
    mime: result.mime,
    extension: result.extension,
    width: result.width,
    height: result.height,
    sourceWidth: result.sourceWidth,
    sourceHeight: result.sourceHeight,
    orientation: result.orientation,
  };
  self.postMessage(response, { transfer: [copy] });
};
