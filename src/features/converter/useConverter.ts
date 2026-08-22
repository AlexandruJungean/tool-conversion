"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { probeAllPairs } from "@/lib/capability";
import { toArrayBuffer } from "@/lib/bytes";
import { PROPOSED_CEILINGS } from "@/lib/ceilings";
import { convertImage } from "@/lib/convert";
import { clampQuality, ENCODER_DEFAULTS } from "@/lib/defaults";
import { LimitPool } from "@/lib/limit-pool";
import { ObjectUrlRegistry } from "@/lib/object-urls";
import {
  DEFAULT_JPEG_BACKGROUND,
  FORMATS,
  findPair,
  recommendedPair,
  targetsFor,
  type ConversionPair,
} from "@/lib/registry";
import { acceptAttribute, outputFilename, uniqueOutputName, zipFilename } from "@/lib/names";
import { fail, gateBatchTotals, inspectBytes, sourceMismatchError } from "@/lib/validation";
import { ConversionWorkerClient } from "@/lib/worker-client";
import { createZip } from "@/lib/zip";
import type {
  ConversionError,
  ConvertOptions,
  ConvertSuccess,
  ImageFormat,
  PairId,
} from "@/types/conversion";

export type QueueStatus = "pending" | "validating" | "converting" | "done" | "error";

export type QueueItem = {
  id: string;
  filename: string;
  mime: string;
  bytes: Uint8Array;
  sourceFormat?: ImageFormat;
  status: QueueStatus;
  error?: ConversionError;
  result?: ConvertSuccess;
  previewUrl?: string;
  downloadUrl?: string;
  downloadName?: string;
  reservedBytes?: boolean;
};

export type ConverterMode = "home" | "pair";

type ConverterState = {
  items: QueueItem[];
  source: ImageFormat | null;
  target: ImageFormat | null;
  jpegBackground: string;
  quality: number;
  maxWidth: string;
  maxHeight: string;
  lockAspect: boolean;
  pairDisabled: boolean;
  pairDisableReason?: string;
  failedPairs: Partial<Record<PairId, string>>;
};

const INITIAL: ConverterState = {
  items: [],
  source: null,
  target: null,
  jpegBackground: DEFAULT_JPEG_BACKGROUND,
  quality: ENCODER_DEFAULTS.webpQuality,
  maxWidth: "",
  maxHeight: "",
  lockAspect: true,
  pairDisabled: false,
  failedPairs: {},
};

function nextId(): string {
  return `item-${crypto.randomUUID()}`;
}

function parseDimension(value: string): number | undefined {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return Math.round(parsed);
}

function itemPixels(item: QueueItem): number {
  if (!item.result) {
    return 0;
  }
  return item.result.sourceWidth * item.result.sourceHeight;
}

function homepageTarget(
  source: ImageFormat,
  failed: Partial<Record<PairId, string>>,
): ImageFormat {
  const recommended = recommendedPair(source);
  if (!failed[recommended.id]) {
    return recommended.target;
  }
  for (const target of targetsFor(source)) {
    const found = findPair(source, target);
    if (found && !failed[found.id]) {
      return target;
    }
  }
  return recommended.target;
}

function createSerialLock(): <T>(fn: () => T) => Promise<T> {
  let tail = Promise.resolve();
  return function withLock<T>(fn: () => T): Promise<T> {
    const run = tail.then(fn, fn);
    tail = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  };
}

export function useConverter(mode: ConverterMode, lockedPair?: ConversionPair) {
  const urls = useMemo(() => new ObjectUrlRegistry(), []);
  const worker = useMemo(() => new ConversionWorkerClient(), []);
  const pool = useMemo(() => new LimitPool(PROPOSED_CEILINGS.maxConcurrency), []);
  const generation = useRef(0);
  const batchBytes = useRef(0);
  const batchPixels = useRef(0);
  const withPixelLock = useMemo(() => createSerialLock(), []);
  const [state, setState] = useState<ConverterState>(() => ({
    ...INITIAL,
    target: lockedPair?.target ?? null,
    source: lockedPair?.source ?? null,
    quality:
      lockedPair?.target === "jpeg" ? ENCODER_DEFAULTS.jpegQuality : ENCODER_DEFAULTS.webpQuality,
  }));

  const pair: ConversionPair | undefined = useMemo(() => {
    if (lockedPair) {
      return lockedPair;
    }
    if (state.source && state.target) {
      return findPair(state.source, state.target);
    }
    return undefined;
  }, [lockedPair, state.source, state.target]);

  const options: ConvertOptions = useMemo(
    () => ({
      jpegBackground: state.jpegBackground,
      quality: state.quality,
      maxWidth: parseDimension(state.maxWidth),
      maxHeight: parseDimension(state.maxHeight),
      lockAspect: state.lockAspect,
    }),
    [state.jpegBackground, state.quality, state.maxWidth, state.maxHeight, state.lockAspect],
  );

  const disposeItemUrls = useCallback(
    (item: QueueItem) => {
      if (item.previewUrl) {
        urls.revoke(item.previewUrl);
      }
      if (item.downloadUrl && item.downloadUrl !== item.previewUrl) {
        urls.revoke(item.downloadUrl);
      }
    },
    [urls],
  );

  const convertOne = useCallback(
    async (item: QueueItem, activePair: ConversionPair, activeOptions: ConvertOptions, gen: number) => {
      await pool.run(async () => {
        if (generation.current !== gen) {
          return;
        }

        setState((current) => ({
          ...current,
          items: current.items.map((entry) =>
            entry.id === item.id ? { ...entry, status: "converting", error: undefined } : entry,
          ),
        }));

        const request = {
          pairId: activePair.id,
          bytes: item.bytes,
          mime: item.mime,
          filename: item.filename,
          options: activeOptions,
          ceilings: PROPOSED_CEILINGS,
          batchSoFar: {
            bytes: Math.max(0, batchBytes.current - item.bytes.byteLength),
            pixels: batchPixels.current,
          },
        };

        let result = await worker.convert({
          ...request,
          timeoutMs: PROPOSED_CEILINGS.processingTimeoutMs,
        });
        if (generation.current !== gen) {
          return;
        }
        if (!result.ok && result.error.code === "capability-failed") {
          result = await convertImage(request);
        }
        if (generation.current !== gen) {
          return;
        }

        if (result.ok) {
          const pixels = result.sourceWidth * result.sourceHeight;
          const pixelError = await withPixelLock(() => {
            const error = gateBatchTotals(
              { bytes: 0, pixels: batchPixels.current + pixels },
              {
                maxBatchBytes: Number.POSITIVE_INFINITY,
                maxBatchPixels: PROPOSED_CEILINGS.maxBatchPixels,
              },
            );
            if (error) {
              return error;
            }
            batchPixels.current += pixels;
            return undefined;
          });
          if (pixelError) {
            result = { ok: false, error: pixelError };
          }
        }

        if (generation.current !== gen) {
          return;
        }

        setState((current) => ({
          ...current,
          items: current.items.map((entry) => {
            if (entry.id !== item.id) {
              return entry;
            }
            disposeItemUrls(entry);
            if (!result.ok) {
              return { ...entry, status: "error", error: result.error, result: undefined };
            }
            const previewUrl = urls.create(result.blob);
            const taken = new Set(
              current.items
                .filter((other) => other.id !== entry.id && other.downloadName)
                .map((other) => other.downloadName as string),
            );
            return {
              ...entry,
              status: "done",
              error: undefined,
              result,
              previewUrl,
              downloadUrl: previewUrl,
              downloadName: uniqueOutputName(outputFilename(entry.filename, result.extension), taken),
            };
          }),
        }));
      });
    },
    [disposeItemUrls, pool, urls, withPixelLock, worker],
  );

  const reconvertMatching = useCallback(
    (activePair: ConversionPair, activeOptions: ConvertOptions) => {
      const gen = ++generation.current;
      worker.terminate();
      batchPixels.current = 0;
      setState((current) => {
        const nextItems = current.items.map((item) => {
          if (item.error?.code === "source-mismatch" || !item.sourceFormat) {
            return item;
          }
          if (item.sourceFormat !== activePair.source) {
            return item;
          }
          disposeItemUrls(item);
          return {
            ...item,
            status: "pending" as const,
            error: undefined,
            result: undefined,
            previewUrl: undefined,
            downloadUrl: undefined,
            downloadName: undefined,
          };
        });
        queueMicrotask(() => {
          for (const item of nextItems) {
            if (item.status === "pending" && item.sourceFormat === activePair.source) {
              void convertOne(item, activePair, activeOptions, gen);
            }
          }
        });
        return { ...current, items: nextItems };
      });
    },
    [convertOne, disposeItemUrls, worker],
  );

  const addFiles = useCallback(
    async (files: File[]) => {
      if (lockedPair && state.failedPairs[lockedPair.id]) {
        return;
      }
      const gen = generation.current;
      const additions: QueueItem[] = [];
      let nextSource = state.source;
      let nextTarget = state.target;

      for (const file of files) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        if (generation.current !== gen) {
          return;
        }
        const inspected = inspectBytes(
          bytes,
          { mime: file.type, filename: file.name },
          PROPOSED_CEILINGS,
        );
        if (!inspected.ok) {
          additions.push({
            id: nextId(),
            filename: file.name || "untitled",
            mime: file.type,
            bytes,
            status: "error",
            error: inspected.error,
          });
          continue;
        }

        if (!nextSource) {
          nextSource = inspected.format;
          nextTarget = lockedPair?.target ?? homepageTarget(inspected.format, state.failedPairs);
        }

        if (inspected.format !== nextSource) {
          additions.push({
            id: nextId(),
            filename: file.name || "untitled",
            mime: file.type,
            bytes,
            sourceFormat: inspected.format,
            status: "error",
            error: sourceMismatchError(nextSource, inspected.format),
          });
          continue;
        }

        const batchError = gateBatchTotals(
          { bytes: batchBytes.current + bytes.byteLength, pixels: batchPixels.current },
          PROPOSED_CEILINGS,
        );
        if (batchError) {
          additions.push({
            id: nextId(),
            filename: file.name || "untitled",
            mime: file.type || inspected.mime,
            bytes,
            sourceFormat: inspected.format,
            status: "error",
            error: batchError,
          });
          continue;
        }

        batchBytes.current += bytes.byteLength;
        additions.push({
          id: nextId(),
          filename: file.name || "untitled",
          mime: file.type || inspected.mime,
          bytes,
          sourceFormat: inspected.format,
          status: "pending",
          reservedBytes: true,
        });
      }

      const activePair =
        lockedPair ?? (nextSource && nextTarget ? findPair(nextSource, nextTarget) : undefined);
      const quality =
        activePair?.target === "jpeg" ? ENCODER_DEFAULTS.jpegQuality : ENCODER_DEFAULTS.webpQuality;
      const pairFailed = activePair ? Boolean(state.failedPairs[activePair.id]) : false;

      const capabilityError = pairFailed
        ? fail(
            "capability-failed",
            (activePair && state.failedPairs[activePair.id]) ||
              "This conversion is unavailable in this browser.",
          )
        : undefined;

      setState((current) => ({
        ...current,
        source: nextSource,
        target: nextTarget,
        quality: current.items.length === 0 && nextTarget ? quality : current.quality,
        pairDisabled: pairFailed,
        pairDisableReason: activePair ? state.failedPairs[activePair.id] : current.pairDisableReason,
        items: [
          ...current.items,
          ...additions.map((item) =>
            capabilityError && item.status === "pending"
              ? { ...item, status: "error" as const, error: capabilityError }
              : item,
          ),
        ],
      }));

      if (!activePair || pairFailed) {
        return;
      }
      const activeOptions = {
        ...options,
        quality: state.items.length === 0 && nextTarget ? quality : options.quality,
      };
      for (const item of additions) {
        if (item.status === "pending") {
          void convertOne(item, activePair, activeOptions, generation.current);
        }
      }
    },
    [convertOne, lockedPair, options, state.failedPairs, state.items.length, state.source, state.target],
  );

  const setSource = useCallback(
    (source: ImageFormat | null) => {
      if (lockedPair || state.items.length > 0) {
        return;
      }
      if (!source) {
        setState((current) => ({
          ...current,
          source: null,
          target: null,
          pairDisabled: false,
          pairDisableReason: undefined,
        }));
        return;
      }
      const target = homepageTarget(source, state.failedPairs);
      const quality = target === "jpeg" ? ENCODER_DEFAULTS.jpegQuality : ENCODER_DEFAULTS.webpQuality;
      const found = findPair(source, target);
      const failed = found ? state.failedPairs[found.id] : undefined;
      setState((current) => ({
        ...current,
        source,
        target,
        quality,
        pairDisabled: Boolean(failed),
        pairDisableReason: failed,
      }));
    },
    [lockedPair, state.failedPairs, state.items.length],
  );

  const setTarget = useCallback(
    (target: ImageFormat) => {
      if (lockedPair || !state.source) {
        return;
      }
      const nextPair = findPair(state.source, target);
      if (!nextPair) {
        return;
      }
      const quality = target === "jpeg" ? ENCODER_DEFAULTS.jpegQuality : ENCODER_DEFAULTS.webpQuality;
      const nextOptions = { ...options, quality };
      const failed = state.failedPairs[nextPair.id];
      setState((current) => ({
        ...current,
        target,
        quality,
        pairDisabled: Boolean(failed),
        pairDisableReason: failed,
      }));
      if (failed) {
        return;
      }
      reconvertMatching(nextPair, nextOptions);
    },
    [lockedPair, options, reconvertMatching, state.failedPairs, state.source],
  );

  const setJpegBackground = useCallback(
    (jpegBackground: string) => {
      const nextOptions = { ...options, jpegBackground };
      setState((current) => ({ ...current, jpegBackground }));
      if (pair && pair.target === "jpeg") {
        reconvertMatching(pair, nextOptions);
      }
    },
    [options, pair, reconvertMatching],
  );

  const setQuality = useCallback((quality: number) => {
    setState((current) => ({ ...current, quality }));
  }, []);

  const applyQuality = useCallback(() => {
    const fallback = pair?.target === "jpeg" ? ENCODER_DEFAULTS.jpegQuality : ENCODER_DEFAULTS.webpQuality;
    const quality = clampQuality(state.quality, fallback);
    const nextOptions = { ...options, quality };
    setState((current) => ({ ...current, quality }));
    if (pair) {
      reconvertMatching(pair, nextOptions);
    }
  }, [options, pair, reconvertMatching, state.quality]);

  const setMaxWidth = useCallback((maxWidth: string) => {
    setState((current) => ({ ...current, maxWidth }));
  }, []);

  const setMaxHeight = useCallback((maxHeight: string) => {
    setState((current) => ({ ...current, maxHeight }));
  }, []);

  const applyDimensions = useCallback(() => {
    if (pair) {
      reconvertMatching(pair, options);
    }
  }, [options, pair, reconvertMatching]);

  const setLockAspect = useCallback(
    (lockAspect: boolean) => {
      const nextOptions = { ...options, lockAspect };
      setState((current) => ({ ...current, lockAspect }));
      if (pair && (state.maxWidth || state.maxHeight)) {
        reconvertMatching(pair, nextOptions);
      }
    },
    [options, pair, reconvertMatching, state.maxHeight, state.maxWidth],
  );

  const resetDefaults = useCallback(() => {
    const quality = pair?.target === "jpeg" ? ENCODER_DEFAULTS.jpegQuality : ENCODER_DEFAULTS.webpQuality;
    const nextOptions = {
      jpegBackground: DEFAULT_JPEG_BACKGROUND,
      quality,
      maxWidth: undefined,
      maxHeight: undefined,
      lockAspect: true,
    };
    setState((current) => ({
      ...current,
      jpegBackground: DEFAULT_JPEG_BACKGROUND,
      quality,
      maxWidth: "",
      maxHeight: "",
      lockAspect: true,
    }));
    if (pair) {
      reconvertMatching(pair, nextOptions);
    }
  }, [pair, reconvertMatching]);

  const removeItem = useCallback(
    (id: string) => {
      setState((current) => {
        const item = current.items.find((entry) => entry.id === id);
        if (item) {
          disposeItemUrls(item);
          if (item.reservedBytes) {
            batchBytes.current = Math.max(0, batchBytes.current - item.bytes.byteLength);
          }
          batchPixels.current = Math.max(0, batchPixels.current - itemPixels(item));
        }
        const remaining = current.items.filter((entry) => entry.id !== id);
        if (!lockedPair) {
          const hasBatchSource = remaining.some(
            (entry) =>
              entry.sourceFormat === current.source && entry.error?.code !== "source-mismatch",
          );
          if (!hasBatchSource) {
            return {
              ...current,
              items: remaining,
              source: null,
              target: null,
              pairDisabled: false,
              pairDisableReason: undefined,
            };
          }
        }
        return { ...current, items: remaining };
      });
    },
    [disposeItemUrls, lockedPair],
  );

  const retryItem = useCallback(
    (id: string) => {
      if (!pair) {
        return;
      }
      const item = state.items.find((entry) => entry.id === id);
      if (!item || item.error?.code === "source-mismatch") {
        return;
      }
      void convertOne(item, pair, options, generation.current);
    },
    [convertOne, options, pair, state.items],
  );

  const reset = useCallback(() => {
    generation.current += 1;
    batchBytes.current = 0;
    batchPixels.current = 0;
    for (const item of state.items) {
      disposeItemUrls(item);
    }
    urls.revokeAll();
    worker.terminate();
    setState((current) => ({
      ...INITIAL,
      failedPairs: current.failedPairs,
      source: lockedPair?.source ?? null,
      target: lockedPair?.target ?? null,
      quality:
        lockedPair?.target === "jpeg" ? ENCODER_DEFAULTS.jpegQuality : ENCODER_DEFAULTS.webpQuality,
      pairDisabled: lockedPair ? Boolean(current.failedPairs[lockedPair.id]) : false,
      pairDisableReason: lockedPair ? current.failedPairs[lockedPair.id] : undefined,
    }));
  }, [disposeItemUrls, lockedPair, state.items, urls, worker]);

  const downloadZip = useCallback(() => {
    if (!pair) {
      return;
    }
    const taken = new Set<string>();
    const entries = state.items
      .filter((item) => item.status === "done" && item.result)
      .map((item) => ({
        name: uniqueOutputName(
          item.downloadName ?? outputFilename(item.filename, item.result!.extension),
          taken,
        ),
        bytes: item.result!.bytes,
      }));
    if (entries.length === 0) {
      return;
    }
    const zip = createZip(entries);
    const blob = new Blob([toArrayBuffer(zip)], { type: "application/zip" });
    const url = urls.create(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = zipFilename(pair);
    anchor.click();
  }, [pair, state.items, urls]);

  useEffect(() => {
    try {
      void worker.start();
    } catch {
      // convertOne falls back to the main-thread pipeline when the worker is down.
    }
    void probeAllPairs().then((results) => {
      const failed: Partial<Record<PairId, string>> = {};
      for (const result of results) {
        if (!result.ok) {
          failed[result.pairId] =
            result.error?.message ?? "This conversion is unavailable in this browser.";
        }
      }
      setState((current) => {
        const activeId = lockedPair?.id ?? (current.source && current.target
          ? findPair(current.source, current.target)?.id
          : undefined);
        return {
          ...current,
          failedPairs: failed,
          pairDisabled: activeId ? Boolean(failed[activeId]) : false,
          pairDisableReason: activeId ? failed[activeId] : undefined,
        };
      });
    });
    return () => {
      generation.current += 1;
      urls.revokeAll();
      worker.terminate();
    };
  }, [lockedPair?.id, urls, worker]);

  const doneCount = state.items.filter((item) => item.status === "done").length;
  const errorCount = state.items.filter((item) => item.status === "error").length;
  const busy = state.items.some((item) => item.status === "pending" || item.status === "converting");

  return {
    mode,
    pair,
    ...state,
    options,
    accept: acceptAttribute(),
    availableTargets: state.source ? targetsFor(state.source) : [],
    isTargetDisabled: (target: ImageFormat) => {
      if (!state.source) {
        return false;
      }
      const found = findPair(state.source, target);
      return Boolean(found && state.failedPairs[found.id]);
    },
    doneCount,
    errorCount,
    busy,
    addFiles,
    setSource,
    setTarget,
    setJpegBackground,
    setQuality,
    applyQuality,
    setMaxWidth,
    setMaxHeight,
    applyDimensions,
    setLockAspect,
    resetDefaults,
    removeItem,
    retryItem,
    reset,
    downloadZip,
    formatLabel: (format: ImageFormat) => FORMATS[format].label,
  };
}
