import type { LegalDocumentSpec } from "@/legal/types";

export const noticeDocument: LegalDocumentSpec = {
  slug: "legal",
  title: "Legal notice",
  heading: "Legal notice",
  description: "Service-provider identification for File Conversion under EU e-commerce rules.",
  summary:
    "This page identifies the provider of File Conversion as required by Article 5 of Directive 2000/31/EC and Articles 4–5 of Romanian Law 365/2002 on electronic commerce. It also lists every legal document published for this Service.",
  sections: [
    {
      id: "provider",
      title: "1. Service provider",
      blocks: [
        {
          type: "ul",
          items: [
            "**Name:** Alexandru Jungean",
            "**Legal form:** natural person (not a published company name)",
            "**Place of establishment:** Cluj-Napoca, Romania",
            "**Public website of the operator:** [https://alexjungean.com](https://alexjungean.com)",
            "**Service:** File Conversion",
            "**Service URL:** [https://convert.alexjungean.com](https://convert.alexjungean.com)",
          ],
        },
        {
          type: "note",
          text: "A street address and a trade-register or VAT number are **not published** on this Service. The operator is identified by name, locality, email, and telephone as used on the public portfolio. If you need a formal postal notice, email [alex.jungean@gmail.com](mailto:alex.jungean@gmail.com) and a reply address will be provided.",
        },
      ],
    },
    {
      id: "contact",
      title: "2. Direct and effective contact",
      blocks: [
        {
          type: "ul",
          items: [
            "**Email:** [alex.jungean@gmail.com](mailto:alex.jungean@gmail.com)",
            "**Telephone:** [+40 757 673 677](tel:+40757673677)",
            "**Portfolio / contact form:** [https://alexjungean.com/contact](https://alexjungean.com/contact)",
          ],
        },
        {
          type: "p",
          text: "Email is the preferred channel for legal, privacy, security, and accessibility notices about File Conversion. The portfolio contact form is **not** part of this static site and may use third-party scripts.",
        },
      ],
    },
    {
      id: "service-nature",
      title: "3. Nature of the service",
      blocks: [
        {
          type: "p",
          text: "File Conversion is an **information-society service**: a free, publicly available still-image converter that runs in the visitor’s browser. It is not a paid distance contract. There is no shopping cart, no account, and no electronic payment on this hostname.",
        },
        {
          type: "p",
          text: "The Service offers exactly six conversions: JPEG → PNG, JPEG → WebP, PNG → JPEG, PNG → WebP, WebP → JPEG, and WebP → PNG. Other pairs return 404.",
        },
      ],
    },
    {
      id: "registration",
      title: "4. Trade register, VAT, and regulated professions",
      blocks: [
        {
          type: "p",
          text: "No company registration number, CUI, or VAT identification number is published for this Service. Providing a free browser tool is not presented here as a VAT-taxable supply. This Service is **not** the exercise of a regulated profession (it is not legal, medical, architectural, or similar professional advice).",
        },
      ],
    },
    {
      id: "hosting",
      title: "5. Hosting",
      blocks: [
        {
          type: "p",
          text: "The production artifact is hosted by **Netlify, Inc.** ([https://www.netlify.com](https://www.netlify.com)). The dedicated site name is operated as a static export. TLS for `convert.alexjungean.com` uses the existing `*.alexjungean.com` certificate.",
        },
      ],
    },
    {
      id: "authorities",
      title: "6. Competent authorities (information)",
      blocks: [
        {
          type: "ul",
          items: [
            "**Data protection (Romania):** ANSPDCP — [https://www.dataprotection.ro](https://www.dataprotection.ro), [anpdcp@dataprotection.ro](mailto:anpdcp@dataprotection.ro).",
            "**Consumer protection (Romania):** ANPC — [https://anpc.ro](https://anpc.ro).",
            "**EU online dispute information:** [https://ec.europa.eu/consumers/odr](https://ec.europa.eu/consumers/odr).",
          ],
        },
        {
          type: "p",
          text: "Listing these bodies does not mean a paid consumer contract exists. It tells you where complaints can be directed under the laws that apply to you.",
        },
      ],
    },
    {
      id: "documents",
      title: "7. Legal documents for this Service",
      blocks: [
        {
          type: "p",
          text: "The complete public legal set is:",
        },
        {
          type: "ul",
          items: [
            "[Privacy](/privacy) — GDPR/ePrivacy disclosure; files stay in the browser.",
            "[Terms](/terms) — contract of use, liability, governing law.",
            "[Cookies](/cookies) — no first-party cookies; no file storage APIs.",
            "[Legal notice](/legal) — this page.",
            "[Acceptable use](/acceptable-use) — permitted and prohibited use.",
            "[Copyright](/copyright) — site IP and user-file ownership.",
            "[Disclaimer](/disclaimer) — warranty and output limits.",
            "[Accessibility](/accessibility) — WCAG 2.2 AA basics and how to report barriers.",
            "[Licenses](/licenses) — fonts and open-source notices.",
            "[Security](/security) — vulnerability disclosure.",
          ],
        },
      ],
    },
    {
      id: "pricing",
      title: "8. Prices and conclusion of contract",
      blocks: [
        {
          type: "p",
          text: "There is no price. Loading the site and running a conversion does not require an order form. Using the Service is acceptance of the [Terms](/terms). There is no right of withdrawal under distance-selling rules because there is no paid distance contract and the Service delivers digital functions you execute locally immediately.",
        },
      ],
    },
    {
      id: "contact-end",
      title: "9. Contact",
      blocks: [
        {
          type: "p",
          text: "[alex.jungean@gmail.com](mailto:alex.jungean@gmail.com) · [+40 757 673 677](tel:+40757673677).",
        },
      ],
    },
  ],
};
