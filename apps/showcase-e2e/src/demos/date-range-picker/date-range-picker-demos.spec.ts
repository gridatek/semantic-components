import { collectErrors } from '../../interaction';
import { type Locator, type Page, expect, test } from '../../test';

/**
 * The trigger's text in the page's text colour (not muted) — poll it: the
 * input look fades its colour (`transition-colors`).
 */
function inTextColour(target: Locator): Promise<boolean> {
  return target.evaluate(
    (e) => getComputedStyle(e).color === getComputedStyle(document.body).color,
  );
}

const demo = (name: string) =>
  `/demos/date-range-picker/${name}-date-range-picker-demo`;
const trigger = (page: Page) =>
  page.locator('[data-slot="date-range-picker-trigger"]');
const calendar = (page: Page) => page.locator('[data-slot="calendar"]');
const day = (page: Page, date: string) =>
  page.locator(`[data-slot="calendar-cell"][data-date="${date}"]`);
const picked = (page: Page) => page.getByTestId('picked');
/** A date input's parts as they show, joined: `10/14/2026`. */
const shown = (input: Locator) =>
  input
    .getByRole('spinbutton')
    .evaluateAll((parts) =>
      parts.map((part) => (part as HTMLInputElement).value).join('/'),
    );
/** A date typed into a date input, from its first part. */
const typeDate = async (page: Page, input: Locator, digits: string) => {
  await input.getByRole('spinbutton').first().focus();
  await page.keyboard.type(digits);
};

let errors: string[];

test.beforeEach(async ({ page }) => {
  errors = collectErrors(page);
  await page.clock.setFixedTime('2026-10-22T10:00:00');
});

test.afterEach(() => {
  expect(errors).toEqual([]);
});

test('Basic: one span; closed once whole, focus back', async ({ page }) => {
  await page.goto(demo('basic'));
  // The developer's input button: muted while empty, the span in the text
  // colour once picked.
  await expect(trigger(page)).toHaveAttribute('scInputButton');
  await expect.poll(() => inTextColour(trigger(page))).toBe(false);
  await trigger(page).click();
  await expect(page.getByRole('grid')).toHaveCount(2);
  await day(page, '2026-10-12').click();
  await expect(calendar(page)).toHaveCount(1);
  await day(page, '2026-10-18').click();
  await expect(calendar(page)).toHaveCount(0);
  await expect(trigger(page)).toBeFocused();
  await expect(picked(page)).toHaveText('Oct 12 – 18, 2026');
  await expect.poll(() => inTextColour(trigger(page))).toBe(true);
});

test('Presets: picked and closed; pressed while the value', async ({
  page,
}) => {
  await page.goto(demo('presets'));
  await trigger(page).click();
  await page.getByRole('button', { name: 'Last 7 days' }).click();
  await expect(calendar(page)).toHaveCount(0);
  await expect(picked(page)).toHaveText('Oct 16 – 22, 2026');
  await trigger(page).click();
  await expect(
    page.getByRole('button', { name: 'Last 7 days' }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Today' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
});

test('Typed: each end; an end before the start marked', async ({ page }) => {
  await page.goto(demo('typed'));
  const start = page.getByRole('group', { name: 'Check-in' });
  const end = page.getByRole('group', { name: 'Check-out' });
  await expect.poll(() => shown(start)).toBe('10/14/2026');
  await expect.poll(() => shown(end)).toBe('10/18/2026');
  await typeDate(page, end, '10102026');
  await expect(end).toHaveAttribute('data-invalid', 'true');
  await typeDate(page, end, '10202026');
  await expect(end).not.toHaveAttribute('data-invalid');
  await expect(picked(page)).toHaveText('Oct 14 – 20, 2026');
  await typeDate(page, start, '10252026');
  await expect(start).toHaveAttribute('data-invalid', 'true');
  await typeDate(page, start, '10162026');
  await expect(picked(page)).toHaveText('Oct 16 – 20, 2026');
  await page.getByRole('button', { name: 'Choose dates' }).click();
  await expect(day(page, '2026-10-16')).toBeFocused();
});

test('Apply: a draft until applied; Cancel drops it', async ({ page }) => {
  await page.goto(demo('confirm'));
  await expect(picked(page)).toHaveText('Oct 16 – 22, 2026');
  const apply = page.getByRole('button', { name: 'Apply' });
  await trigger(page).click();
  await expect(apply).toBeEnabled();
  await day(page, '2026-10-01').click();
  await expect(apply).toBeDisabled();
  await day(page, '2026-10-05').click();
  await expect(calendar(page)).toHaveCount(1);
  await expect(picked(page)).toHaveText('Oct 16 – 22, 2026');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(calendar(page)).toHaveCount(0);
  await expect(picked(page)).toHaveText('Oct 16 – 22, 2026');
  // Dropped: open again on the value.
  await trigger(page).click();
  await expect(
    page.getByRole('button', { name: 'Last 7 days' }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Last 30 days' }).click();
  await expect(calendar(page)).toHaveCount(1);
  await apply.click();
  await expect(calendar(page)).toHaveCount(0);
  await expect(trigger(page)).toBeFocused();
  await expect(picked(page)).toHaveText('Sep 23 – Oct 22, 2026');
});

test('Constraints: from today, 90 days ahead', async ({ page }) => {
  await page.goto(demo('constraints'));
  await trigger(page).click();
  await expect(day(page, '2026-10-21')).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await expect(day(page, '2026-10-22')).not.toHaveAttribute('aria-disabled');
});

test('In a form: a whole range required; booked', async ({ page }) => {
  await page.goto(demo('form'));
  await page.getByRole('button', { name: 'Book' }).click();
  await expect(page.getByRole('alert')).toHaveText(
    'Pick your arrival and departure.',
  );
  await expect(trigger(page)).toBeFocused();
  await expect(trigger(page)).toHaveAttribute('aria-invalid', 'true');
  await page.getByLabel('Stay').click();
  await day(page, '2026-10-28').click();
  await day(page, '2026-10-30').click();
  await expect(trigger(page)).not.toHaveAttribute('aria-invalid');
  await page.getByRole('button', { name: 'Book' }).click();
  await expect(page.getByRole('status')).toHaveText(
    'Booked: Oct 28 – 30, 2026.',
  );
});

test('In a field: named by its label and what it shows, described by the error; a click on the label focuses it', async ({
  page,
}) => {
  await page.goto(demo('form'));
  // Tied by you, a `for` and an `id`: as well as by the field.
  await expect(page.getByLabel('Stay')).toHaveAttribute('id', 'stay');
  // The label alone would leave the date out of its name: never read.
  await expect(trigger(page)).toHaveAccessibleName('Stay Pick dates');
  await expect(trigger(page)).toHaveAccessibleDescription('');
  await page.getByRole('button', { name: 'Book' }).click();
  await expect(trigger(page)).toHaveAttribute('aria-invalid', 'true');
  await expect(trigger(page)).toHaveAccessibleDescription(
    'Pick your arrival and departure.',
  );
  // As every field's label: focus, the calendar stays closed.
  await page.getByRole('button', { name: 'Book' }).focus();
  await page.getByText('Stay', { exact: true }).click();
  await expect(trigger(page)).toBeFocused();
  await expect(trigger(page)).toHaveAttribute('aria-expanded', 'false');
  await trigger(page).click();
  await day(page, '2026-10-28').click();
  await day(page, '2026-10-30').click();
  await expect(trigger(page)).toHaveAccessibleName('Stay Oct 28 – 30, 2026');
  await expect(trigger(page)).toHaveAccessibleDescription('');
});

test('In a field: yours win, however you bind them ([attr.aria-label], [attr.aria-describedby], [attr.id])', async ({
  page,
}) => {
  await page.goto(demo('form'));
  await expect(trigger(page)).toHaveAccessibleName(/^Stay /);
  // As `[attr.…]` writes them: on the element, before the trigger's own.
  await trigger(page).evaluate((button) => {
    button.setAttribute('id', 'yours');
    button.setAttribute('aria-label', 'Stay date');
    button.setAttribute('aria-describedby', 'your-hint');
    const hint = document.createElement('p');
    hint.id = 'your-hint';
    hint.textContent = 'Your hint.';
    document.body.append(hint);
  });
  // The field's error would describe it.
  await page.getByRole('button', { name: 'Book' }).click();
  await expect(trigger(page)).toHaveAttribute('aria-invalid', 'true');
  await expect(trigger(page)).toHaveAccessibleName('Stay date');
  await expect(trigger(page)).toHaveAccessibleDescription('Your hint.');
  await expect(trigger(page)).toHaveAttribute('id', 'yours');
});

test('Typed, its button beside it: the range is the field’s control, not the button', async ({
  page,
}) => {
  await page.goto(demo('separate-button'));
  const range = page.getByRole('group', { name: 'Stay', exact: true });
  await expect(range).toBeVisible();
  await expect(trigger(page)).toHaveAccessibleName('Choose dates');
  await expect(trigger(page)).not.toHaveAttribute('id');
  // The field's id on the range alone, not on its start too.
  expect(
    await page.locator('[data-slot="field"] [id]').evaluateAll((all) => {
      const ids = all.map((element) => element.id);
      return ids.filter((id, index) => ids.indexOf(id) !== index);
    }),
  ).toEqual([]);
  await page.getByText('Stay', { exact: true }).click();
  await expect(range.getByRole('spinbutton').first()).toBeFocused();
  await trigger(page).click();
  await expect(day(page, '2026-10-14')).toBeFocused();
});

test('Duration: days by Intl, nights written by you; following the draft', async ({
  page,
}) => {
  await page.goto(demo('duration'));
  await trigger(page).click();
  const duration = page.locator('[data-slot=date-range-picker-duration]');
  await expect(duration).toHaveText('5 days');
  await expect(page.getByText('4 nights')).toBeVisible();
  await expect(duration).toHaveAttribute('aria-live', 'polite');
  // A new start: no end yet, no length.
  await day(page, '2026-11-10').click();
  await expect(duration).toHaveText('');
  await day(page, '2026-11-12').click();
  await expect(picked(page)).toHaveText('Nov 10 – 12, 2026');
});

test('RTL: written in Arabic, right to left', async ({ page }) => {
  await page.goto(demo('rtl'));
  await expect(picked(page)).not.toHaveText('');
  await expect(page.locator('[dir=rtl]').first()).toBeVisible();
  await trigger(page).click();
  await expect(calendar(page)).toBeVisible();
});

test('Typed, in the docs on a phone (280px): the field shrinks to the width it has, both ends and its button whole inside it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto(demo('typed'));
  // The docs' frame on a phone: 40px a side (their margin and its padding).
  await page.addStyleTag({
    content: 'app-root { padding-inline: 40px !important; }',
  });
  const group = page.locator('[data-slot=input-group]');
  await expect(group).toBeVisible();
  // Not cut by the frame: into its 16px padding at most (as the phone test),
  // a few pixels there where text renders wider (Linux, Android).
  const g = await group.boundingBox();
  expect(g?.x).toBeGreaterThanOrEqual(24 - 0.5);
  expect((g?.x ?? 0) + (g?.width ?? 0)).toBeLessThanOrEqual(360 - 24 + 0.5);
  // Nothing of it cut: its ends and its button inside it.
  for (const part of [page.locator('[scDateInput]').last(), trigger(page)]) {
    const p = await part.boundingBox();
    expect((p?.x ?? 0) + (p?.width ?? 0)).toBeLessThanOrEqual(
      (g?.x ?? 0) + (g?.width ?? 0) + 0.5,
    );
  }
});

test('RTL: the day names fit their columns (Arabic’s narrow form), the full names still read', async ({
  page,
}) => {
  await page.goto(demo('rtl'));
  await trigger(page).click();
  await expect(calendar(page)).toBeVisible();
  const names = await calendar(page)
    .locator('thead th')
    .evaluateAll((columns) =>
      columns.map((th) => ({
        fits:
          (
            th.querySelector('[aria-hidden=true]') as Element
          ).getBoundingClientRect().width <=
          th.getBoundingClientRect().width + 0.5,
        read: th.querySelector('.sr-only')?.textContent?.trim() ?? '',
      })),
    );
  expect(names.length).toBeGreaterThan(0);
  for (const name of names) expect(name.fits).toBe(true);
  // The full name for screen readers: السبت, not its letter.
  expect(names[0].read.length).toBeGreaterThan(1);
});

test('RTL: the week from Sunday (firstDayOfWeek="sun")', async ({ page }) => {
  await page.goto(demo('rtl'));
  await trigger(page).click();
  await expect(
    page.locator('[data-slot=calendar] thead th .sr-only').first(),
  ).toHaveText('الأحد');
});
