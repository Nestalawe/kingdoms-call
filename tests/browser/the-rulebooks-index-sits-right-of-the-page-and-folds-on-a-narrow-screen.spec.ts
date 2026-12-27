// Each rulebook's index of key terms sits to the right of the chapters, as the contents list sits to their left, and
// both stay in view as the reader scrolls. Where the screen is too narrow for three columns the index folds behind an
// "Index" button above the page, opens on a tap, and folds again once a term is chosen; nothing makes the page scroll
// sideways. The contents list marks the chapter being read.
// Layout only exists in a real browser, so this is a Chromium page test; the links themselves are
// tests/static/both-rulebooks-have-an-index-of-key-terms-whose-links-land-on-their-terms.test.ts.
import { expect, test } from '@playwright/test';
import { routeExternal } from '../lib/boot.ts';

for (const book of ['kingdoms-call-rules.html', 'kingdoms-call-rules-intro.html']) {
  test.describe(book, () => {
    test.beforeEach(async ({ page }) => {
      await routeExternal(page, '');
    });

    test('on a wide screen the index is right of the page, and stays in view with the contents', async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`/${book}#victory`);
      const edges = await page.evaluate(() =>
        ['toc', 'index']
          .map((id) => document.getElementById(id)?.getBoundingClientRect())
          .concat(document.querySelector('main')?.getBoundingClientRect())
          .map((r) => ({ left: Math.round(r?.left ?? NaN), right: Math.round(r?.right ?? NaN) })),
      );
      const [toc, index, main] = edges;
      expect(toc?.right).toBeLessThanOrEqual(main?.left ?? NaN);
      expect(index?.left).toBeGreaterThanOrEqual(main?.right ?? NaN);
      await expect(page.locator('#toc a[aria-current="location"]')).toHaveAttribute('href', '#victory');
      await expect(page.locator('#index .toc-head')).toBeInViewport();
      await expect(page.locator('#toc .toc-head')).toBeInViewport();
      await expect(page.locator('#indexToggle')).toBeHidden();
    });

    for (const width of [1000, 390])
      test(`at ${String(width)} pixels wide it folds behind its button`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`/${book}`);
        const aTerm = page.locator('#index a', { hasText: /^Defend$/ });
        await expect(aTerm).toBeHidden();
        await page.locator('#indexToggle').click();
        await expect(aTerm).toBeVisible();
        await aTerm.click();
        await expect(aTerm).toBeHidden();
        await expect(page.locator('main [id]:target')).toBeInViewport();
        const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(over).toBeLessThanOrEqual(0);
      });
  });
}
