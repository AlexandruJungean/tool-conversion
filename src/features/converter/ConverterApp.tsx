"use client";

import { useEffect, useRef } from "react";
import type { ConversionPair } from "@/lib/registry";
import { collectClipboardFiles } from "@/lib/clipboard";
import { PRODUCT_NAME } from "@/lib/env";
import { pairCopy } from "@/lib/pair-copy";
import { useConverter, type ConverterMode } from "@/features/converter/useConverter";
import type { ImageFormat } from "@/types/conversion";

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

type Props = {
  mode: ConverterMode;
  pair?: ConversionPair;
};

export function ConverterApp({ mode, pair: lockedPair }: Props) {
  const addInput = useRef<HTMLInputElement>(null);
  const converter = useConverter(mode, lockedPair);

  useEffect(() => {
    if (mode === "pair") {
      addInput.current?.focus();
    }
  }, [mode]);

  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      const files = collectClipboardFiles(event.clipboardData);
      if (files.length === 0) {
        return;
      }
      event.preventDefault();
      void converter.addFiles(files);
    }
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [converter]);

  const showJpegBackground = converter.pair?.target === "jpeg";
  const showQuality = converter.pair?.target === "jpeg" || converter.pair?.target === "webp";
  const heading =
    mode === "pair" && lockedPair
      ? `Convert ${lockedPair.label}`
      : "Convert images without giving up your files";

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
      <header className="space-y-2">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          {mode === "home" ? (
            <h1 className="font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
              {PRODUCT_NAME}
            </h1>
          ) : (
            <p className="font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
              {PRODUCT_NAME}
            </p>
          )}
          <p className="text-sm font-semibold text-brand-light">by Alex Jungean</p>
        </div>
        {mode === "pair" && lockedPair ? (
          <h1 className="font-display text-2xl font-semibold tracking-tight text-text sm:text-3xl">
            {heading}
          </h1>
        ) : (
          <p className="mt-2 max-w-2xl text-text-secondary">{heading}</p>
        )}
        <p className="max-w-2xl text-sm text-text-secondary">
          Files stay in this browser. Nothing is uploaded. Choose still JPEG, PNG, or WebP
          images to convert locally.{" "}
          <a href="/privacy" className="text-brand-light underline underline-offset-2">
            How files are handled
          </a>
          {" · "}
          <a href="/terms" className="text-brand-light underline underline-offset-2">
            Terms
          </a>
        </p>
      </header>

      <section className="space-y-4 rounded-md bg-white/[0.03] p-4 ring-1 ring-white/5">
        <div className="flex flex-wrap items-end gap-3">
          <p className="text-sm text-text-secondary" aria-live="polite">
            {converter.source
              ? `Source: ${converter.formatLabel(converter.source)}`
              : mode === "pair" && lockedPair
                ? `Source: ${lockedPair.source.toUpperCase()}`
                : "Source: detect from the first valid file"}
          </p>
          <label className="flex min-w-40 flex-1 flex-col gap-1 text-sm text-text-secondary">
            Target
            <select
              className={`rounded-md border border-white/10 bg-background-deep px-3 py-2 text-text ${FOCUS}`}
              value={converter.target ?? lockedPair?.target ?? ""}
              disabled={mode === "pair" || !converter.source}
              aria-label="Conversion target"
              onChange={(event) => converter.setTarget(event.target.value as ImageFormat)}
            >
              {mode === "pair" && lockedPair ? (
                <option value={lockedPair.target}>{lockedPair.label}</option>
              ) : converter.availableTargets.length > 0 ? (
                converter.availableTargets.map((target) => (
                  <option key={target} value={target} disabled={converter.isTargetDisabled(target)}>
                    {converter.formatLabel(target)}
                  </option>
                ))
              ) : (
                <option value="">Waiting for a file</option>
              )}
            </select>
          </label>
          {showJpegBackground ? (
            <label className="flex flex-col gap-1 text-sm text-text-secondary">
              JPEG background
              <input
                type="color"
                value={converter.jpegBackground}
                onChange={(event) => converter.setJpegBackground(event.target.value.toUpperCase())}
                className={`h-10 w-16 cursor-pointer rounded-md border border-white/10 bg-background-deep ${FOCUS}`}
              />
            </label>
          ) : null}
        </div>

        <details className="rounded-md border border-white/10 bg-background-deep/60 px-3 py-2 text-sm">
          <summary className={`cursor-pointer font-medium text-text ${FOCUS}`}>
            Advanced settings
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {showQuality ? (
              <label className="flex flex-col gap-1 text-text-secondary">
                Quality
                <input
                  type="number"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={converter.quality}
                  onChange={(event) => converter.setQuality(Number(event.target.value))}
                  onBlur={() => converter.applyQuality()}
                  className={`rounded-md border border-white/10 bg-background px-3 py-2 text-text ${FOCUS}`}
                />
              </label>
            ) : null}
            <label className="flex flex-col gap-1 text-text-secondary">
              Max width
              <input
                type="number"
                min={1}
                inputMode="numeric"
                value={converter.maxWidth}
                onChange={(event) => converter.setMaxWidth(event.target.value)}
                onBlur={() => converter.applyDimensions()}
                className={`rounded-md border border-white/10 bg-background px-3 py-2 text-text ${FOCUS}`}
              />
            </label>
            <label className="flex flex-col gap-1 text-text-secondary">
              Max height
              <input
                type="number"
                min={1}
                inputMode="numeric"
                value={converter.maxHeight}
                onChange={(event) => converter.setMaxHeight(event.target.value)}
                onBlur={() => converter.applyDimensions()}
                className={`rounded-md border border-white/10 bg-background px-3 py-2 text-text ${FOCUS}`}
              />
            </label>
          </div>
          <label className="mt-3 flex items-center gap-2 text-text-secondary">
            <input
              type="checkbox"
              checked={converter.lockAspect}
              onChange={(event) => converter.setLockAspect(event.target.checked)}
              className={FOCUS}
            />
            Lock aspect ratio
          </label>
          <button
            type="button"
            onClick={() => converter.resetDefaults()}
            className={`mt-3 text-sm text-brand-light underline-offset-2 hover:underline ${FOCUS}`}
          >
            Reset to recommended defaults
          </button>
        </details>

        <label
          data-testid="add-images-zone"
          className="flex cursor-pointer flex-col items-start gap-2 rounded-md border border-dashed border-brand/40 bg-brand/5 px-4 py-8 text-sm text-text-secondary focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            void converter.addFiles(Array.from(event.dataTransfer.files));
          }}
        >
          <span className="font-medium text-text">Add images</span>
          <span>
            Drop or choose still images. Valid files convert automatically. Clipboard image
            files are accepted; pasted URLs are ignored.
          </span>
          <input
            ref={addInput}
            id="add-images"
            className="sr-only"
            type="file"
            multiple
            accept={converter.accept}
            disabled={mode === "pair" && converter.pairDisabled}
            onChange={(event) => {
              void converter.addFiles(Array.from(event.target.files ?? []));
              event.target.value = "";
            }}
          />
        </label>

        {converter.pairDisabled ? (
          <p className="text-sm text-error" role="alert">
            {converter.pairDisableReason}
          </p>
        ) : null}

        <p className="text-sm text-text-secondary" aria-live="polite">
          {converter.items.length === 0
            ? "No images yet."
            : `${converter.doneCount} ready, ${converter.errorCount} with errors${converter.busy ? ", converting…" : ""}`}
        </p>

        {converter.items.length > 0 ? (
          <ul className="space-y-2">
            {converter.items.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center gap-3 rounded-md bg-background-deep px-3 py-2 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-text">{item.filename}</p>
                  <p className={item.status === "error" ? "text-error" : "text-text-muted"}>
                    {item.status === "done"
                      ? `${item.downloadName} · ${item.result?.width}×${item.result?.height}`
                      : item.status === "converting"
                        ? "Converting locally…"
                        : item.error?.message ?? item.status}
                  </p>
                </div>
                {item.previewUrl ? (
                  // Blob previews are local object URLs, not remote images.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.previewUrl}
                    alt={`Preview of ${item.downloadName ?? item.filename}`}
                    className="h-12 w-12 rounded-md object-cover"
                  />
                ) : null}
                {item.downloadUrl && item.downloadName ? (
                  <a
                    href={item.downloadUrl}
                    download={item.downloadName}
                    className={`text-brand-light underline-offset-2 hover:underline ${FOCUS}`}
                  >
                    Download
                  </a>
                ) : null}
                {item.status === "error" && item.error?.code !== "source-mismatch" ? (
                  <button
                    type="button"
                    onClick={() => converter.retryItem(item.id)}
                    className={`text-text-secondary ${FOCUS}`}
                  >
                    Retry
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => converter.removeItem(item.id)}
                  className={`text-text-muted ${FOCUS}`}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => converter.downloadZip()}
            disabled={converter.doneCount === 0}
            className={`rounded-md bg-brand px-4 py-2 text-sm font-semibold text-background-deep transition-colors hover:bg-brand-light disabled:opacity-40 ${FOCUS}`}
          >
            Download ZIP
          </button>
          <button
            type="button"
            onClick={() => converter.reset()}
            className={`rounded-md border border-white/10 px-4 py-2 text-sm text-text-secondary ${FOCUS}`}
          >
            Reset
          </button>
        </div>
      </section>

      {mode === "pair" && lockedPair ? <PairSupportingCopy pair={lockedPair} /> : <HomeSupportingCopy />}
    </main>
  );
}

function HomeSupportingCopy() {
  return (
    <section data-testid="home-copy" className="space-y-4 text-sm text-text-secondary">
      <h2 className="font-display text-xl font-medium text-text">What File Conversion converts</h2>
      <p>
        The homepage detects the first valid still JPEG, PNG, or WebP and starts the
        documented target: JPEG → WebP, PNG → WebP, or WebP → PNG. You can change the
        target without opening settings. Same-format conversion, AVIF, SVG, and animation
        are rejected locally.
      </p>
      <div>
        <h3 className="font-medium text-text">Limitation</h3>
        <p className="mt-1">
          Output is browser Canvas encoding, not a lossless restore. The measured longest
          edge is 2048 px. Encoded files above 16 MiB are rejected before decode. Files
          never leave this browser after the page assets load.
        </p>
      </div>
      <div>
        <h2 className="font-display text-xl font-medium text-text">Questions</h2>
        <dl className="mt-3 space-y-3">
          <div>
            <dt className="font-medium text-text">Are files uploaded?</dt>
            <dd className="mt-1">
              No. Conversion runs in this browser. There is no account, upload endpoint, or
              remote codec.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-text">Where are the other pair pages?</dt>
            <dd className="mt-1">
              Each published pair has its own route under /convert, for example JPEG → PNG
              and WebP → JPEG. Identity pairs return 404.
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function PairSupportingCopy({ pair }: { pair: ConversionPair }) {
  const copy = pairCopy(pair.id);
  return (
    <section data-testid="pair-copy" className="space-y-4 text-sm text-text-secondary">
      <h2 className="font-display text-xl font-medium text-text">{pair.label}</h2>
      <p>{copy.lede}</p>
      <div>
        <h3 className="font-medium text-text">Example</h3>
        <p className="mt-1">{copy.example}</p>
      </div>
      <div>
        <h3 className="font-medium text-text">Limitation</h3>
        <p className="mt-1">{copy.limitation}</p>
      </div>
      <div>
        <h2 className="font-display text-xl font-medium text-text">
          Questions about {pair.label}
        </h2>
        <dl className="mt-3 space-y-3">
          {copy.faq.map((item) => (
            <div key={item.question}>
              <dt className="font-medium text-text">{item.question}</dt>
              <dd className="mt-1">{item.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
