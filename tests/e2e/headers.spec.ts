import { expect, test } from "@playwright/test";

const REQUIRED = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
};

test("artifact responses carry security headers and a same-origin CSP", async ({ request }) => {
  const response = await request.get("/");
  expect(response.ok()).toBe(true);
  for (const [name, value] of Object.entries(REQUIRED)) {
    expect(response.headers()[name]).toBe(value);
  }
  const csp = response.headers()["content-security-policy"] ?? "";
  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain("worker-src 'self' blob:");
  expect(csp).toContain("img-src 'self' blob:");
  expect(csp).not.toContain("data:");
  expect(csp).toContain("connect-src 'self'");
  expect(csp).not.toMatch(/google-analytics|hotjar|sentry|segment/i);
  expect(response.headers()["cache-control"]).not.toMatch(/no-store/i);
});
