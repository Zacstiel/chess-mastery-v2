import { test, expect } from "@playwright/test";
test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});
test("prepare, cancel, resume and cold start without a network", async ({
  page,
  context,
}) => {
  test.setTimeout(90000);
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.getByLabel("Settings", { exact: true }).click();
  const panel = page.locator(".offline");
  await panel.getByLabel("Include puzzle packs").check();
  await panel.getByText("Prepare for offline").click();
  await panel.getByText("Cancel", { exact: true }).click();
  await expect(panel).toContainText("Cancelled");
  await panel.getByText("Prepare for offline").click();
  await expect(panel).toContainText("Ready offline · Puzzle packs installed", {
    timeout: 30000,
  });
  await page.close();
  await context.setOffline(true);
  const cold = await context.newPage();
  cold.setDefaultTimeout(10000);
  const visit = async (hash: string) => {
    await cold.goto("/#" + hash);
    await cold.reload();
  };
  await visit("italian");
  for (const sq of ["e2", "e4"])
    await cold.locator("[data-square=" + sq + "]").click();
  await expect(cold.locator(".it-meta")).toContainText("2 of 6");
  await cold.reload();
  await expect(cold.locator(".it-meta")).toContainText("2 of 6");
  await visit("analysis");
  await expect(cold.locator(".stats")).toContainText("Depth");
  await visit("play");
  await cold.getByRole("button", { name: "Black", exact: true }).click();
  await cold.getByText("Start game", { exact: true }).click();
  await expect(cold.locator(".play-panel__moves li")).toHaveCount(1);
  await visit("review");
  await expect(cold.locator("textarea")).toBeVisible();
  await visit("endgame");
  await cold
    .getByRole("button", { name: "Practice", exact: true })
    .nth(6)
    .click();
  await expect(cold.getByText("Your move", { exact: true })).toBeVisible();
  for (const code of "ABCDEFGHIJ") {
    await visit("curriculum?module=" + code);
    await expect(cold.locator(".curr-lesson-tab.is-active")).toContainText(
      code + "1",
    );
  }
  await visit("puzzles");
  await expect(cold.locator(".puzzles-turn")).toBeVisible();
  await cold.getByLabel("Settings", { exact: true }).click();
  await expect(cold.locator(".offline")).toContainText("Ready offline");
  await cold.evaluate(async () => {
    await (await caches.open("play-endgame")).delete("/endgames/kpk-v1.bin");
  });
  await cold.reload();
  await cold.getByLabel("Settings", { exact: true }).click();
  await cold.getByText("Prepare for offline").click();
  await expect(cold.locator(".offline progress")).toHaveCount(0);
  await expect(cold.locator(".offline")).not.toContainText("Ready offline");
});
