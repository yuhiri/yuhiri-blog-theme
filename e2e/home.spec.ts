import { expect, test } from "@playwright/test";

test("首页显示标题", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Astro");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Astro");
});
