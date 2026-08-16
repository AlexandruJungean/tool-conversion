import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConverterApp } from "@/features/converter/ConverterApp";
import { getPair } from "@/lib/registry";
import type { ConversionPair } from "@/lib/registry";
import type { ImageFormat } from "@/types/conversion";

const state = {
  source: "png" as ImageFormat,
  target: "jpeg" as ImageFormat,
  jpegBackground: "#FFFFFF",
  quality: 0.8,
  maxWidth: "",
  maxHeight: "",
  lockAspect: true,
  pairDisabled: false,
  pairDisableReason: undefined,
  failedPairs: {},
  items: [],
  pair: getPair("png-to-jpeg") as ConversionPair,
  options: {},
  accept: "image/png",
  availableTargets: ["jpeg", "webp"] as ImageFormat[],
  isTargetDisabled: () => false,
  doneCount: 0,
  errorCount: 0,
  busy: false,
  addFiles: vi.fn(),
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
    cleanup();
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
});
