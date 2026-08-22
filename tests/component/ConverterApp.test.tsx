import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConverterApp } from "@/features/converter/ConverterApp";
import { getPair } from "@/lib/registry";
import type { ConversionPair } from "@/lib/registry";
import type { QueueItem } from "@/features/converter/useConverter";
import type { ImageFormat } from "@/types/conversion";

const state = {
  source: "png" as ImageFormat | null,
  target: "jpeg" as ImageFormat | null,
  jpegBackground: "#FFFFFF",
  quality: 0.8,
  maxWidth: "",
  maxHeight: "",
  lockAspect: true,
  pairDisabled: false,
  pairDisableReason: undefined,
  failedPairs: {},
  items: [] as QueueItem[],
  pair: getPair("png-to-jpeg") as ConversionPair,
  options: {},
  accept: "image/png",
  availableTargets: ["jpeg", "webp"] as ImageFormat[],
  isTargetDisabled: () => false,
  doneCount: 0,
  errorCount: 0,
  busy: false,
  addFiles: vi.fn(),
  setSource: vi.fn(),
  setTarget: vi.fn(),
  setJpegBackground: vi.fn(),
  setQuality: vi.fn(),
  applyQuality: vi.fn(),
  setMaxWidth: vi.fn(),
  setMaxHeight: vi.fn(),
  applyDimensions: vi.fn(),
  setLockAspect: vi.fn(),
  resetDefaults: vi.fn(),
  removeItem: vi.fn(),
  retryItem: vi.fn(),
  reset: vi.fn(),
  downloadZip: vi.fn(),
  formatLabel: (format: ImageFormat) => format.toUpperCase(),
};

vi.mock("@/features/converter/useConverter", () => ({
  useConverter: () => state,
}));

describe("ConverterApp controls", () => {
  afterEach(() => {
    state.items = [];
    state.source = "png";
    state.target = "jpeg";
    state.pair = getPair("png-to-jpeg");
    state.doneCount = 0;
    state.errorCount = 0;
    state.setSource.mockClear();
    cleanup();
  });

  it("keeps the homepage on the converter without marketing copy", () => {
    render(<ConverterApp mode="home" />);
    expect(screen.getByRole("heading", { level: 1, name: "File Conversion" })).toHaveClass(
      "sr-only",
    );
    expect(screen.queryByTestId("home-copy")).not.toBeInTheDocument();
    expect(screen.queryByText("by Alex Jungean")).not.toBeInTheDocument();
    expect(screen.getByTestId("add-images-zone")).toBeInTheDocument();
    expect(screen.getByLabelText("Conversion source")).toBeInTheDocument();
    expect(screen.getByLabelText("Conversion target")).toBeInTheDocument();
    expect(screen.getByText("Add images").compareDocumentPosition(screen.getByLabelText("Conversion source"))).toBe(
      Node.DOCUMENT_POSITION_PRECEDING,
    );
  });

  it("lets the homepage choose From before files", () => {
    state.source = null;
    state.target = null;
    render(<ConverterApp mode="home" />);
    fireEvent.change(screen.getByLabelText("Conversion source"), { target: { value: "jpeg" } });
    expect(state.setSource).toHaveBeenCalledWith("jpeg");
  });

  it("shows a page-wide overlay while files are dragged", () => {
    render(<ConverterApp mode="home" />);
    fireEvent.dragEnter(window, { dataTransfer: { types: ["Files"] } });
    expect(screen.getByTestId("page-drop-overlay")).toHaveTextContent("Drop files here");
  });

  it("shows the JPEG background beside the target and keeps aspect locked", () => {
    state.source = "png";
    state.target = "jpeg";
    state.pair = getPair("png-to-jpeg");
    render(<ConverterApp mode="pair" pair={getPair("png-to-jpeg")} />);
    expect(screen.getByLabelText("JPEG background")).toBeInTheDocument();
    expect(screen.getByText("Advanced settings")).toBeInTheDocument();
    expect(screen.getByLabelText("Lock aspect ratio")).toBeChecked();
  });

  it("omits quality when the target is PNG", () => {
    state.source = "jpeg";
    state.target = "png";
    state.pair = getPair("jpeg-to-png");
    render(<ConverterApp mode="pair" pair={getPair("jpeg-to-png")} />);
    expect(screen.queryByLabelText("Quality")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("JPEG background")).not.toBeInTheDocument();
  });

  it("shows per-file errors, retry, and result download state", () => {
    state.source = "jpeg";
    state.target = "webp";
    state.pair = getPair("jpeg-to-webp");
    state.doneCount = 1;
    state.errorCount = 1;
    state.items = [
      {
        id: "done",
        filename: "photo.jpg",
        mime: "image/jpeg",
        bytes: new Uint8Array(),
        sourceFormat: "jpeg",
        status: "done",
        result: {
          ok: true,
          pairId: "jpeg-to-webp",
          blob: new Blob(),
          bytes: new Uint8Array(),
          mime: "image/webp",
          extension: ".webp",
          width: 16,
          height: 8,
          sourceWidth: 16,
          sourceHeight: 8,
          orientation: 1,
        },
        previewUrl: "blob:http://localhost/preview",
        downloadUrl: "blob:http://localhost/preview",
        downloadName: "photo.webp",
      },
      {
        id: "err",
        filename: "broken.jpg",
        mime: "image/jpeg",
        bytes: new Uint8Array(),
        sourceFormat: "jpeg",
        status: "error",
        error: { code: "decode-failed", message: "This JPEG could not be decoded." },
      },
    ];
    render(<ConverterApp mode="pair" pair={getPair("jpeg-to-webp")} />);
    expect(screen.getByText("1 ready, 1 with errors")).toBeInTheDocument();
    expect(screen.getByText("photo.webp · 16×8")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Download" })).toHaveAttribute(
      "href",
      "blob:http://localhost/preview",
    );
    expect(screen.getByText("This JPEG could not be decoded.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });
});
