import { expect, test } from '../test';

/**
 * A demo in an iframe loads once: in the server's page it would start to load,
 * then again as Angular hydrates it. A page's Usage (`app-usage-code`), and a
 * framed example (`app-demo-container framed`).
 */
for (const [path, title, demo] of [
  ['toc', 'Table of contents', '/demos/toc/toc-usage-demo'],
  ['sidebar', 'Header demo', '/demos/sidebar/header-sidebar-demo'],
] as const)
  test(`/docs/components/${path}: a framed demo loads once`, async ({
    page,
  }) => {
    const loads: string[] = [];
    page.on('request', (request) => {
      if (request.isNavigationRequest() && request.frame().parentFrame())
        loads.push(new URL(request.url()).pathname);
    });
    await page.goto(`/docs/components/${path}`);
    // Lazy: loaded once near the window.
    await page.locator(`iframe[title="${title}"]`).scrollIntoViewIfNeeded();
    await expect.poll(() => loads).toContain(demo);
    expect(loads).toEqual([...new Set(loads)]);
  });
