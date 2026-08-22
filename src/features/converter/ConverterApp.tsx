"use client";

import { useEffect, useRef, useState } from "react";
import { collectClipboardFiles } from "@/lib/clipboard";
import { PRODUCT_NAME } from "@/lib/env";
import { pairCopy } from "@/lib/pair-copy";
import { isImageFormat, type ConversionPair } from "@/lib/registry";
import { IMAGE_FORMATS, type ImageFormat } from "@/types/conversion";
import { useConverter, type ConverterMode } from "@/features/converter/useConverter";

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const FIELD =
  "rounded-lg border border-white/[0.06] bg-background-deep px-3 py-2 text-sm text-text";

type Props = {
  mode: ConverterMode;
  pair?: ConversionPair;
};

export function ConverterApp({ mode, pair: lockedPair }: Props) {
  const addInput = useRef<HTMLInputElement>(null);
  const converter = useConverter(mode, lockedPair);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pageDrag, setPageDrag] = useState(false);
  const dragDepth = useRef(0);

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

  useEffect(() => {
    function carriesFiles(event: DragEvent): boolean {
      const transfer = event.dataTransfer;
      if (!transfer) {
        return false;
      }
      const types = Array.from(transfer.types ?? []);
      return types.includes("Files") || (transfer.files?.length ?? 0) > 0;
    }

    function onDragEnter(event: DragEvent) {
      if (!carriesFiles(event)) {
        return;
      }
      event.preventDefault();
      dragDepth.current += 1;
      setPageDrag(true);
    }

    function onDragOver(event: DragEvent) {
      if (!carriesFiles(event)) {
        return;
      }
      event.preventDefault();
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = "copy";
      }
    }

    function onDragLeave(event: DragEvent) {
      if (!carriesFiles(event)) {
        return;
      }
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (dragDepth.current === 0) {
        setPageDrag(false);
      }
    }

    function onDrop(event: DragEvent) {
      if (!carriesFiles(event)) {
        return;
      }
      event.preventDefault();
      dragDepth.current = 0;
      setPageDrag(false);
      const files = collectClipboardFiles(event.dataTransfer);
      if (files.length > 0) {
        void converter.addFiles(files);
      }
    }

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, [converter]);

  const showJpegBackground = converter.pair?.target === "jpeg";
  const showQuality = converter.pair?.target === "jpeg" || converter.pair?.target === "webp";
  const pairHeading =
    mode === "pair" && lockedPair ? `Convert ${lockedPair.label}` : PRODUCT_NAME;

  return (
    <main id="main" tabIndex={-1} className="page-shell py-6 md:py-8">
      {mode === "home" ? (
        <h1 className="sr-only">{PRODUCT_NAME}</h1>
      ) : (
        <h1 className="mb-6 font-display text-xl font-medium leading-none text-text sm:text-2xl">
          {pairHeading}
        </h1>
      )}

      {pageDrag ? (
        <div
          data-testid="page-drop-overlay"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-background-deep/80 px-6 text-center"
          role="status"
        >
          <AddImagesIcon className="h-16 w-16 text-text" />
          <p className="font-display text-2xl font-medium leading-none text-text sm:text-3xl">
            Drop files here
          </p>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-start">
        <section className="min-w-0 space-y-4 md:col-start-1 md:row-start-1" aria-label="Convert">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex min-w-0 flex-col gap-1 text-sm text-text-secondary">
              From
              <select
                className={`${FIELD} ${FOCUS}`}
                value={converter.source ?? lockedPair?.source ?? ""}
                disabled={mode === "pair" || converter.items.length > 0}
                aria-label="Conversion source"
                onChange={(event) => {
                  const value = event.target.value;
                  converter.setSource(value === "" || !isImageFormat(value) ? null : value);
                }}
              >
                {mode === "home" ? <option value="">Detect from file</option> : null}
                {mode === "pair" && lockedPair ? (
                  <option value={lockedPair.source}>{converter.formatLabel(lockedPair.source)}</option>
                ) : (
                  IMAGE_FORMATS.map((format) => (
                    <option key={format} value={format}>
                      {converter.formatLabel(format)}
                    </option>
                  ))
                )}
              </select>
            </label>
            <label className="flex min-w-0 flex-col gap-1 text-sm text-text-secondary">
              To
              <select
                className={`${FIELD} ${FOCUS}`}
                value={converter.target ?? lockedPair?.target ?? ""}
                disabled={mode === "pair" || !converter.source}
                aria-label="Conversion target"
                onChange={(event) => converter.setTarget(event.target.value as ImageFormat)}
              >
                {mode === "pair" && lockedPair ? (
                  <option value={lockedPair.target}>{converter.formatLabel(lockedPair.target)}</option>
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
          </div>

          {showJpegBackground ? (
            <ColorField
              id="jpeg-background"
              label="JPEG background"
              value={converter.jpegBackground}
              onChange={converter.setJpegBackground}
            />
          ) : null}

          <label
            data-testid="add-images-zone"
            className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-4 py-10 text-center text-sm text-text-secondary focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand ${
              pageDrag
                ? "border-brand bg-brand/10"
                : "border-white/[0.12] bg-white/[0.03]"
            }`}
          >
            <AddImagesIcon className="h-12 w-12 text-brand-light" />
            <span className="font-medium text-text">Add images</span>
            <span>
              Drop anywhere on this page or choose still images. Valid files convert
              automatically. Clipboard image files are accepted; pasted URLs are ignored.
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
        </section>

        <section
          aria-label="Results"
          className={`min-w-0 space-y-4 md:col-start-2 md:row-start-1 md:sticky md:top-3 md:self-start ${
            settingsOpen ? "sticky top-0 z-10 bg-background/95 py-2 md:bg-transparent md:py-0" : ""
          }`}
        >
          <p className="text-sm text-text-secondary" aria-live="polite">
            {converter.items.length === 0
              ? "No images yet."
              : `${converter.doneCount} ready, ${converter.errorCount} with errors${converter.busy ? ", converting…" : ""}`}
          </p>

          {converter.items.length > 0 ? (
            <ul
              className={`space-y-2 ${
                settingsOpen ? "max-h-40 overflow-y-auto md:max-h-none md:overflow-visible" : ""
              }`}
            >
              {converter.items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center gap-3 rounded-lg bg-white/[0.03] px-3 py-2 text-sm"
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
                      className={`rounded-lg object-cover ${
                        settingsOpen ? "h-8 w-8 md:h-12 md:w-12" : "h-12 w-12"
                      }`}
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
              className={`rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-background-deep transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-brand ${FOCUS}`}
            >
              Download ZIP
            </button>
            <button
              type="button"
              onClick={() => converter.reset()}
              className={`rounded-lg border border-white/[0.12] px-4 py-2 text-sm text-text-secondary disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`}
            >
              Reset
            </button>
          </div>
        </section>

        <div className="min-w-0 md:col-start-1 md:row-start-2">
          <details
            className="rounded-lg bg-white/[0.03] p-4 text-sm"
            onToggle={(event) =>
              setSettingsOpen((event.currentTarget as HTMLDetailsElement).open)
            }
          >
            <summary className={`cursor-pointer font-display text-base font-semibold text-text ${FOCUS}`}>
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
                    className={`${FIELD} ${FOCUS}`}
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
                  className={`${FIELD} ${FOCUS}`}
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
                  className={`${FIELD} ${FOCUS}`}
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
        </div>
      </div>

      {mode === "pair" && lockedPair ? <PairSupportingCopy pair={lockedPair} /> : null}
    </main>
  );
}

function AddImagesIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M24 8v22" />
      <path d="M16 16l8-8 8 8" />
      <path d="M10 32v4a4 4 0 0 0 4 4h20a4 4 0 0 0 4-4v-4" />
    </svg>
  );
}

function normalizeHexColor(value: string): string | null {
  const trimmed = value.trim();
  const short = /^#([0-9a-fA-F]{3})$/.exec(trimmed);
  const digits = short?.[1];
  if (digits) {
    const [r, g, b] = digits;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  if (/^#([0-9a-fA-F]{6})$/.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  return null;
}

function ColorField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const [seenValue, setSeenValue] = useState(value);
  if (value !== seenValue) {
    setSeenValue(value);
    setDraft(value);
  }
  const valid = normalizeHexColor(draft);

  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-text">
        {label}
      </label>
      <div className="mt-1 flex overflow-hidden rounded-lg border border-white/[0.06]">
        <input
          id={id}
          type="color"
          className="color-fill"
          value={normalizeHexColor(value) ?? "#FFFFFF"}
          onChange={(event) => onChange(event.target.value.toUpperCase())}
        />
        <input
          aria-label="Hex"
          aria-invalid={Boolean(draft) && !valid}
          className="min-w-0 flex-1 border-0 bg-background-deep px-3 py-2 text-sm text-text"
          value={draft}
          spellCheck={false}
          autoComplete="off"
          onChange={(event) => {
            const next = event.target.value;
            setDraft(next);
            const normalized = normalizeHexColor(next);
            if (normalized) {
              onChange(normalized);
            }
          }}
          onBlur={() => setDraft(value)}
        />
      </div>
    </div>
  );
}

function PairSupportingCopy({ pair }: { pair: ConversionPair }) {
  const copy = pairCopy(pair.id);
  return (
    <section data-testid="pair-copy" className="mt-10 max-w-3xl space-y-4 text-sm text-text-secondary">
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
