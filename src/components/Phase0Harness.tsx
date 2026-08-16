"use client";

import { useEffect, useMemo, useState } from "react";
import { createPhase0Api, type Phase0SerializedResult } from "@/lib/phase0";
import { DEFAULT_JPEG_BACKGROUND, PAIRS, recommendedPair } from "@/lib/registry";
import { inspectBytes } from "@/lib/validation";
import type { PairId, ProbeResult } from "@/types/conversion";

export function Phase0Harness() {
  const api = useMemo(() => createPhase0Api(), []);
  const [pairId, setPairId] = useState<PairId>("jpeg-to-webp");
  const [background, setBackground] = useState(DEFAULT_JPEG_BACKGROUND);
  const [status, setStatus] = useState("Idle. Choose images to run the local Phase 0 harness.");
  const [probes, setProbes] = useState<ProbeResult[]>([]);
  const [lastResult, setLastResult] = useState<Phase0SerializedResult | null>(null);

  const selected = PAIRS.find((pair) => pair.id === pairId) ?? PAIRS[0]!;
  const showJpegBackground = selected.target === "jpeg";

  useEffect(() => {
    window.__FILEFLIP_PHASE0__ = api;
    api.preloadWorker();
    return () => {
      api.revokeAll();
      api.terminateWorker();
      delete window.__FILEFLIP_PHASE0__;
    };
  }, [api]);

  async function onFiles(fileList: FileList | null) {
    if (!fileList?.length) {
      return;
    }
    const file = fileList[0]!;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const inspected = inspectBytes(bytes, { mime: file.type, filename: file.name });
    if (!inspected.ok) {
      setStatus(inspected.error.message);
      setLastResult({ ok: false, code: inspected.error.code, message: inspected.error.message });
      return;
    }

    const nextPair = recommendedPair(inspected.format);
    setPairId(nextPair.id);
    setStatus(`Detected ${inspected.format.toUpperCase()}. Converting ${nextPair.label} locally.`);
    const result = await api.convertSerialized({
      pairId: nextPair.id,
      bytes,
      mime: file.type || inspected.mime,
      filename: file.name,
      options: { jpegBackground: background },
    });
    setLastResult(result);
    setStatus(result.ok ? `Converted to ${result.mime} (${result.byteLength} bytes).` : (result.message ?? "Conversion failed."));
  }

  async function runProbes() {
    setStatus("Running synthetic decode/encode probes…");
    const results = await api.probeAll();
    setProbes(results);
    const failed = results.filter((item) => !item.ok);
    setStatus(
      failed.length === 0
        ? "All six registry pairs passed the local capability probe."
        : `${failed.length} pair(s) failed the local capability probe.`,
    );
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] w-full max-w-3xl flex-col gap-6 px-4 py-8">
      <header className="space-y-2">
        <p className="text-sm font-semibold text-brand">FileFlip · Phase 0 harness</p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-text">
          Convert images without giving up your files
        </h1>
        <p className="max-w-2xl text-sm text-text-secondary">
          Files stay in this browser. This page is the local measurement harness, not the
          published converter. Pair routes, SEO pages, and the full MVP UI are not implemented.
        </p>
      </header>

      <section className="space-y-4 rounded-md bg-white/[0.03] p-4 ring-1 ring-white/5">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-40 flex-1 flex-col gap-1 text-sm text-text-secondary">
            Target pair
            <select
              className="rounded-md border border-white/10 bg-background-deep px-3 py-2 text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              value={pairId}
              onChange={(event) => setPairId(event.target.value as PairId)}
            >
              {PAIRS.map((pair) => (
                <option key={pair.id} value={pair.id}>
                  {pair.label}
                </option>
              ))}
            </select>
          </label>
          {showJpegBackground ? (
            <label className="flex flex-col gap-1 text-sm text-text-secondary">
              JPEG background
              <input
                type="color"
                value={background}
                onChange={(event) => setBackground(event.target.value.toUpperCase())}
                className="h-10 w-16 cursor-pointer rounded-md border border-white/10 bg-background-deep"
              />
            </label>
          ) : null}
        </div>

        <label className="flex cursor-pointer flex-col items-start gap-2 rounded-md border border-dashed border-brand/40 bg-brand/5 px-4 py-8 text-sm text-text-secondary focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand">
          <span className="font-medium text-text">Add images</span>
          <span>Drop or choose a still JPEG, PNG, or WebP. Conversion stays on this device.</span>
          <input
            className="sr-only"
            type="file"
            accept="image/jpeg,.jpg,.jpeg,image/png,.png,image/webp,.webp"
            onChange={(event) => {
              void onFiles(event.target.files);
              event.target.value = "";
            }}
          />
        </label>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void runProbes()}
            className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-background-deep transition-colors hover:bg-brand-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Run capability probes
          </button>
        </div>

        <p className="text-sm text-text-secondary" aria-live="polite">
          {status}
        </p>
        {lastResult ? (
          <pre className="overflow-x-auto rounded-md bg-background-deep p-3 text-xs text-text-muted">
            {JSON.stringify(lastResult, null, 2)}
          </pre>
        ) : null}
        {probes.length > 0 ? (
          <ul className="space-y-1 text-sm">
            {probes.map((probe) => (
              <li key={probe.pairId} className={probe.ok ? "text-product-accent" : "text-error"}>
                {probe.pairId}: {probe.ok ? `ok (${probe.elapsedMs} ms)` : probe.error?.message}
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </main>
  );
}
