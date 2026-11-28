import { expect, test } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * No `light-dark()` in the library's stylesheets: the mode is the `dark`
 * class (no `color-scheme` is written), so `light-dark()` would follow the
 * system's mode, not the app's. Dark values come with the theme's `.dark`.
 * Plain files: no page.
 */
test("the library's stylesheets use no light-dark()", () => {
  const dir = join(__dirname, '../../../../packages/styles/src');
  const found = readdirSync(dir)
    .filter((file) => file.endsWith('.css'))
    .flatMap((file) =>
      readFileSync(join(dir, file), 'utf8')
        .split('\n')
        .map((line, i) => [file, i + 1, line.trim()] as const)
        .filter(([, , line]) => line.includes('light-dark(')),
    )
    .map(([file, line, text]) => `${file}:${line} ${text}`);
  expect(found).toEqual([]);
});
