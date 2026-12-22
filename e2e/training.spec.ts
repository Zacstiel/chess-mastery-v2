import { solve } from "./drill-helpers";
import { daily } from "../src/director";
import { loadAllUnits } from "../src/content";
import { loadAllDrills } from "../src/drills";
import { initial } from "../src/training";
import { expect, test } from "@playwright/test";
import { lessons, core, scenario } from "../src/training";

test.beforeAll(async () => {
  await Promise.all([loadAllUnits(), loadAllDrills()]);
});

test("adaptive placement, London, hints, recovery, scenario and review", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.goto("/");
  await page.getByRole("button", { name: "Start quick check" }).click();
  const next = () => page.locator(".bottom button").click();
  const answer = async (index: number) => {
    await page.locator(".answers button").nth(index).click();
    await next();
  };
  for (const value of [0, 2, 0, 0, 1]) await answer(value);
  await expect(page.getByText("5 / 5")).toBeVisible();
  await page.getByRole("link", { name: "Choose an opening" }).click();
  await page.locator(".opening-unit").first().click();
  await page.locator(".budget select").selectOption("30");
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
  for (const task of daily({ ...initial, minutes: 30 }, Date.now()).tasks)
    if (task.stage === "Trainer") await solve(page, task.id);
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

test.describe("mobile training", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  test("Learn gates Continue, plan and both cursors survive reload", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Start quick check" }).click();
    const next = () => page.locator(".bottom button").tap();
    for (const value of [0, 2, 0, 0, 1]) {
      await page.locator(".answers button").nth(value).tap();
      await next();
    }
    await page.getByRole("link", { name: "Choose an opening" }).click();
    await page.locator(".opening-unit").first().click();
    const plan = page.getByRole("button", { name: "Plan", exact: true });
    await plan.tap();
    await page.getByText("90 days").tap();
    await page
      .locator(".details__label select")
      .selectOption("Threat recognition");
    await page.getByText("Save plan").tap();
    await page.getByText("Start Today's Training").tap();
    const move = async (...squares: string[]) => {
      for (const sq of squares)
        await page.locator('[data-square="' + sq + '"]').tap();
    };
    await move("e2", "e4");
    await expect(page.getByText(/Valid Alternative/)).toBeVisible();
    await expect(page.getByText("Continue", { exact: true })).toHaveCount(0);
    await page.getByText("Try again").tap();
    await move("d2", "d4");
    await next();
    const home = page.locator(".lessonhead button");
    await home.tap();
    await expect(page.locator(".unit-row").first()).toContainText("1 / 8");
    const deviation = page
      .locator(".unit-row")
      .filter({ hasText: "Deviation" });
    await deviation.tap();
    await move("c2", "c3");
    await next();
    await home.tap();
    await page.reload();
    await plan.tap();
    await expect(page.getByText(/of 90 · Threat recognition/)).toBeVisible();
    await page.keyboard.press("Escape");
    await deviation.tap();
    await expect(page.locator(".lessonpanel small").first()).toHaveText(
      "2 of 3",
    );
    await home.tap();
    await page.getByText("Resume Learn").tap();
    await expect(page.locator(".lessonfoot span").first()).toHaveText("Bf4");
  });
});
