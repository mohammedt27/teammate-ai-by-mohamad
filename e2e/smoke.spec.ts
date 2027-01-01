import { expect, test } from "@playwright/test";

test.describe("public experience", () => {
  test("landing renders in Arabic RTL and switches to English LTR", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("main#main-content")).toBeVisible();
    await expect(page.getByText("TEAMMATE AI").first()).toBeVisible();
    await expect(page.locator("#projects")).toBeVisible();

    const toggle = page.getByRole("button", { name: /Switch to English/i }).first();
    await expect(toggle).toBeVisible();
    // Retry once if the first click landed before client hydration attached.
    await toggle.click();
    if ((await page.locator("html").getAttribute("dir")) !== "ltr") {
      await toggle.click();
    }
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.locator("#projects")).toBeVisible();
  });

  test("workspace asks unauthenticated visitors to sign in", async ({ page }) => {
    await page.goto("/workspace?lang=en");
    await expect(page.getByRole("heading", { name: /Sign in to use the platform/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Sign in \/ Sign up/i })).toBeVisible();
  });

  test("public project route resolves without a server error", async ({ page }) => {
    const response = await page.goto("/projects/00000000-0000-0000-0000-000000000000?lang=en");
    expect(response?.status()).toBeLessThan(500);
    await expect(page.getByText(/TEAMMATE AI/i).first()).toBeVisible();
  });

  test("dynamic project sitemap returns XML", async ({ request }) => {
    const response = await request.get("/sitemap-projects");
    expect(response.ok()).toBe(true);
    expect(response.headers()["content-type"]).toContain("application/xml");
    const body = await response.text();
    expect(body).toContain("<urlset");
    expect(body).toContain("<loc>");
  });
});
