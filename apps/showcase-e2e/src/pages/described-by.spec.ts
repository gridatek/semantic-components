import { expect, test } from '@playwright/test';
import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * A control described by its field (`descriptionIds()`) takes an
 * `aria-describedby` of yours too, as an input: without one, its own binding
 * drops the attribute you write on it. Plain files: no page.
 */
const root = join(__dirname, '../../../../packages/ui');

/** Described by its field, with no `aria-describedby` of its own to keep. */
const ALLOWED = [
  // Hands the field's to the combobox's trigger, which takes yours.
  'src/lib/components/combobox/combobox-base.ts',
  // Hands the field's to the date pickers' triggers, which take yours.
  'src/lib/components/field/field-trigger.ts',
  // Its text box is inside: an attribute on it stays where you wrote it.
  'editor/src/lib/components/editor/editor-content.ts',
];

test('every control its field describes keeps your aria-describedby', () => {
  const found = globSync('**/src/lib/components/**/*.ts', { cwd: root })
    .map((file) => file.replace(/\\/g, '/'))
    .filter((file) => {
      const source = readFileSync(join(root, file), 'utf8');
      const takesYours =
        source.includes("{ alias: 'aria-describedby' }") &&
        source.includes('this.ariaDescribedByInput()');
      return source.includes('descriptionIds()') && !takesYours;
    })
    .filter((file) => !ALLOWED.includes(file));
  expect(found.sort()).toEqual([]);
});
