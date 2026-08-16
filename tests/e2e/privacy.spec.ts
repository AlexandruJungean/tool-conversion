import { expect, test, type Request } from "@playwright/test";
import { stillJpeg } from "../fixtures/images";
import { assertNoSensitivePayload, convertInPage, isSameOrigin, waitForPhase0 } from "./helpers";

const MARKERS = ["phase0-fixture-comment", "secret-filename.jpg"];

test("initial tool-route requests stay same-origin and processing emits none", async ({ page }) => {
  const requests: Request[] = [];
  page.on("request", (request) => {
    requests.push(request);
  });

  await waitForPhase0(page);
  await page.waitForLoadState("networkidle");

  const origin = new URL(page.url()).origin;
  const loadRequests = [...requests];
  for (const request of loadRequests) {
    expect(isSameOrigin(request.url(), origin), request.url()).toBe(true);
    expect(request.method()).toBe("GET");
    expect(request.url()).not.toMatch(/google-analytics|hotjar|sentry|segment|mixpanel|plausible/i);
    assertNoSensitivePayload(request, MARKERS);
  }

  const before = requests.length;
  const result = await convertInPage(page, {
    pairId: "jpeg-to-png",
    bytes: stillJpeg(),
    mime: "image/jpeg",
    filename: "secret-filename.jpg",
  });
  expect(result.ok, result.message).toBe(true);

  const processing = requests.slice(before);
  expect(processing, processing.map((item) => item.url()).join(", ")).toEqual([]);
});
