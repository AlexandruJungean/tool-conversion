import { expect, test, type Request } from "@playwright/test";
import { stillJpeg } from "../fixtures/images";
import { addImageFile, assertNoSensitivePayload, expectDownloadNamed, isSameOrigin } from "./helpers";

const MARKERS = ["phase0-fixture-comment", "secret-filename.jpg"];

test("tool-route load stays same-origin and UI conversion emits no requests", async ({ page }) => {
  const requests: Request[] = [];
  page.on("request", (request) => {
    requests.push(request);
  });

  await page.goto("/convert/jpeg-to-png");
  await page.waitForLoadState("networkidle");

  const origin = new URL(page.url()).origin;
  const loadRequests = [...requests];
  for (const request of loadRequests) {
    expect(isSameOrigin(request.url(), origin), request.url()).toBe(true);
    expect(["GET", "HEAD"], request.url()).toContain(request.method());
    expect(request.url()).not.toMatch(/google-analytics|hotjar|sentry|segment|mixpanel|plausible/i);
    assertNoSensitivePayload(request, MARKERS);
  }

  const before = requests.length;
  await addImageFile(page, {
    name: "secret-filename.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from(stillJpeg()),
  });
  await expectDownloadNamed(page, "secret-filename.png");

  const network = requests.slice(before).filter((request) => request.url().startsWith("http"));
  expect(network, network.map((item) => item.url()).join(", ")).toEqual([]);
  for (const request of requests.slice(before)) {
    assertNoSensitivePayload(request, MARKERS);
  }
});
