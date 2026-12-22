import { test, expect } from "@playwright/test";
import { Chess } from "chess.js";
import { solve } from "./drill-helpers";
import { drills, group, loadAllDrills } from "../src/drills";

test.beforeAll(async () => {
  await loadAllDrills();
});

for (const [width, height] of [
  [390, 844],
  [1366, 768],
])
  test.describe("Train " + width, () => {
    test.use({
      viewport: { width, height },
      hasTouch: width === 390,
      isMobile: width === 390,
    });
    test("five trainers, static tap board, bookmarks and replay", async ({
      page,
      context,
    }) => {
      test.setTimeout(90000);
      await page.goto("/");
      await page.getByRole("button", { name: "Start quick check" }).click();
      for (const i of [0, 2, 0, 0, 1]) {
        await page.locator(".answers button").nth(i).click();
        await page.locator(".bottom button").click();
      }
      async function shot(name: string) {
        await page.evaluate(async () => {
          await document.fonts.ready;
        });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
        if (process.env.TRAIN_QA)
          await page.screenshot({
            path: process.env.TRAIN_QA + "/p6-" + name + width + ".png",
            animations: "disabled",
          });
      }
      await expect(page.locator(".train-link")).toBeVisible();
      await expect(page.getByText("Start Today's Training")).toBeInViewport({
        ratio: 1,
      });
      await shot("home");
      await page.locator(".train-link").click();
      const starts = page.locator(".train-module__start");
      await expect(starts).toHaveCount(5);
      await shot("hub");
      await starts.first().click();
      await expect(page.locator(".drill")).toBeVisible();
      await shot("scenario");
      for (const d of group("scenario", 0)) await solve(page, d.id);
      await starts.nth(1).click();
      await expect(page.locator(".scan")).toBeVisible();
      await shot("thinking");
      await solve(page, "thinking-0-0");
      await starts.nth(2).click();
      await solve(page, "blunder-0-0");
      await starts.nth(3).click();
      await solve(page, "positional-0-0");
      await starts.nth(4).click();
      const d = drills["calculation-0-0"];
      const g = new Chess(d.fen + " 0 1");
      const [first, reply] = d.line.map((s) => g.move(s));
      const tap = async (s: string) => {
        const square = page.locator('[data-square="' + s + '"]');
        if (width === 390) await square.tap();
        else await square.click();
      };
      const source = page.locator('[data-square="' + first.from + '"]');
      const piece = source.locator("[data-piece]");
      await expect(piece).toHaveCount(1);
      await tap(first.from);
      await expect(
        page.locator('.board [style*="radial-gradient"]'),
      ).toHaveCount(0);
      await tap(first.to);
      await expect(piece).toHaveCount(1);
      await expect(page.locator("output")).toContainText(first.from);
      await page.getByText("Undo").click();
      await expect(page.locator("output")).toContainText("Your line");
      await tap(first.from);
      await tap(first.to);
      await page.getByText("Clear", { exact: true }).click();
      await tap(first.from);
      await tap(first.to);
      await shot("calculation");
      await page.locator(".lessonhead button").click();
      await expect(starts.nth(4)).toContainText("Resume");
      await page.evaluate(async () => {
        await navigator.serviceWorker.ready;
      });
      await context.setOffline(true);
      await page.reload();
      await starts.nth(4).click();
      await expect(page.locator("output")).toContainText(first.from);
      await tap(reply.from);
      await tap(reply.to);
      await page.getByText("Submit", { exact: true }).click();
      await expect(
        page.getByRole("heading", { name: "Correct", exact: true }),
      ).toBeVisible();
      await page.getByText("Previous", { exact: true }).click();
      await page.locator(".compare button").last().click();
      await page.getByText("Next ply").click();
      await page.getByText("Finish drill").click();
      await context.setOffline(false);
      await expect(page.locator(".train-hub__summary")).toContainText("5");
      await expect(page.locator('[role="alert"]')).toHaveCount(0);
    });
  });
