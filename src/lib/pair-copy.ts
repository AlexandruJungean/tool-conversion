import type { PairId } from "@/types/conversion";

export type PairCopy = {
  metaDescription: string;
  lede: string;
  example: string;
  limitation: string;
  faq: ReadonlyArray<{ question: string; answer: string }>;
};

export const PAIR_COPY: Record<PairId, PairCopy> = {
  "jpeg-to-png": {
    metaDescription:
      "Convert still JPEG photos to PNG in this browser. Orientation is kept in the pixels. Files are not uploaded.",
    lede:
      "Use JPEG → PNG when you need a still photo in a format that many editors open without a quality slider. The JPEG is decoded, oriented, and re-encoded as PNG. That does not restore detail the JPEG already discarded.",
    example:
      "A camera JPEG with EXIF orientation 6 becomes an upright PNG. GPS, comments, and thumbnails from the JPEG are not copied.",
    limitation:
      "Canvas PNG is not a lossless reconstruction of the original JPEG. Very large images stop at the measured 2048 px longest-edge ceiling.",
    faq: [
      {
        question: "Does PNG output keep JPEG metadata?",
        answer: "No. Orientation is applied to pixels. EXIF, XMP, IPTC, GPS, comments, and thumbnails are dropped.",
      },
      {
        question: "Can I convert JPEG to JPEG here?",
        answer: "No. Same-format conversion is not offered. Choose PNG or WebP.",
      },
    ],
  },
  "jpeg-to-webp": {
    metaDescription:
      "Convert still JPEG images to WebP in this browser for a common web-oriented output. Files are not uploaded.",
    lede:
      "JPEG → WebP is the homepage default for JPEG because it is a typical still-image path toward a smaller web delivery format. Encoding uses the browser WebP encoder at the measured default quality of 0.8.",
    example:
      "A still .jpg or .jpeg dropped on this page becomes a .webp with the same visually oriented dimensions, then you can download it or a ZIP of the batch.",
    limitation:
      "WebP here is lossy browser output, not a claim of smaller files in every case. Animated input is rejected instead of taking the first frame.",
    faq: [
      {
        question: "Why is WebP the recommended JPEG target?",
        answer: "It is the documented homepage default for JPEG: a common web-oriented still-image path. You can switch the target to PNG on the homepage.",
      },
      {
        question: "Is the result lossless?",
        answer: "No. Both JPEG sources and default WebP encoding are lossy. Do not treat Canvas output as lossless.",
      },
    ],
  },
  "png-to-jpeg": {
    metaDescription:
      "Convert still PNG images to JPEG in this browser. Transparency is flattened onto a background you choose first. Files are not uploaded.",
    lede:
      "PNG → JPEG is for still images that must become an opaque JPEG. JPEG cannot store alpha, so transparent and semitransparent pixels are composited onto the background shown next to the target control, default white (#FFFFFF).",
    example:
      "A PNG logo with a transparent edge flattened onto white becomes a .jpg. Changing the background to another color regenerates the JPEG.",
    limitation:
      "You cannot hide the background control in Advanced settings. Flattening changes what the pixels look like, so the control stays visible before and during conversion.",
    faq: [
      {
        question: "What happens to transparency?",
        answer: "It is flattened onto the selected opaque color before JPEG encoding. The default is #FFFFFF.",
      },
      {
        question: "Are animated PNGs accepted?",
        answer: "No. APNG files with an acTL chunk are rejected. Convert a still PNG instead.",
      },
    ],
  },
  "png-to-webp": {
    metaDescription:
      "Convert still PNG images to WebP in this browser while keeping transparency. Files are not uploaded.",
    lede:
      "PNG → WebP is the homepage default for PNG. It keeps a web-oriented target while preserving transparency and edge alpha from a still PNG.",
    example:
      "A still PNG with a soft transparent outline should keep that alpha in the WebP preview. Semitransparent edges are not flattened.",
    limitation:
      "The encoder is the browser WebP encoder. Quality 0.8 is the measured default; it is not a promise that every WebP will be smaller than the PNG.",
    faq: [
      {
        question: "Will alpha survive?",
        answer: "Yes for still PNG sources and WebP or PNG targets. JPEG targets flatten alpha instead.",
      },
      {
        question: "What if I need a JPEG instead?",
        answer: "On the homepage, change the visible target to JPEG and set the flatten background before conversion.",
      },
    ],
  },
  "webp-to-jpeg": {
    metaDescription:
      "Convert still WebP images to JPEG in this browser. Transparency is flattened onto a chosen background. Files are not uploaded.",
    lede:
      "WebP → JPEG is the compatibility path when a still WebP must become a widely opened opaque JPEG. Animated WebP (ANIM/ANMF) is rejected, not reduced to its first frame.",
    example:
      "A still .webp with alpha, flattened onto #FFFFFF or another selected color, downloads as .jpg with no WebP EXIF/XMP chunk copied through.",
    limitation:
      "The RIFF container must be structurally valid. Truncated or length-conflicting WebP files fail locally. AVIF is not a fallback.",
    faq: [
      {
        question: "Why was my WebP rejected?",
        answer: "Animated WebP, a broken RIFF length, a MIME/extension conflict, or a failed full decode each produce a specific local error.",
      },
      {
        question: "Can I keep transparency in JPEG?",
        answer: "No. Choose PNG as the target if you need an opaque-incompatible format that still stores alpha.",
      },
    ],
  },
  "webp-to-png": {
    metaDescription:
      "Convert still WebP images to PNG in this browser for an editing-oriented still-image target. Files are not uploaded.",
    lede:
      "WebP → PNG is the homepage default for WebP. It aims at a compatibility and editing-oriented still PNG, and it keeps source alpha when the WebP is a still image.",
    example:
      "A still WebP screenshot becomes a PNG you can open in tools that do not write WebP. Output dimensions describe the visually oriented image.",
    limitation:
      "This is not an identity conversion and not a guarantee of bit-identical pixels. Same-format WebP → WebP is not offered.",
    faq: [
      {
        question: "Why PNG instead of another WebP?",
        answer: "The registry has no identity pairs. PNG is the documented recommended WebP target for editing and compatibility.",
      },
      {
        question: "Are SVG or AVIF accepted on this page?",
        answer: "No. Those formats are rejected without decoding or DOM injection. This route only accepts still WebP.",
      },
    ],
  },
};

export function pairCopy(id: PairId): PairCopy {
  return PAIR_COPY[id];
}
