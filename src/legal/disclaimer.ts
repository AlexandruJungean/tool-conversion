import type { LegalDocumentSpec } from "@/legal/types";

export const disclaimerDocument: LegalDocumentSpec = {
  slug: "disclaimer",
  title: "Disclaimer",
  heading: "Disclaimer",
  description: "Warranty and output limitations for File Conversion.",
  summary:
    "Read this with the [Terms](/terms). File Conversion is a free browser tool. It is provided **as is**. This page states the limits that follow from browser encoders, local memory, and the published pair registry.",
  sections: [
    {
      id: "as-is",
      title: "1. As is, as available",
      blocks: [
        {
          type: "p",
          text: "The Service is provided without warranty of any kind. The operator does not warrant that the site will be uninterrupted, that every capable browser will encode every pair, that outputs will match a reference encoder, or that a conversion will finish on a low-memory device.",
        },
      ],
    },
    {
      id: "not-lossless",
      title: "2. Not lossless, not archival",
      blocks: [
        {
          type: "p",
          text: "JPEG and WebP quality encoding is lossy. PNG from a JPEG does not restore discarded JPEG detail. Browser canvas pipelines can quantise colour. Do not treat outputs as forensic originals, print proofs, or medical images. Do not treat the Service as an archive or backup. Keep your source files.",
        },
      ],
    },
    {
      id: "metadata",
      title: "3. Metadata is stripped",
      blocks: [
        {
          type: "p",
          text: "Outputs do not carry EXIF, XMP, IPTC, GPS, comments, or thumbnails from the source. Orientation is applied to pixels instead. If you needed that metadata, the output will not have it. That is intended behaviour.",
        },
      ],
    },
    {
      id: "alpha",
      title: "4. Transparency and JPEG",
      blocks: [
        {
          type: "p",
          text: "PNG and WebP targets preserve alpha. JPEG targets flatten onto the background you chose (default white). Flattening permanently discards transparency in that output.",
        },
      ],
    },
    {
      id: "browsers",
      title: "5. Browser and device differences",
      blocks: [
        {
          type: "p",
          text: "Encoders differ by browser. A pair stays disabled if the local capability probe fails. WebKit is not a completed measurement gate of this product. Mobile devices may hit ceilings sooner. Peak JavaScript heap is not used as a reliable gate.",
        },
      ],
    },
    {
      id: "security-limits",
      title: "6. Security limits",
      blocks: [
        {
          type: "p",
          text: "The product does not protect you from a compromised device, a malicious extension, or the person who receives a download. It does not claim encryption or zero-knowledge processing. See [Privacy](/privacy) and [Security](/security).",
        },
      ],
    },
    {
      id: "no-advice",
      title: "7. No professional advice",
      blocks: [
        {
          type: "p",
          text: "Nothing on the site is legal, medical, financial, or accessibility-audit advice. Pair-page FAQ text describes implemented behaviour only.",
        },
      ],
    },
    {
      id: "third-parties",
      title: "8. Third parties",
      blocks: [
        {
          type: "p",
          text: "Netlify, browser vendors, font licensors, and alexjungean.com are independent. Their outages or terms are not File Conversion warranties.",
        },
      ],
    },
    {
      id: "liability",
      title: "9. Liability",
      blocks: [
        {
          type: "p",
          text: "Liability is limited as stated in the [Terms](/terms). Mandatory rights that cannot be waived remain.",
        },
      ],
    },
    {
      id: "contact",
      title: "10. Contact",
      blocks: [
        {
          type: "p",
          text: "[alex.jungean@gmail.com](mailto:alex.jungean@gmail.com).",
        },
      ],
    },
  ],
};
