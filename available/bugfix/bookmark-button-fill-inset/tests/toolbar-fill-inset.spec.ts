import type { Locator, Page } from "@playwright/test";
import { control, expect, openArticle, startCapture, test } from "./fixtures";

const garden = "A garden for every season";

/** How far a button's fill is painted from each edge of its box, in pixels. A
 *  button without a fill, in the same row, shows what the capsule looks like. */
async function fillInset(page: Page, button: Locator, plain: Locator) {
  const [box, reference] = [
    (await button.boundingBox())!,
    (await plain.boundingBox())!,
  ];
  const image = (await page.screenshot()).toString("base64");
  return page.evaluate(
    async ({ image, box, reference }) => {
      const bytes = Uint8Array.from(atob(image), (c) => c.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes]));
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext("2d")!;
      context.drawImage(bitmap, 0, 0);
      const pixel = (from: typeof box, x: number, y: number) =>
        context.getImageData(
          Math.round(from.x) + x,
          Math.round(from.y) + y,
          1,
          1
        ).data;
      const last = Math.round(box.width) - 1;
      const middle = Math.round(box.width / 2);
      const firstFilled = (at: (step: number) => [number, number]) => {
        // The capsule's outline, antialiased at its round ends, covers two pixels.
        for (let step = 2; step < middle; step++) {
          const [x, y] = at(step);
          const a = pixel(box, x, y);
          const b = pixel(reference, x, y);
          if ([0, 1, 2].some((i) => Math.abs(a[i] - b[i]) > 6)) return step;
        }
        return null;
      };
      return {
        top: firstFilled((step) => [middle, step]),
        bottom: firstFilled((step) => [middle, last - step]),
        left: firstFilled((step) => [step, middle]),
        right: firstFilled((step) => [last - step, middle]),
      };
    },
    { image, box, reference }
  );
}

const inset = { top: 4, bottom: 4, left: 4, right: 4 };

async function bookmarkArticle(
  page: Page,
  color: string,
  theme: "light" | "dark" = "light"
) {
  await startCapture(page, theme);
  await openArticle(page, garden);
  const toggle = control(page, "button", "bookmark-toggle");
  await toggle.click();
  const palette = control(page, "dialog", "bookmark-palette");
  await control(palette, "button", color).click();
  await expect(toggle).toHaveAttribute("data-bookmark-color", color);
  if (await palette.isVisible()) await page.keyboard.press("Escape");
  await expect(palette).toHaveCount(0);
  return toggle;
}

for (const theme of ["light", "dark"] as const) {
  for (const width of [1440, 900]) {
    test(`a bookmark's fill stays clear of the capsule's edge in ${theme} at width ${width}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      const toggle = await bookmarkArticle(page, "red", theme);
      const share = control(page, "button", "share");
      await page.mouse.move(0, 400);
      expect(await fillInset(page, toggle, share)).toEqual(inset);
      await toggle.hover();
      expect(await fillInset(page, toggle, share)).toEqual(inset);
    });
  }

  test(`the Sidebar button's fill stays clear of the capsule's edge in ${theme}`, async ({
    page,
  }) => {
    await startCapture(page, theme);
    const toggle = control(page, "button", "sidebar-toggle");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await page.mouse.move(0, 400);
    expect(
      await fillInset(page, toggle, control(page, "button", "refresh").first())
    ).toEqual(inset);
  });
}

test("a bookmarked button takes clicks across its whole box", async ({
  page,
}) => {
  const toggle = await bookmarkArticle(page, "red");
  const result = await toggle.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    return {
      width: box.width,
      height: box.height,
      hits: [
        [middle.x, box.top + 1],
        [middle.x, box.bottom - 2],
        [box.left + 1, middle.y],
        [box.right - 2, middle.y],
      ].map(([x, y]) => element.contains(document.elementFromPoint(x, y))),
    };
  });
  expect(result).toEqual({
    width: 36,
    height: 36,
    hits: [true, true, true, true],
  });
});
