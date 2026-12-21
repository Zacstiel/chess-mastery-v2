import { expect, test } from "@playwright/test";
import { lessons, core, scenario } from "../src/training";

test("adaptive placement, London, hints, recovery, scenario and review", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.goto("/");
  const next = () => page.locator(".bottom button").click();
  const answer = async (index: number) => {
    await page.locator(".answers button").nth(index).click();
    await next();
  };
  for (const value of [0, 2, 0, 0, 1]) await answer(value);
  await expect(page.getByText("5 / 5")).toBeVisible();
  await page.getByText("Start Today's Training").click();
  const move = async (from: string, to: string) => {
    for (const sq of [from, to])
      await page.locator('[data-square="' + sq + '"]').click();
  };
  for (const id of core) {
    await expect(page.locator(".bottom button")).toHaveCount(0);
    await move(lessons[id].from, lessons[id].to);
    await expect(page.locator(".coach__move")).toContainText(lessons[id].san);
    await next();
  }
  await move("e2", "e4");
  await expect(page.getByText(/Valid Alternative/)).toBeVisible();
  await next();
  for (const id of core.slice(1)) {
    await move(lessons[id].from, lessons[id].to);
    await next();
  }
  await move("g2", "g4");
  await expect(page.getByText(/Mistake/)).toBeVisible();
  await next();
  for (let i = 0; i < 5; i++) await next();
  await expect(page.getByText("Hint 5 of 5")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Hint 5 of 5")).toBeVisible();
  for (const id of [...core, "d4", "d5", "d6", ...scenario]) {
    await move(lessons[id].from, lessons[id].to);
    await expect(page.getByText(/Repertoire move/)).toBeVisible();
    await next();
  }
  for (const value of [0, 1, 0, 2]) await answer(value);
  await expect(page.getByText("Central break mastered")).toBeVisible();
  await expect(page.getByText(/Next review/)).toBeVisible();
  await page.clock.setFixedTime(new Date(Date.now() + 11 * 60 * 1000));
  await page.reload();
  await expect(page.getByText(/positions? due/)).toBeVisible();
  await page.getByText("Start Today's Training").click();
  await expect(page.getByText("Review", { exact: true })).toBeVisible();
  await move("d2", "d4");
  await next();
  await expect(page.getByText("Session recap")).toBeVisible();
});
