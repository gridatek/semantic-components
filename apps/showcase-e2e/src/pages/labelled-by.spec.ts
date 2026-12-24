import { expect, test } from '@playwright/test';
import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * A part named by another part of its own (a label, a title, its field's
 * label) takes an `aria-labelledby` of yours too, as an input: without one,
 * its own binding drops the attribute you write on it. Plain files: no page.
 */
const root = join(__dirname, '../../../../packages/ui');

/** Always named by the part that goes with it: no name of yours to keep. */
const ALLOWED = [
  // By its trigger, whose `aria-labelledby` or `aria-label` names both.
  'src/lib/components/select/select-list.ts',
  // By its step's trigger.
  'src/lib/components/stepper/stepper-panel.ts',
  // By its item.
  'src/lib/components/tree/tree-item-checkbox.ts',
];

test('every part named by its own label keeps your aria-labelledby', () => {
  const found = globSync('**/src/lib/components/**/*.ts', { cwd: root })
    .map((file) => file.replace(/\\/g, '/'))
    .filter((file) => {
      const source = readFileSync(join(root, file), 'utf8');
      const takesYours = /alias: 'aria-labelledby'/.test(source);
      return source.includes("'[attr.aria-labelledby]'") && !takesYours;
    })
    .filter((file) => !ALLOWED.includes(file));
  expect(found.sort()).toEqual([]);
});
