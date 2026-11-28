import { expect, test } from '../test';

/**
 * The mode is the `dark` class on `<html>`, nothing more: no `color-scheme`
 * written on it (the user, 2026-11-28 — the PDF Viewer, whose stylesheet
 * needed it, will follow the library's way).
 */
test.describe('Preset mode: the class only', () => {
  test('the chosen mode, not the system: the class, and no color-scheme on <html>', async ({
    page,
    baseURL,
  }) => {
    await page
      .context()
      .addCookies([{ name: 'sc-mode', value: 'light', url: baseURL ?? '' }]);
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/demos/theming/theme-toggle-demo');
    const html = page.locator('html');
    await expect(html).not.toHaveClass(/\bdark\b/);
    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(html).toHaveClass(/\bdark\b/);
    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expect(html).not.toHaveClass(/\bdark\b/);
    expect(await html.evaluate((el: HTMLElement) => el.style.colorScheme)).toBe(
      '',
    );
  });

  test('a page with nothing of the theme on it (a demo alone, the dev-only iframe) still takes the saved mode: the app starts the preset manager itself', async ({
    page,
    baseURL,
  }) => {
    await page
      .context()
      .addCookies([{ name: 'sc-mode', value: 'dark', url: baseURL ?? '' }]);
    // No header, no theme menu: nothing on it injects the manager.
    await page.goto('/demos/toc/toc-usage-demo');
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  });
});

test.describe('Preset mode: across tabs', () => {
  test('dark chosen in one tab: the other tab turns dark too, and back', async ({
    page,
    baseURL,
  }) => {
    await page
      .context()
      .addCookies([{ name: 'sc-mode', value: 'light', url: baseURL ?? '' }]);
    const other = await page.context().newPage();
    await page.goto('/demos/theming/theme-toggle-demo');
    await other.goto('/demos/theming/theme-toggle-demo');
    await expect(other.locator('html')).not.toHaveClass(/\bdark\b/);
    // The tab clicked keeps its fade: transitions never paused there.
    await page.evaluate(() => {
      const w = window as unknown as { paused: boolean };
      w.paused = false;
      new MutationObserver((records) => {
        for (const record of records)
          for (const node of record.addedNodes)
            if (node.textContent?.includes('transition:none')) w.paused = true;
      }).observe(document.head, { childList: true });
    });

    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    expect(
      await page.evaluate(
        () => (window as unknown as { paused: boolean }).paused,
      ),
    ).toBe(false);
    // The other tab: the browser's storage event.
    await expect(other.locator('html')).toHaveClass(/\bdark\b/);
    // Switched, not faded: no colour transition from the old mode (seen as
    // the old colours, then a slow change, on coming back to the tab).
    expect(
      await other.evaluate(
        () =>
          document.getAnimations().filter((a) => a instanceof CSSTransition)
            .length,
      ),
    ).toBe(0);

    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expect(other.locator('html')).not.toHaveClass(/\bdark\b/);
  });
});
