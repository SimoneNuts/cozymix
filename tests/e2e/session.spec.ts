import { test, expect } from "@playwright/test";
import { contextState, expectAudible, expectSilent, openApp, soundButton } from "./helpers";

test("a shared link loads the mix, skips unknown sounds and waits for Play", async ({ page }) => {
  const problems = await openApp(page, "./#mix=waves.50,wind.20,ghost.30");
  await expect(page.locator(".toast")).toContainText("Someone shared a mix with you");
  await expect(page.locator(".toast")).toContainText("1 sound isn’t available here.");
  expect(new URL(page.url()).hash).toBe("");
  expect(await contextState(page)).toBe("none");
  await expect(page.getByRole("slider", { name: "Waves volume" })).toHaveValue("50");
  await expect(page.getByRole("slider", { name: "Wind volume" })).toHaveValue("20");
  await page.getByRole("button", { name: "Play" }).click();
  await expectAudible(page);
  expect(problems).toEqual([]);
});

test("Share copies a link that recreates the mix", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "clipboard permissions are Chromium-only in Playwright");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openApp(page);
  await page.getByRole("button", { name: "Seaside", exact: true }).click();
  await page.getByRole("button", { name: "Share" }).click();
  await expect(page.locator(".toast")).toContainText("Link copied");
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toMatch(/#mix=wind\.30,waves\.60$/);
});

test("the sleep timer counts down on the wall clock, fades, then pauses", async ({ page }) => {
  await page.clock.install();
  await openApp(page);
  await page.getByRole("button", { name: "Night train", exact: true }).click();
  await expectAudible(page);

  await page.getByRole("button", { name: "Sleep timer" }).click();
  const dialog = page.getByRole("dialog", { name: "Sleep timer" });
  await dialog.getByRole("button", { name: "15 min" }).click();
  await expect(dialog.getByRole("button", { name: "15 min" })).toHaveAttribute("aria-pressed", "true");
  await expect(dialog.locator(".timer-status")).toContainText("left · Ends at");
  await dialog.getByRole("button", { name: "Done" }).click();
  await expect(page.locator(".pill")).toHaveText(/1[45]:\d\d/);

  await page.clock.fastForward("14:45");
  await expect(page.locator(".dock-status")).toHaveText("Fading out…");
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();

  await page.clock.fastForward("00:30");
  await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
  await expect(page.locator(".toast")).toContainText("Sleep timer finished");
  await expect(page.locator(".pill")).toHaveText("Sleep timer");
  await expectSilent(page);
  await expect(soundButton(page, "Train")).toHaveAttribute("aria-pressed", "true");

  // Playing again is at full volume, not stuck at the faded level.
  await page.getByRole("button", { name: "Play" }).click();
  await expectAudible(page);
});

test("Italian browsers get Italian, and the choice is remembered", async ({ browser }) => {
  const context = await browser.newContext({ locale: "it-IT" });
  const page = await context.newPage();
  const problems = await openApp(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "it");
  await expect(page.getByRole("heading", { name: "Suoni" })).toBeVisible();
  await page.getByRole("button", { name: "Pioggia", exact: true }).click();
  await expect(page.getByRole("slider", { name: "Volume Pioggia" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Pausa" })).toBeVisible();

  await page.getByRole("button", { name: "Switch to English" }).click();
  await expect(page.getByRole("heading", { name: "Sounds" })).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("button", { name: "Rain", exact: true })).toBeVisible();
  expect(problems).toEqual([]);
  await context.close();
});

test("the theme follows the system until one is picked, and is remembered", async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: "dark" });
  const page = await context.newPage();
  const problems = await openApp(page, "./", { audio: false });
  const html = page.locator("html");
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await expect(html).toHaveAttribute("data-theme", "dark");
  const dark = await background();

  // The icon shows the current theme (a moon at night); the name says what a press does.
  await expect(page.locator(".theme-button")).toHaveAttribute("data-theme-icon", "dark");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(page.locator(".theme-button")).toHaveAttribute("data-theme-icon", "light");
  await expect.poll(background).not.toBe(dark);
  await expect(page.getByRole("button", { name: "Switch to dark theme" })).toBeVisible();

  // The pick wins over the system, from the first paint after a reload.
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");
  // With reduced motion the switch is immediate: no transition, no fade.
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  expect(await html.getAttribute("data-theme")).toBe("dark");
  expect(await html.getAttribute("data-theme-fade")).toBeNull();
  expect(problems).toEqual([]);
  await context.close();
});

test("without Web Audio, a clear message and controls that still work", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "AudioContext", { value: undefined, configurable: true });
    Object.defineProperty(window, "webkitAudioContext", { value: undefined, configurable: true });
  });
  await openApp(page, "./", { audio: false });
  await expect(page.locator(".banner[role=alert]")).toContainText("can’t play sounds");
  await soundButton(page, "Rain").click();
  await expect(soundButton(page, "Rain")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Turn everything off" }).click();
  await expect(page.locator(".pad-toggle[aria-pressed=true]")).toHaveCount(0);
});

test("reloading keeps the page exactly where it was", async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await openApp(page, "./", { audio: false });
  // On a slow device the app starts after the browser restores the scroll,
  // while the page is still a short splash. Slow Chromium down to show it.
  if (browserName === "chromium") {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 8 });
  }
  for (const y of [0, 400]) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(200);
    await page.reload();
    // Wait until the app has started and the sections have risen into place.
    await expect(page.locator(".pad").first()).toBeVisible();
    await page.waitForTimeout(1200);
    expect(await page.evaluate(() => window.scrollY), `from ${y}`).toBe(y);
  }
});

test("the header and the player are glass over the page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openApp(page, "./", { audio: false });
  const header = page.locator(".header");
  const glass = () => header.evaluate((el) => Number(getComputedStyle(el, "::before").opacity));
  // Nothing stays animated on them, or the browser would not blur behind them.
  await expect
    .poll(() => page.evaluate(() => document.querySelector(".header")!.getAnimations().length))
    .toBe(0);
  for (const selector of [".dock", ".header"]) {
    const filter = await page
      .locator(selector)
      .evaluate((el, pseudo) => getComputedStyle(el, pseudo).backdropFilter, selector === ".header" ? "::before" : null);
    expect(filter, selector).toContain("blur");
  }
  // At the top the header is clear where scroll-driven animations exist;
  // once the page scrolls it turns to glass everywhere.
  if (await page.evaluate(() => CSS.supports("animation-timeline: scroll()"))) {
    expect(await glass()).toBeLessThan(0.1);
  }
  await page.evaluate(() => window.scrollTo(0, 300));
  await expect.poll(glass).toBeGreaterThan(0.9);
  const box = await header.boundingBox();
  expect(box?.y).toBe(0);
});

test("the glass stays frosted while the theme switches", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openApp(page, "./", { audio: false });
  const hasViewTransitions = await page.evaluate(() => "startViewTransition" in document);
  test.skip(!hasViewTransitions, "Without view transitions the theme cross-fades the live page.");
  const dockAlpha = () =>
    page.locator(".dock").evaluate((el) => {
      const match = /rgba?\(([^)]+)\)/.exec(getComputedStyle(el).backgroundColor);
      const parts = match ? match[1].split(",") : [];
      return parts.length === 4 ? Number(parts[3]) : 1;
    });
  expect(await dockAlpha()).toBeLessThan(0.9);

  // Snapshots of the page leave out backdrop blur in Safari, so the bars are
  // solid while the switch is on screen, then turn back into glass.
  await page.evaluate(() => {
    (document.querySelector(".theme-button") as HTMLElement).click();
    (window as unknown as { switching: boolean }).switching =
      document.documentElement.dataset.themeSwitch !== undefined;
  });
  expect(await page.evaluate(() => (window as unknown as { switching: boolean }).switching)).toBe(true);
  expect(await dockAlpha()).toBe(1);
  await expect(page.locator("html")).not.toHaveAttribute("data-theme-switch");
  await expect.poll(dockAlpha).toBeLessThan(0.9);
});
