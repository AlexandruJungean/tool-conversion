import { expect, test } from "@playwright/test";

const LEGAL_ROUTES = [
  { path: "/privacy", heading: "Privacy" },
  { path: "/terms", heading: "Terms" },
  { path: "/cookies", heading: "Cookies" },
  { path: "/legal", heading: "Legal notice" },
  { path: "/acceptable-use", heading: "Acceptable use" },
  { path: "/copyright", heading: "Copyright" },
  { path: "/disclaimer", heading: "Disclaimer" },
  { path: "/accessibility", heading: "Accessibility" },
  { path: "/licenses", heading: "Licenses" },
  { path: "/security", heading: "Security" },
] as const;

test("every legal document is public, titled, and keeps the footer contract", async ({
  page,
  request,
}) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const sitemapBody = await sitemap.text();

  for (const route of LEGAL_ROUTES) {
    const response = await request.get(route.path);
    expect(response.status(), route.path).toBe(200);
    expect(sitemapBody).toContain(route.path);

    await page.goto(route.path);
    await expect(page.getByRole("heading", { level: 1, name: route.heading })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Contents" })).toBeVisible();
    await expect(page.getByTestId("site-footer-attribution")).toHaveText(
      "Developed by Alexandru Jungean",
    );
  }
});

test("privacy, cookies, and terms keep the product contract language", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByText(/stay in local memory/i)).toBeVisible();
  await expect(page.getByText(/does not claim encryption/i)).toBeVisible();

  await page.goto("/cookies");
  await expect(page.getByText(/does not set first-party cookies/i)).toBeVisible();

  await page.goto("/terms");
  await expect(page.locator("article")).toContainText(/provided as is/i);
});

test("font licence notices are reachable as plain text", async ({ request }) => {
  const clash = await request.get("/notices/clash-display-eula.txt");
  const inter = await request.get("/notices/inter-ofl.txt");
  expect(clash.ok()).toBe(true);
  expect(inter.ok()).toBe(true);
  expect(await clash.text()).toMatch(/Fontshare EULA/i);
  expect(await inter.text()).toMatch(/SIL OPEN FONT LICENSE/i);
});
