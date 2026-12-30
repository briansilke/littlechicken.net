import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {
  canStand,
  columnClues,
  ground,
  isSolved,
  rowClues,
  steps,
  tray,
  type AnimalId,
} from "../src/data/puzzle";

const pages = [
  "/",
  "/logic-farm/",
  "/logic-farm/privacy/",
  "/logic-farm/support/",
  "/privacy/",
];

for (const path of pages) {
  test(`${path} has one heading, works and meets WCAG AA`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page).toHaveTitle(/Little Chicken/);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test(`${path} links only to pages that exist`, async ({ page, request }) => {
    await page.goto(path);
    const hrefs = await page
      .locator("a[href^='/']")
      .evaluateAll((links) =>
        links.map((link) => (link as HTMLAnchorElement).pathname),
      );
    for (const href of new Set(hrefs)) {
      expect((await request.get(href)).status(), href).toBe(200);
    }
  });
}

test("each game links its privacy policy and support from the home page", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "Privacy policy" }).first(),
  ).toHaveAttribute("href", "/logic-farm/privacy/");
  await expect(
    page.getByRole("link", { name: "Support" }).first(),
  ).toHaveAttribute("href", "/logic-farm/support/");
});

test("app-ads.txt is plain text with a record line", async ({ request }) => {
  const response = await request.get("/app-ads.txt");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("text/plain");
  expect(await response.text()).toMatch(
    /^[^#\n]+,[^,\n]+,\s*(DIRECT|RESELLER)/m,
  );
});

test("an unknown address shows the not found page", async ({ page }) => {
  await page.goto("/no-such-page/");
  await expect(page.locator("h1")).toHaveText("Page not found");
});

test("the site loads nothing from other websites", async ({ page }) => {
  const outside: string[] = [];
  page.on("request", (request) => {
    const { protocol, hostname } = new URL(request.url());
    if (protocol.startsWith("http") && hostname !== "localhost") {
      outside.push(request.url());
    }
  });
  for (const path of pages) {
    await page.goto(path, { waitUntil: "networkidle" });
  }
  expect(outside).toEqual([]);
});

test("no page scrolls sideways", async ({ page }) => {
  for (const path of pages) {
    await page.goto(path);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
      path,
    ).toBeLessThanOrEqual(0);
  }
});

test("the puzzle has one solution, which its hints lead to", () => {
  const cells = ground.map((_, cell) => cell).filter(canStand);
  const animals = tray.flatMap(({ id, count }) =>
    Array<AnimalId>(count).fill(id),
  );
  const solutions: string[] = [];
  const placed = new Map<number, AnimalId>();
  const place = (nth: number, from: number) => {
    if (nth === animals.length) {
      if (isSolved(placed)) solutions.push(JSON.stringify([...placed].sort()));
      return;
    }
    for (let i = from; i < cells.length; i++) {
      if (placed.has(cells[i])) continue;
      placed.set(cells[i], animals[nth]);
      place(nth + 1, animals[nth + 1] === animals[nth] ? i + 1 : 0);
      placed.delete(cells[i]);
    }
  };
  place(0, 0);
  expect(solutions).toHaveLength(1);
  const hinted = new Map(steps.map(({ cell, animal }) => [cell, animal]));
  expect(solutions[0]).toBe(JSON.stringify([...hinted].sort()));
  expect(rowClues.reduce((a, b) => a + b)).toBe(animals.length);
  expect(columnClues.reduce((a, b) => a + b)).toBe(animals.length);
});

test("the puzzle can be solved, and a hint finds a mistake", async ({
  page,
}) => {
  await page.goto("/logic-farm/");
  const puzzle = page.locator("farm-puzzle");
  const says = puzzle.getByRole("status");
  const hint = puzzle.getByRole("button", { name: "Hint" });
  const cell = (n: number) => puzzle.locator(`[data-cell="${n}"]`);

  await cell(0).click();
  await expect(cell(0)).toHaveAccessibleName(/pig, worried/);
  await hint.click();
  await expect(says).toContainText("doesn't belong here");
  await cell(0).click();
  await expect(cell(0)).toHaveAccessibleName(/empty/);

  for (const step of steps) {
    await hint.click();
    await expect(says).toHaveText(step.why);
    await cell(step.cell).click();
  }
  await expect(says).toContainText("Solved!");
  await expect(puzzle.locator(".clue.met")).toHaveCount(8);

  await puzzle.getByRole("button", { name: "Start again" }).click();
  await expect(puzzle.locator("[data-has]")).toHaveCount(0);
});

test("an animal's card turns over to its rule and stays readable", async ({
  page,
}) => {
  await page.goto("/logic-farm/");
  for (const card of await page.locator("flip-card").all()) {
    await card.getByRole("button").click();
    await expect(card.getByRole("button")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(card.getByRole("button")).toHaveAccessibleName(
      (await card.getByRole("status").textContent())!,
    );
  }
  await page.waitForTimeout(800);
  const results = await new AxeBuilder({ page })
    .include(".cards")
    .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("the whole animal shows on both sides of its card", async ({ page }) => {
  await page.goto("/logic-farm/");
  const pictures = await page.locator("flip-card i").evaluateAll((all) =>
    all.map((picture) => {
      const animal = getComputedStyle(picture, "::before");
      return {
        width: parseFloat(animal.width),
        height: parseFloat(animal.height),
        roomAcross: picture.clientWidth,
        roomDown: picture.clientHeight,
      };
    }),
  );
  expect(pictures).toHaveLength(14);
  for (const { width, height, roomAcross, roomDown } of pictures) {
    expect(width).toBeGreaterThan(90);
    expect(Math.abs(width - height)).toBeLessThan(1);
    expect(width).toBeLessThanOrEqual(roomAcross + 1);
    expect(height).toBeLessThanOrEqual(roomDown + 1);
  }
});

test("a page carries its styles, so one saved before a deploy still has them", async ({
  page,
}) => {
  for (const path of ["/", "/logic-farm/", "/logic-farm/privacy/"]) {
    await page.goto(path);
    await expect(page.locator('link[rel="stylesheet"]')).toHaveCount(0);
  }
});

test("the screens move along with the buttons", async ({ page }) => {
  await page.goto("/logic-farm/");
  const row = page.locator("screen-show .row");
  await page.getByRole("button", { name: "Next screen" }).click();
  await expect
    .poll(() => row.evaluate((r) => r.scrollLeft))
    .toBeGreaterThan(100);
});

const moving = () =>
  document
    .getAnimations()
    .filter(
      (animation) =>
        animation.timeline instanceof DocumentTimeline &&
        animation.playState === "running",
    ).length;

test("Pause motion stops the clouds and the animals", async ({ page }) => {
  await page.goto("/");
  expect(await page.evaluate(moving)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pause motion" }).click();
  await expect.poll(() => page.evaluate(moving)).toBe(0);
  await page.waitForTimeout(1600);
  expect(await page.evaluate(moving)).toBe(0);
});

test("an animal calls when tapped, and not with the sound off", async ({
  page,
}) => {
  const fetched: string[] = [];
  page.on("request", (request) => {
    const file = request.url().match(/([\w-]+)\.[\w-]+\.(mp3|wav)$/);
    if (file) fetched.push(file[1]);
  });
  await page.goto("/", { waitUntil: "networkidle" });
  expect(fetched, "nothing sounds by itself").toEqual([]);
  const tap = (animal: string) =>
    page
      .locator(`.hero [data-animal="${animal}"] .body`)
      .first()
      .dispatchEvent("click");
  await tap("cow");
  await expect.poll(() => fetched).toEqual(["cow"]);
  await page.getByRole("button", { name: "Sound" }).click();
  await tap("pig");
  await page.waitForTimeout(300);
  expect(fetched).toEqual(["cow"]);
});

test("nothing moves with Reduce Motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForTimeout(1600);
  expect(await page.evaluate(moving)).toBe(0);
});

test("the build keeps the scroll animations and the header's blur", async ({
  page,
}) => {
  await page.goto("/logic-farm/");
  const phone = page.locator("screen-show .phone").first();
  expect(
    await phone.evaluate((p) =>
      getComputedStyle(p).getPropertyValue("animation-timeline"),
    ),
  ).toContain("view");
  expect(
    await page
      .locator(".site-header")
      .evaluate((h) => getComputedStyle(h).backdropFilter),
  ).toContain("blur");
});
