import { workspaceRoot } from '@nx/devkit';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Read from the sources: no page. Each theme file has shadcn's variables
// first, then the library's own (--sc-…) in one block, always last: easy to
// find, and shadcn's part can be replaced whole.
const THEMES = [
  'apps/showcase/src/styles.css',
  'apps/dashboard/src/styles.css',
  'apps/styles/custom/src/styles.css',
  'apps/styles/sera/src/styles.css',
  // The theme to copy, on the Get Started page.
  'apps/showcase/src/app/pages/overview/get-started-page.ts',
];

/** The variables each `selector { … }` block sets, in order; ours are marked. */
function blocks(source: string, selector: string) {
  return source
    .split(`\n${selector} {\n`)
    .slice(1)
    .map((rest) =>
      [...rest.split('\n}')[0].matchAll(/^ {2}(--[\w-]+):\s*([^;]*);/gm)].map(
        ([, name, value]) => ({
          name,
          ours: name.startsWith('--sc-') || value.includes('var(--sc-'),
        }),
      ),
    )
    .filter((variables) => variables.some(({ ours }) => ours));
}

for (const file of THEMES) {
  test(`${file}: the library's own variables last, in the same order in light and dark`, () => {
    const source = readFileSync(join(workspaceRoot, file), 'utf8').replace(
      /\r\n/g,
      '\n',
    );
    const own = (selector: string) => {
      const found = blocks(source, selector);
      for (const variables of found) {
        const first = variables.findIndex(({ ours }) => ours);
        expect(
          variables
            .slice(first)
            .filter(({ ours }) => !ours)
            .map(({ name }) => name),
          `${selector}: not ours, after ${variables[first].name}`,
        ).toEqual([]);
      }
      return found.flat().flatMap(({ name, ours }) => (ours ? [name] : []));
    };
    // Here only the colours with a Tailwind class, in every theme: without them
    // bg-success and text-warning don't exist (toast, alert, badge). The others
    // are read as they are, --sc-….
    expect(own('@theme inline')).toEqual([
      '--color-success',
      '--color-warning',
    ]);
    const light = own(':root');
    expect(light).not.toEqual([]);
    expect(own('.dark')).toEqual(light);
    // The numbered colours (highlight, ink, confetti) are five each.
    const numbered = light.flatMap((name) => /^(.+)-\d$/.exec(name)?.[1] ?? []);
    expect(light.filter((name) => /-\d$/.test(name))).toEqual(
      [...new Set(numbered)].flatMap((set) =>
        [1, 2, 3, 4, 5].map((n) => `${set}-${n}`),
      ),
    );
  });
}

test("the theme to copy has all the library's variables, as the showcase", () => {
  const own = (file: string) =>
    [':root', '.dark'].map(
      (selector) =>
        readFileSync(join(workspaceRoot, file), 'utf8')
          .replace(/\r\n/g, '\n')
          .split(`\n${selector} {\n`)
          .slice(1)
          .map((rest) => rest.split('\n}')[0])
          .join('\n')
          .match(/^ {2}--sc-[\w-]+: [^;]*;/gm) ?? [],
    );
  const showcase = own('apps/showcase/src/styles.css');
  expect(showcase[0].length).toBeGreaterThan(0);
  expect(
    own('apps/showcase/src/app/pages/overview/get-started-page.ts'),
  ).toEqual(showcase);
});
