import { expect, test } from '@playwright/test';
import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Signal Forms puts the focus in a field (`focusBoundControl()`, on the first
 * invalid one) by the control's own `focus()`: without one it asks the host,
 * and a `div` doesn't take it. Plain files: no page.
 */
const root = join(__dirname, '../../../../packages/ui');

/** Focused by their host. */
const ALLOWED = [
  // The pad itself: a tab stop.
  'src/lib/components/signature-pad/signature-pad.ts',
];

test('every form control has a focus(), or is an input', () => {
  const sources = new Map(
    globSync('**/src/lib/components/**/*.ts', { cwd: root }).map((file) => [
      file.replace(/\\/g, '/'),
      readFileSync(join(root, file), 'utf8'),
    ]),
  );
  /** Its own `focus()`, its base's, or a native input's. */
  const canFocus = (source: string): boolean => {
    if (/^ {2}focus\(/m.test(source) || source.includes("selector: 'input["))
      return true;
    const parent = /class \w+(?:<.*?>)?\s+extends (\w+)/.exec(source)?.[1];
    const base = [...sources.values()].find((other) =>
      new RegExp(`class ${parent}\\b`).test(other),
    );
    return !!base && canFocus(base);
  };
  const found = [...sources]
    .filter(([, source]) =>
      /implements[^{]*\bForm(Value|Checkbox)Control\b/.test(source),
    )
    .filter(([, source]) => !canFocus(source))
    .map(([file]) => file)
    .filter((file) => !ALLOWED.includes(file));
  expect(found.sort()).toEqual([]);
});
