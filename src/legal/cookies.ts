import type { LegalDocumentSpec } from "@/legal/types";

export const cookiesDocument: LegalDocumentSpec = {
  slug: "cookies",
  title: "Cookies",
  heading: "Cookies",
  description: "Cookie and local-storage disclosure for File Conversion.",
  summary:
    "File Conversion application code does **not** set first-party cookies and does **not** store your files or tracking identifiers in `localStorage`, `sessionStorage`, or IndexedDB. This page is the information notice required by the ePrivacy rules and Romanian Law 506/2004. No consent banner is shown because the application does not use non-essential cookies.",
  sections: [
    {
      id: "what",
      title: "1. What cookies are",
      blocks: [
        {
          type: "p",
          text: "A cookie is a small text file a site can ask the browser to store and send back on later requests. Related technologies include local storage, session storage, IndexedDB, pixels, and fingerprinting scripts. Romanian Law 506/2004 and the EU ePrivacy Directive require information — and, for non-essential cookies, consent — before such storage is used.",
        },
      ],
    },
    {
      id: "application",
      title: "2. What this application does not do",
      blocks: [
        {
          type: "p",
          text: "The File Conversion JavaScript, HTML, and headers **do not**:",
        },
        {
          type: "ul",
          items: [
            "Call `document.cookie` or send a `Set-Cookie` header from application code.",
            "Write files, filenames, previews, or identifiers to `localStorage`, `sessionStorage`, or IndexedDB.",
            "Load analytics, advertising, tag-manager, session-replay, or social pixels.",
            "Register a service worker that caches user files.",
            "Use a cookie consent manager, because there is nothing non-essential to consent to.",
          ],
        },
        {
          type: "p",
          text: "Conversion state exists only in memory for the current page session. Reset, navigation, or closing the tab drops it.",
        },
      ],
    },
    {
      id: "browser-cache",
      title: "3. Browser HTTP cache of static assets",
      blocks: [
        {
          type: "p",
          text: "Your browser may cache same-origin HTML, CSS, JavaScript, fonts, workers, and images that **we** published (logo, Open Graph image, icons). That is ordinary HTTP caching of the website, not storage of **your** photos. HTML is served with `Cache-Control: public, max-age=0, must-revalidate`. Fingerprinted static assets may be cached longer. You can clear cached files in your browser settings.",
        },
      ],
    },
    {
      id: "blobs",
      title: "4. Object URLs and workers (not cookies)",
      blocks: [
        {
          type: "p",
          text: "Previews and downloads use `blob:` object URLs. Conversion may run in a same-origin web worker. Those mechanisms keep bytes in the page’s memory. They are revoked or terminated on cleanup. They are not cookies and they are not sent to the operator.",
        },
      ],
    },
    {
      id: "host",
      title: "5. Hosting platform",
      blocks: [
        {
          type: "p",
          text: "The static artifact is served by Netlify. Application configuration does not enable Netlify Analytics, Identity, or Forms on this site. The operator does not instruct the host to set advertising or analytics cookies.",
        },
        {
          type: "p",
          text: "If a network path, corporate proxy, or platform feature **outside this application’s code** stores a strictly technical cookie, that storage is not written or read by File Conversion scripts. Connection logs (IP address, user-agent, requested URL) may still be processed to deliver the site, as described in the [Privacy policy](/privacy). That is not a File Conversion cookie.",
        },
      ],
    },
    {
      id: "third-party",
      title: "6. Third-party cookies",
      blocks: [
        {
          type: "p",
          text: "Tool routes load only bundled same-origin assets. They do not embed third-party frames that set cookies. The footer link to [alexjungean.com](https://alexjungean.com) opens a **different** site, which may use its own cookies and scripts (including a contact form). That site is not File Conversion.",
        },
      ],
    },
    {
      id: "control",
      title: "7. How you can control cookies",
      blocks: [
        {
          type: "p",
          text: "You can block or delete cookies in your browser. Doing so does not change File Conversion’s application behaviour, because the application does not rely on cookies. Blocking all site data may still affect ordinary caching or TLS. Browser vendors document their controls in their own help pages.",
        },
      ],
    },
    {
      id: "changes",
      title: "8. Changes",
      blocks: [
        {
          type: "p",
          text: "If a future release ever sets a cookie or uses local storage, this page will be updated **before** that behaviour ships, and a consent mechanism will be added if the storage is not strictly necessary. Analytics and upload products are currently prohibited.",
        },
      ],
    },
    {
      id: "contact",
      title: "9. Contact",
      blocks: [
        {
          type: "p",
          text: "Questions: [alex.jungean@gmail.com](mailto:alex.jungean@gmail.com). See also [Privacy](/privacy) and [Legal notice](/legal).",
        },
      ],
    },
  ],
};
