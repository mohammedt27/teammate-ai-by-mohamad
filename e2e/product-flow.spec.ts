import { expect, test, type Page } from "@playwright/test";

/**
 * Full product flow: sign-up -> role onboarding -> create project -> apply ->
 * accept. It writes real rows to the configured Supabase project, so it only
 * runs when E2E_SUPABASE_WRITES=1 and the project allows instant sign-up
 * (email confirmation disabled) or the test accounts are pre-confirmed.
 */
test.skip(
  process.env.E2E_SUPABASE_WRITES !== "1",
  "Set E2E_SUPABASE_WRITES=1 to run write-flow tests against live Supabase.",
);

const password = "E2eTestPass123!";
const stamp = Date.now();
const ownerEmail = `e2e-owner-${stamp}@example.com`;
const memberEmail = `e2e-member-${stamp}@example.com`;

async function signUp(page: Page, email: string) {
  await page.goto("/workspace?lang=en");
  await page.getByRole("button", { name: /Sign in \/ Sign up/i }).click();
  await page.getByRole("tab", { name: /Create account/i }).click();
  await page.locator("#auth-email-signup").fill(email);
  await page.locator("#auth-password-signup").fill(password);
  await page.locator('form:has(#auth-password-signup) button[type="submit"]').click();
}

async function signIn(page: Page, email: string) {
  await page.goto("/workspace?lang=en");
  const existing = page.getByRole("button", { name: /Sign in \/ Sign up/i });
  if (await existing.isVisible().catch(() => false)) {
    await existing.click();
  }
  await page.locator("#auth-email-signin").fill(email);
  await page.locator("#auth-password-signin").fill(password);
  await page.locator('form:has(#auth-password-signin) button[type="submit"]').click();
}

test("owner publishes a project and accepts a collaborator application", async ({ browser }) => {
  const ownerContext = await browser.newContext();
  const owner = await ownerContext.newPage();

  await signUp(owner, ownerEmail);
  await expect(owner.getByRole("heading", { name: /Are you the project owner/i })).toBeVisible({
    timeout: 20_000,
  });
  await owner.getByRole("button", { name: /I own a project/i }).click();
  await owner.getByLabel("Display name").fill("E2E Owner");
  await owner.getByRole("button", { name: /Save profile/i }).click();

  await expect(owner.getByRole("heading", { name: /New project/i })).toBeVisible({
    timeout: 20_000,
  });
  await owner.locator("#ws-project-title").fill(`E2E Project ${stamp}`);
  await owner
    .locator("#ws-project-summary")
    .fill("A real end-to-end project created by Playwright.");
  await owner.locator("#ws-project-skills").fill("React, TypeScript");
  await owner.getByRole("button", { name: /Publish project/i }).click();
  await expect(owner.getByText(`E2E Project ${stamp}`)).toBeVisible({ timeout: 20_000 });

  const memberContext = await browser.newContext();
  const member = await memberContext.newPage();
  await signUp(member, memberEmail);
  await expect(member.getByRole("heading", { name: /Are you the project owner/i })).toBeVisible({
    timeout: 20_000,
  });
  await member.getByRole("button", { name: /I want to work with someone else/i }).click();
  await member.getByLabel("Display name").fill("E2E Member");
  await member.getByRole("button", { name: /Save profile/i }).click();

  const projectCard = member.locator("article", { hasText: `E2E Project ${stamp}` });
  await expect(projectCard).toBeVisible({ timeout: 20_000 });
  await projectCard.getByRole("button", { name: /Apply to join/i }).click();
  await member.locator("#ws-apply-message").fill("I can help build the frontend.");
  await member.getByRole("button", { name: /Send application/i }).click();
  await expect(member.getByText(/Application sent/i).first()).toBeVisible({ timeout: 20_000 });

  await owner.reload();
  const ownerCard = owner.locator("article", { hasText: `E2E Project ${stamp}` });
  await expect(ownerCard).toBeVisible({ timeout: 20_000 });
  await ownerCard.getByRole("button", { name: /Review applications/i }).click();
  await expect(ownerCard.getByText("E2E Member")).toBeVisible({ timeout: 20_000 });
  await ownerCard.getByRole("button", { name: /^Accept$/i }).click();

  await member.reload();
  await member.getByRole("tab", { name: /Applications/i }).click();
  await expect(member.getByText(/Accepted/i).first()).toBeVisible({ timeout: 20_000 });

  await ownerContext.close();
  await memberContext.close();
});
