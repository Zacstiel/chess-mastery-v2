import { expect, test } from "@playwright/test";
import { loadAllUnits } from "../src/content";
import { lessons } from "../src/training";
import { units } from "../src/academy";

test.beforeAll(async () => {
  await loadAllUnits();
});

for (const [width, height] of [
  [390, 844],
  [1366, 768],
])
  test.describe("Academy " + width, () => {
    test.use({
      viewport: { width, height },
      hasTouch: width === 390,
      isMobile: width === 390,
    });
    test("catalog, skill bounds, Black training, switching and resume", async ({
      page,
    }) => {
      test.setTimeout(90000);
      await page.goto("/");
      await page.getByRole("button", { name: "Start quick check" }).click();
      const shot = async (name: string) => {
        await page.evaluate(async () => {
          await document.fonts.ready;
        });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
        if (process.env.QA_DIR)
          await page.screenshot({
            path: process.env.QA_DIR + "/p5-" + name + width + ".png",
            animations: "disabled",
          });
      };
      const next = () => page.locator(".bottom button").click();
      for (const n of [0, 2, 0, 0, 1]) {
        await page.locator(".answers button").nth(n).click();
        await next();
      }
      await page.getByRole("link", { name: "Choose an opening" }).click();
      await page.locator(".opening-unit").first().click();
      const go = page.locator(".academy-link");
      const stage = (label: string) =>
        page.locator(".unit-row").filter({ hasText: label }).click();
      const home = () => page.locator(".lessonhead button").click();
      await expect(go).toBeVisible();
      await expect(page.getByText("Start Today's Training")).toBeInViewport({
        ratio: 1,
      });
      await shot("home");
      await page.getByRole("button", { name: "Skills" }).click();
      const skills = page.locator(".details__skill");
      for (const i of [0, 1, 6]) {
        const skill = skills.nth(i);
        await skill.locator("summary").click();
        const last = skill.locator("dd").last();
        await last.scrollIntoViewIfNeeded();
        await expect(last).toHaveText("Not scheduled");
        expect(
          await skill.evaluate(
            (el) =>
              el.getBoundingClientRect().bottom -
              el.querySelector("dd:last-child")!.getBoundingClientRect().bottom,
          ),
        ).toBeGreaterThan(7);
        if (i === 0) await shot("skills");
      }
      await page.getByLabel("Close dialog").click();
      await go.click();
      await expect(page.locator(".opening-unit")).toHaveCount(4);
      await shot("white");
      const choose = (name: string) =>
        page.locator(".opening-unit").filter({ hasText: name }).click();
      await choose(units.italian.title);
      await stage("Learn");
      await expect(page.locator(".lessonpanel small").first()).toHaveText(
        "1 of 6",
      );
      await shot("italian");
      await home();
      await go.click();
      await page.getByRole("tab", { name: "Black" }).click();
      await expect(page.locator(".opening-unit")).toHaveCount(5);
      await expect(page.getByText(/development idea/)).toBeVisible();
      await shot("black");
      await choose(units.caro.title);
      await stage("Learn");
      await expect(page.locator(".lessonpanel small").first()).toHaveText(
        "1 of 6",
      );
      await home();
      await page.getByText("Start Today's Training").click();
      await expect(page.locator(".files")).toHaveText("hgfedcba");
      await expect(page.locator(".lessonpanel small").first()).toHaveText(
        /^Session 1 of \d+$/,
      );
      await shot("caro");
      const play = async (id: string) => {
        for (const square of [lessons[id].from, lessons[id].to]) {
          const cell = page.locator('[data-square="' + square + '"]');
          if (width === 390) await cell.tap();
          else await cell.click();
        }
        await expect(page.locator(".coach")).toBeVisible();
      };
      await play("caro-m1");
      await shot("coach");
      await next();
      await home();
      await stage("Scenario");
      await shot("scenario");
      await play("caro-s1");
      await next();
      await home();
      await stage("Quiz");
      await shot("quiz");
      await home();
      await page.getByRole("button", { name: /^Review/ }).click();
      await shot("review");
      await page.getByLabel("Close dialog").click();
      await go.click();
      await page.getByRole("tab", { name: "White" }).click();
      await choose(units.italian.title);
      await expect(page.locator(".unit-row").first()).toContainText("0 / 6");
      await go.click();
      await page.getByRole("tab", { name: "Black" }).click();
      await choose(units.caro.title);
      await expect(page.getByText("Resume Learn")).toBeVisible();
      await page.reload();
      await page.getByText("Resume Learn").click();
      await expect(page.locator(".lessonfoot span").first()).toHaveText("d5");
      await expect(page.locator('[role="alert"]')).toHaveCount(0);
    });
  });
