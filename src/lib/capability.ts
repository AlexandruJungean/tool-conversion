import { convertImage } from "@/lib/convert";
import { DEFAULT_JPEG_BACKGROUND, PAIRS } from "@/lib/registry";
import type { ConvertResult, ImageFormat, PairId, ProbeResult } from "@/types/conversion";

export type SyntheticSourceFactory = (format: ImageFormat) => Promise<Uint8Array>;

async function canvasSource(format: ImageFormat): Promise<Uint8Array> {
  const canvas = document.createElement("canvas");
  canvas.width = 8;
  canvas.height = 8;
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) {
    throw new Error("2D canvas context is unavailable.");
  }
  context.clearRect(0, 0, 8, 8);
  context.fillStyle = "rgba(255, 0, 0, 0.5)";
  context.fillRect(0, 0, 4, 8);
  context.fillStyle = "rgba(0, 0, 255, 1)";
  context.fillRect(4, 0, 4, 8);

  const mime = format === "jpeg" ? "image/jpeg" : format === "png" ? "image/png" : "image/webp";
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((value) => {
      if (value) {
        resolve(value);
      } else {
        reject(new Error(`Could not encode probe source as ${mime}.`));
      }
    }, mime);
  });
  if (blob.type && blob.type !== mime) {
    throw new Error(`Probe source encoder fell back to ${blob.type}.`);
  }
  return new Uint8Array(await blob.arrayBuffer());
}

export async function probePair(
  pairId: PairId,
  makeSource: SyntheticSourceFactory = canvasSource,
): Promise<ProbeResult> {
  const pair = PAIRS.find((item) => item.id === pairId);
  if (!pair) {
    return {
      pairId,
      ok: false,
      error: { code: "unregistered-pair", message: "Unknown pair." },
      elapsedMs: 0,
    };
  }

  const started = performance.now();
  let result: ConvertResult;
  try {
    const bytes = await makeSource(pair.source);
    result = await convertImage({
      pairId,
      bytes,
      mime: pair.source === "jpeg" ? "image/jpeg" : pair.source === "png" ? "image/png" : "image/webp",
      filename: `probe.${pair.source === "jpeg" ? "jpg" : pair.source}`,
      options: { jpegBackground: DEFAULT_JPEG_BACKGROUND },
    });
  } catch (error) {
    return {
      pairId,
      ok: false,
      error: {
        code: "capability-failed",
        message: error instanceof Error ? error.message : "Capability probe failed.",
      },
      elapsedMs: Math.round(performance.now() - started),
    };
  }

  const elapsedMs = Math.round(performance.now() - started);
  if (!result.ok) {
    return { pairId, ok: false, error: result.error, elapsedMs };
  }

  return {
    pairId,
    ok: true,
    outputMime: result.mime,
    width: result.width,
    height: result.height,
    elapsedMs,
  };
}

export async function probeAllPairs(
  makeSource: SyntheticSourceFactory = canvasSource,
): Promise<ProbeResult[]> {
  const results: ProbeResult[] = [];
  for (const pair of PAIRS) {
    results.push(await probePair(pair.id, makeSource));
  }
  return results;
}
