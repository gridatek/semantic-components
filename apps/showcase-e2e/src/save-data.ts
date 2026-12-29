import type { Page } from '@playwright/test';

/**
 * A visitor whose browser saves data: the site doesn't load the header's pages
 * ahead, so one picked there has its code still to load. Before `goto`.
 */
export async function saveData(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', {
      configurable: true,
      value: { saveData: true },
    });
  });
}
