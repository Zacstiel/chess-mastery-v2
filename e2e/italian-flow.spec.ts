import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
async function white(p: Page, m: string) {
  await expect(p.locator(".it-turn")).toContainText("White to move");
  for (const sq of m.match(/../g)!)
    await p.locator('[data-square="' + sq + '"]').click();
}
async function line(p: Page, title: string) {
  await button(p, "Lines").click();
  await p
    .locator(".it-picker__line")
    .filter({ hasText: title })
    .getByRole("button", { name: "Learn", exact: true })
    .click();
}
async function shot(p: Page, name: string) {
  await p.waitForTimeout(250);
  if (process.env.IT_QA)
    await p.screenshot({
      path:
        process.env.IT_QA + "/" + name + "-" + p.viewportSize()!.width + ".png",
    });
}
for (const [width, height] of [
  [390, 844],
  [1366, 768],
])
  test.describe("Pilot " + width, () => {
    test.use({
      viewport: { width, height },
      isMobile: width === 390,
      hasTouch: width === 390,
    });
    test("alternatives, retry, interruption, hint ladder, tactical choice and backup", async ({
      page: p,
    }) => {
      test.setTimeout(90000);
      await p.goto("/#italian");
      const status = p.locator(".it-copy");
      await white(p, "d2d4");
      await expect(status).toContainText("Valid Alternative");
      await shot(p, "alternative");
      await white(p, "a2a3");
      await expect(status).toContainText("Unverified Alternative");
      await white(p, "e2e4");
      await button(p, "Restart").click();
      await p.waitForTimeout(750);
      await expect(p.locator(".it-meta")).toContainText("1 of 6");
      await white(p, "e2e4");
      await p.reload();
      await expect(p.locator(".it-meta")).toContainText("2 of 6");
      for (let n = 1; n <= 5; n++)
        await p.locator(".it-actions button").first().click();
      await expect(status).toContainText("Hint 5/5");
      await button(p, "Lines").click();
      await button(p, "Full Mastery").click();
      await shot(p, "lines");
      await p
        .locator(".it-picker__line")
        .filter({ hasText: "Two Knights Defense" })
        .getByRole("button", { name: "Learn", exact: true })
        .click();
      for (const m of ["e2e4", "g1f3", "f1c4", "f3g5"]) await white(p, m);
      await expect(status).toContainText("Valid Alternative");
      await line(p, "When the sacrifice fails");
      for (const m of ["f3g5", "e4d5", "g5f7"]) await white(p, m);
      await expect(status).toContainText("Mistake");
      await expect(p.locator(".it-actions")).toBeInViewport({ ratio: 1 });
      await shot(p, "polerio");
      await white(p, "c4b5");
      await expect(p.locator(".it-meta")).toContainText("4 of 5");
      const settings = p.getByLabel("Settings", { exact: true });
      await settings.click();
      const [d] = await Promise.all([
        p.waitForEvent("download"),
        p.getByText("Export JSON").click(),
      ]);
      const buffer = readFileSync(await d.path());
      const saved = JSON.parse(buffer.toString()).training.italian;
      expect(saved.full).toBe(true);
      expect(saved.events.at(-1)).toMatchObject({
        tries: 2,
        first: "Nxf7",
        independent: false,
      });
      await p.keyboard.press("Escape");
      await line(p, "The Fried Liver Attack");
      for (const m of ["f3g5", "e4d5", "g5f7", "d1f3", "b1c3"])
        await white(p, m);
      await expect(p.locator(".it-panel")).toContainText("Line complete");
      await shot(p, "fried-liver");
      await settings.click();
      await p
        .getByLabel("Import backup JSON file")
        .setInputFiles({
          name: "backup.json",
          mimeType: "application/json",
          buffer,
        });
      await expect(p.getByText("Backup restored.")).toBeVisible();
      await p.keyboard.press("Escape");
      await expect(p.locator(".it-meta")).toContainText("4 of 5");
      await p.reload();
      await expect(p.locator(".it-panel")).toContainText(
        "When the sacrifice fails",
      );
    });
    test("existing course, transposition, delayed reviews and unseen transfer", async ({
      page: p,
    }) => {
      test.setTimeout(90000);
      await p.goto("/");
      await p.getByText("Skip to Home").click();
      await p.getByText("Choose an opening").click();
      await p.locator(".opening-unit").first().click();
      await p.getByText("Try Italian Game", { exact: false }).click();
      for (const m of ["e2e4", "g1f3", "f1c4", "d2d3", "e1g1", "c2c3"])
        await white(p, m);
      await expect(p.locator(".it-panel")).toContainText("Line complete");
      await button(p, "Lines").click();
      await button(p, "Full Mastery").click();
      await p
        .locator(".it-picker__line")
        .filter({ hasText: "Same position" })
        .getByRole("button", { name: "Learn", exact: true })
        .click();
      for (const m of ["e2e4", "g1f3", "f1c4", "d2d3", "e1g1", "c2c3", "h2h3"])
        await white(p, m);
      await expect(p.locator(".it-panel")).toContainText("Line complete");
      await button(p, "Lines").click();
      await button(p, "Quiz").click();
      await expect(p.locator(".it-copy")).not.toContainText("h3");
      await shot(p, "transfer");
      for (const m of ["h2h3", "f1e1", "b1d2"]) await white(p, m);
      await expect(p.locator(".it-copy")).toContainText("3 of 3");
      await p.clock.setFixedTime(new Date(Date.now() + 660000));
      await p.reload();
      await button(p, "Lines").click();
      await p
        .locator(".it-picker")
        .getByRole("button", { name: /Review due/ })
        .click();
      await expect(p.locator(".it-meta")).toContainText("Review");
      await expect(p.locator(".it-copy")).not.toContainText("e4");
      await white(p, "e2e4");
      await expect(p.locator(".it-copy")).toContainText("1 of 1");
      await p.locator(".it-head button").first().click();
      await expect(p.locator(".home h1")).toContainText("London");
    });
  });
test("stale tab cannot overwrite a newer Italian position", async ({
  page: p,
  context,
}) => {
  await p.goto("/#italian");
  await expect(p.locator(".it-board")).toBeVisible();
  const other = await context.newPage();
  await other.goto("/#italian");
  await expect(other.locator(".it-board")).toBeVisible();
  await white(p, "e2e4");
  await expect(p.locator(".it-meta")).toContainText("2 of 6");
  await white(other, "d2d4");
  await button(other, "Reload saved session").click();
  await expect(other.locator(".it-meta")).toContainText("2 of 6");
});
