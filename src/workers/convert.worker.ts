import { toArrayBuffer } from "@/lib/bytes";
import { convertImage } from "@/lib/convert";
import type { WorkerConvertRequest, WorkerErr, WorkerOk, WorkerReady } from "@/workers/protocol";

const ready: WorkerReady = { type: "ready" };
self.postMessage(ready);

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
    batchSoFar: message.batchSoFar,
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
