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
  batchSoFar?: { bytes: number; pixels: number };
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

export type WorkerReady = {
  type: "ready";
};

export type WorkerToMain = WorkerOk | WorkerErr | WorkerReady;
