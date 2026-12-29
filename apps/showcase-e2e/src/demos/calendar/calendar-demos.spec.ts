import { collectErrors, press } from '../../interaction';
import { type Page, expect, test } from '../../test';

const demo = (name: string) => `/demos/calendar/${name}-calendar-demo`;
const day = (page: Page, date: string) =>
  page.locator(`[data-slot="calendar-cell"][data-date="${date}"]`);
const focusedDate = (page: Page) =>
  page.evaluate(() => document.activeElement?.getAttribute('data-date'));
const picked = (page: Page) => page.getByTestId('picked');
const heading = (page: Page) =>
  page.locator('[data-slot="calendar"] [aria-live="polite"]');

let errors: string[];

test.beforeEach(async ({ page }) => {
  errors = collectErrors(page);
  // Thursday 22 October 2026: today.
  await page.clock.setFixedTime('2026-10-22T10:00:00');
});

test.afterEach(() => {
  expect(errors).toEqual([]);
});

test.describe('Single', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(demo('single'));
  });

  test('a named grid; full day names; today and the picked marked', async ({
    page,
  }) => {
    const grid = page.getByRole('grid', { name: 'October 2026' });
    await expect(grid).toBeVisible();
    await expect(grid.getByRole('columnheader').first()).toHaveText(/Sunday/);
    await expect(day(page, '2026-10-22')).toHaveAttribute(
      'aria-current',
      'date',
    );
    await expect(day(page, '2026-10-14')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(day(page, '2026-10-14')).toContainText(
      'Wednesday, October 14, 2026',
    );
    // One Tab stop: the focused day.
    await expect(
      page.locator('[data-slot="calendar-cell"][tabindex="0"]'),
    ).toHaveCount(1);
  });

  test('the keys: days, weeks, its ends, months, years — across months', async ({
    page,
  }) => {
    await day(page, '2026-10-14').focus();
    await press(page, 'ArrowRight');
    expect(await focusedDate(page)).toBe('2026-10-15');
    await press(page, 'ArrowDown');
    expect(await focusedDate(page)).toBe('2026-10-22');
    await press(page, 'Home');
    expect(await focusedDate(page)).toBe('2026-10-18');
    await press(page, 'End');
    expect(await focusedDate(page)).toBe('2026-10-24');
    await press(page, 'PageDown');
    expect(await focusedDate(page)).toBe('2026-11-24');
    await expect(heading(page)).toHaveText('November 2026');
    await press(page, 'Shift+PageUp');
    expect(await focusedDate(page)).toBe('2025-11-24');
    // Across a month's end.
    await press(page, 'PageUp');
    await press(page, 'End');
    await press(page, 'ArrowDown');
    await press(page, 'ArrowDown');
    expect(await focusedDate(page)).toBe('2025-11-08');
    await expect(heading(page)).toHaveText('November 2025');
    await press(page, 'Enter');
    await expect(picked(page)).toHaveText('November 8, 2025');
  });

  test('a click picks; Today and Clear', async ({ page }) => {
    await day(page, '2026-10-20').click();
    await expect(picked(page)).toHaveText('October 20, 2026');
    await page.getByRole('button', { name: 'Clear' }).click();
    await expect(picked(page)).toHaveText('No day picked.');
    await page.getByRole('button', { name: 'Next month' }).click();
    await page.getByRole('button', { name: 'Today' }).click();
    await expect(picked(page)).toHaveText('October 22, 2026');
    await expect(heading(page)).toHaveText('October 2026');
  });

  test('views: months, then years — picked back down; each a grid of divs, not a table (no column names to give: a layout table to WAVE)', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'October 2026' }).click();
    const months = page.locator('[data-slot="calendar-cell-month"]');
    await expect(months).toHaveCount(12);
    await expect(heading(page)).toHaveText('2026');
    const monthGrid = page.getByRole('grid', { name: '2026' });
    await expect(monthGrid).toHaveJSProperty('tagName', 'DIV');
    await expect(monthGrid.getByRole('row')).toHaveCount(4);
    await expect(monthGrid.getByRole('gridcell')).toHaveCount(12);
    await page.getByRole('button', { name: '2026' }).click();
    await expect(heading(page)).toHaveText('2016 – 2027');
    const yearGrid = page.getByRole('grid', { name: '2016 – 2027' });
    await expect(yearGrid).toHaveJSProperty('tagName', 'DIV');
    await expect(yearGrid.getByRole('gridcell')).toHaveCount(12);
    await page.getByRole('button', { name: 'Next years' }).click();
    await page
      .locator('[data-slot="calendar-cell-year"]', { hasText: '2030' })
      .click();
    await expect(heading(page)).toHaveText('2030');
    // By keys: a month on, then its days.
    await press(page, 'ArrowRight');
    await press(page, 'Enter');
    await expect(heading(page)).toHaveText('November 2030');
    await expect(day(page, '2030-11-14')).toBeFocused();
  });

  test('right to left: ← is the next day', async ({ page }) => {
    await page.evaluate(() =>
      document.documentElement.setAttribute('dir', 'rtl'),
    );
    await day(page, '2026-10-14').focus();
    await press(page, 'ArrowLeft');
    expect(await focusedDate(page)).toBe('2026-10-15');
  });
});

test('Range: a preview to the pointer; picked backwards, swapped', async ({
  page,
}) => {
  await page.goto(demo('range'));
  await expect(page.getByRole('grid')).toHaveCount(2);
  await expect(day(page, '2026-10-14')).toHaveAttribute('data-range', 'middle');
  await day(page, '2026-10-20').click();
  await expect(picked(page)).toHaveText('From October 20, 2026…');
  await day(page, '2026-10-24').hover();
  await expect(day(page, '2026-10-22')).toHaveAttribute(
    'data-range',
    'preview',
  );
  await day(page, '2026-10-18').click();
  await expect(picked(page)).toHaveText('October 18, 2026 – October 20, 2026');
  await expect(day(page, '2026-10-18')).toHaveAttribute('data-range', 'start');
  await expect(day(page, '2026-10-20')).toHaveAttribute('data-range', 'end');
});

test('Multiple: each day on its own', async ({ page }) => {
  await page.goto(demo('multiple'));
  await expect(picked(page)).toHaveText('2 days: 5, 7');
  await day(page, '2026-10-12').click();
  await expect(picked(page)).toHaveText('3 days: 5, 7, 12');
  await day(page, '2026-10-05').click();
  await expect(picked(page)).toHaveText('2 days: 7, 12');
});

test('Min, max and unavailable: reached, not picked — in every view', async ({
  page,
}) => {
  await page.goto(demo('constraints'));
  await expect(day(page, '2026-10-07')).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await expect(day(page, '2026-10-10')).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await expect(day(page, '2026-10-09')).not.toHaveAttribute('aria-disabled');
  // The keys stop at min.
  await page.locator('[data-slot="calendar-cell"][tabindex="0"]').focus();
  await press(page, 'PageUp');
  await press(page, 'PageUp');
  expect(await focusedDate(page)).toBe('2026-10-08');
  // A weekend: focused, not picked.
  await press(page, 'ArrowRight');
  await press(page, 'ArrowRight');
  await press(page, 'Enter');
  await expect(day(page, '2026-10-10')).not.toHaveAttribute(
    'aria-selected',
    'true',
  );
  // Months before min, years after max.
  await page.getByRole('button', { name: 'October 2026' }).click();
  await expect(
    page.locator('[data-slot="calendar-cell-month"]', { hasText: 'Sep' }),
  ).toHaveAttribute('aria-disabled', 'true');
  await expect(
    page.locator('[data-slot="calendar-cell-month"]', { hasText: 'Nov' }),
  ).not.toHaveAttribute('aria-disabled');
  await page.getByRole('button', { name: '2026' }).click();
  await expect(
    page.locator('[data-slot="calendar-cell-year"]', { hasText: '2027' }),
  ).toHaveAttribute('aria-disabled', 'true');
});

test('In a form: required, then booked', async ({ page }) => {
  await page.goto(demo('form'));
  await page.getByRole('button', { name: 'Book' }).click();
  await expect(page.getByRole('alert')).toHaveText('Pick a day.');
  // Today: the day with the tab stop.
  await expect(day(page, '2026-10-22')).toBeFocused();
  await expect(page.locator('[data-slot="calendar"]')).toHaveAttribute(
    'data-invalid',
  );
  await day(page, '2026-10-28').click();
  await page.getByRole('button', { name: 'Book' }).click();
  await expect(page.getByRole('status')).toHaveText('Booked: October 28, 2026');
});

test('Custom days: your content, said too', async ({ page }) => {
  await page.goto(demo('custom'));
  await expect(day(page, '2026-10-06')).toContainText(', 2 events');
  await expect(day(page, '2026-10-07')).not.toContainText('events');
});

test('Locale: French, Monday first, week numbers', async ({ page }) => {
  await page.goto(demo('locale'));
  const grid = page.getByRole('grid', { name: 'octobre 2026' });
  await expect(grid.getByRole('columnheader').first()).toHaveText(/lundi/);
  await expect(grid.getByRole('rowheader')).toHaveText([
    '40',
    '41',
    '42',
    '43',
    '44',
  ]);
  await expect(
    page.getByRole('button', { name: 'Mois suivant' }),
  ).toBeVisible();
});

test('Outside days: none shown; always six weeks', async ({ page }) => {
  await page.goto(demo('outside'));
  await expect(day(page, '2026-01-31')).toHaveCount(0);
  await expect(page.getByRole('grid').locator('tbody tr')).toHaveCount(6);
});

test.describe('shadcn’s examples', () => {
  test('Usage: the picked day shown and marked', async ({ page }) => {
    await page.goto('/demos/calendar/calendar-usage-demo');
    await expect(day(page, '2026-10-14')).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  test('Booked dates: 15 days from January 12 can’t be picked', async ({
    page,
  }) => {
    await page.goto(demo('booked'));
    await expect(day(page, '2026-01-12')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await expect(day(page, '2026-01-26')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await expect(day(page, '2026-01-27')).not.toHaveAttribute('aria-disabled');
  });

  test('Months and years: it opens on the months', async ({ page }) => {
    await page.goto(demo('months-years'));
    await expect(heading(page)).toHaveText('2026');
  });

  test('Custom days: a price under each day of the month', async ({ page }) => {
    await page.goto(demo('custom-days'));
    await expect(day(page, '2026-12-12')).toContainText('$120');
    await expect(day(page, '2026-12-14')).toContainText('$100');
  });

  test('Presets: a button picks a day from today, and shows its month', async ({
    page,
  }) => {
    await page.goto(demo('presets'));
    await page.getByRole('button', { name: 'In 2 weeks' }).click();
    await expect(day(page, '2026-11-05')).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  test('Time: the day, and two time fields', async ({ page }) => {
    await page.goto(demo('time'));
    await expect(page.getByLabel('Start time')).toHaveValue('10:30:00');
    await expect(page.getByLabel('End time')).toHaveValue('12:30:00');
  });

  test('Week numbers: each week’s number before it', async ({ page }) => {
    await page.goto(demo('week-numbers'));
    await expect(page.getByRole('rowheader').first()).toHaveText(/\d+/);
  });

  test('RTL: in Arabic, from the right', async ({ page }) => {
    await page.goto(demo('rtl'));
    const grid = page.getByRole('grid').first();
    await expect(grid).toHaveAccessibleName(/2026|٢٠٢٦/);
    await expect(page.locator('[scCalendar]')).toHaveCSS('direction', 'rtl');
  });
});

/** The calendar's box and its first day cell's, in the page. */
const sizes = (page: Page) =>
  page.evaluate(() => {
    const calendar = document.querySelector('[data-slot=calendar]') as Element;
    const cell = document.querySelector('[data-slot=calendar-cell]') as Element;
    const [c, d] = [
      calendar.getBoundingClientRect(),
      cell.getBoundingClientRect(),
    ];
    const box = (calendar.parentElement as Element).getBoundingClientRect();
    return {
      inside: c.left >= box.left - 0.5 && c.right <= box.right + 0.5,
      cell: [d.width, d.height],
    };
  });

test('In a box narrower than its cells: they shrink to fit, still square', async ({
  page,
}) => {
  await page.goto('/demos/calendar/calendar-usage-demo');
  await expect(page.locator('[data-slot=calendar-cell]').first()).toBeVisible();
  // 200px: less than its 7 cells of --spacing(8) and its padding.
  await page
    .locator('[data-slot=calendar]')
    .evaluate(
      (el) => ((el.parentElement as HTMLElement).style.width = '200px'),
    );
  const { inside, cell } = await sizes(page);
  expect(inside).toBe(true);
  expect(cell[0]).toBeLessThan(32);
  expect(cell[0]).toBeCloseTo(cell[1], 0);
});

test('RTL on a phone: the calendar in the width it has, its cells shrunk, still square', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto(demo('rtl'));
  await expect(page.locator('[data-slot=calendar-cell]').first()).toBeVisible();
  const { inside, cell } = await sizes(page);
  expect(inside).toBe(true);
  expect(cell[0]).toBeLessThan(48);
  expect(cell[0]).toBeCloseTo(cell[1], 0);
});

test('RTL: the day names in full (weekdayFormat="long"): its cells have room for them', async ({
  page,
}) => {
  await page.goto(demo('rtl'));
  const names = page.locator(
    '[data-slot=calendar] thead th [aria-hidden=true]',
  );
  await expect(names.first()).toBeVisible();
  // Sunday first (firstDayOfWeek="sun"): in full, not its letter.
  await expect(names.first()).toHaveText('الأحد');
  const fit = await page
    .locator('[data-slot=calendar] thead th')
    .evaluateAll((columns) =>
      columns.every(
        (th) =>
          (
            th.querySelector('[aria-hidden=true]') as Element
          ).getBoundingClientRect().width <=
          th.getBoundingClientRect().width + 0.5,
      ),
    );
  expect(fit).toBe(true);
});

test('RTL on a phone: a full day name wider than its column, the short form shown instead — every name in sight fits', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto(demo('rtl'));
  // The docs' frame on a phone: 40px a side (their margin and its padding).
  await page.addStyleTag({
    content: 'app-root { padding-inline: 40px !important; }',
  });
  await expect(page.locator('[data-slot=calendar-cell]').first()).toBeVisible();
  const shown = () =>
    page.locator('[data-slot=calendar] thead th').evaluateAll((columns) =>
      columns.map((th) => {
        const name = [...th.querySelectorAll('[aria-hidden=true]')].find(
          (span) => getComputedStyle(span).visibility !== 'hidden',
        ) as Element;
        return {
          text: name.textContent?.trim() ?? '',
          fits:
            name.getBoundingClientRect().width <=
            th.getBoundingClientRect().width + 0.5,
        };
      }),
    );
  await expect.poll(async () => (await shown())[0].text).toBe('ح');
  for (const name of await shown()) expect(name.fits).toBe(true);
});

test('RTL: the week from Sunday (firstDayOfWeek="sun")', async ({ page }) => {
  await page.goto(demo('rtl'));
  await expect(
    page.locator('[data-slot=calendar] thead th .sr-only').first(),
  ).toHaveText('الأحد');
});

test("The user's first day (injectFirstDayOfWeek(), kept as a cookie) before the part's: Monday, where the demo says Sunday", async ({
  page,
  baseURL,
}) => {
  await page.context().addCookies([
    {
      name: 'sc-first-day-of-week',
      value: 'mon',
      url: baseURL ?? 'http://localhost:4200',
    },
  ]);
  await page.goto(demo('rtl'));
  await expect(
    page.locator('[data-slot=calendar] thead th .sr-only').first(),
  ).toHaveText('الاثنين');
});

test("The user's numbering system (kept as a cookie): the days and the heading in Arabic digits, an English calendar", async ({
  page,
  baseURL,
}) => {
  await page.context().addCookies([
    {
      name: 'sc-numbering-system',
      value: 'arab',
      url: baseURL ?? 'http://localhost:4200',
    },
  ]);
  await page.goto('/demos/calendar/calendar-usage-demo');
  const cells = page.locator('[data-slot=calendar-cell]');
  await expect(cells.first()).toBeVisible();
  // Every day written in Arabic-Indic digits (٠–٩) — its full date, for
  // screen readers, too — and none in Latin ones.
  await expect
    .poll(() =>
      cells.evaluateAll((all) =>
        all.every((c) => /^[٠-٩]/.test(c.textContent?.trim() ?? '')),
      ),
    )
    .toBe(true);
  await expect(page.locator('[data-slot=calendar]').first()).not.toContainText(
    /[0-9]/,
  );
});

test("The user's numbering system: the months view's year and the years view's span in Arabic digits, in order", async ({
  page,
  baseURL,
}) => {
  await page.context().addCookies([
    {
      name: 'sc-numbering-system',
      value: 'arab',
      url: baseURL ?? 'http://localhost:4200',
    },
  ]);
  await page.clock.setFixedTime('2026-10-22T10:00:00');
  await page.goto('/demos/calendar/calendar-usage-demo');
  const heading = page.locator('[scCalendarHeading]').first();
  // The left-to-right mark after a run (kept in order) is invisible.
  await expect(heading).toHaveText(/^October ٢٠٢٦\u200E?$/);
  // Zoomed out: the months, under their year.
  await heading.click();
  await expect(heading).toHaveText(/^٢٠٢٦\u200E?$/);
  // The years: twelve, from the first to the last — in the user's digits,
  // drawn first to last (the span's dash between two Arabic numbers).
  await heading.click();
  await expect(heading).toContainText('٢٠١٦');
  await expect(heading).toContainText('٢٠٢٧');
  const [from, to] = await heading.evaluate((button) => {
    const walker = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
    const at = (part: string) => {
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const start = (node as Text).data.indexOf(part);
        if (start < 0) continue;
        const range = document.createRange();
        range.setStart(node, start);
        range.setEnd(node, start + part.length);
        walker.currentNode = button;
        return range.getBoundingClientRect().left;
      }
      return NaN;
    };
    return [at('٢٠١٦'), at('٢٠٢٧')];
  });
  expect(from).toBeLessThan(to);
});

test.describe('Other calendars', () => {
  const days = (page: Page) =>
    page.locator('[data-slot="calendar-cell"]:not([data-outside])');
  const choose = (page: Page, name: string) =>
    page.getByLabel('Calendar', { exact: true }).selectOption({ label: name });

  test('Hijri: its months, its days, its keys; the value an ISO date', async ({
    page,
  }) => {
    await page.goto(demo('systems'));
    await expect(heading(page)).toContainText('Rajab 1448');
    // Rajab 1448: 30 days from December 10, 2026.
    await expect(days(page)).toHaveCount(30);
    await expect(days(page).first()).toHaveAttribute('data-date', '2026-12-10');
    await expect(days(page).first().locator('[aria-hidden]')).toHaveText('1');
    const date = day(page, '2026-12-30');
    await expect(date).toHaveAttribute('aria-selected', 'true');
    await expect(date).toContainText('21');
    await expect(date).toContainText('Rajab 21, 1448');
    // Its keys count in its months: the 22nd, then the 22nd of the next one.
    await date.focus();
    await press(page, 'ArrowRight');
    expect(await focusedDate(page)).toBe('2026-12-31');
    await press(page, 'PageDown');
    expect(await focusedDate(page)).toBe('2027-01-30');
    await expect(days(page).first()).toHaveAttribute('data-date', '2027-01-09');
    await press(page, 'Enter');
    await expect(picked(page)).toHaveText('2027-01-30');
  });

  test('Hijri: its years, twelve at a time, and the months of one', async ({
    page,
  }) => {
    await page.goto(demo('systems'));
    const zoom = page.locator('button[scCalendarHeading]');
    await zoom.click();
    await expect(heading(page)).toHaveText('1448');
    const months = page.locator('[data-slot="calendar-cell-month"]');
    await expect(months).toHaveCount(12);
    await expect(months.first()).toContainText('Muharram 1448');
    await zoom.click();
    const years = page.locator('[data-slot="calendar-cell-year"]');
    await expect(years.first()).toHaveText('1440');
    await expect(years.last()).toHaveText('1451');
    await years.filter({ hasText: '1447' }).click();
    await expect(heading(page)).toHaveText('1447');
    // Ramadan 1447: from February 18, 2026.
    await months.nth(8).click();
    await expect(heading(page)).toContainText('Ramadan 1447');
    await expect(days(page).first()).toHaveAttribute('data-date', '2026-02-18');
  });

  test('changed while shown: the day picked stays in sight', async ({
    page,
  }) => {
    await page.goto(demo('systems'));
    for (const [name, title, number] of [
      ['Persian', 'Dey 1405', '9'],
      ['Hebrew', 'Tevet 5787', '20'],
      ['Buddhist', 'December 2569', '30'],
      ['Gregorian', 'December 2026', '30'],
    ]) {
      await choose(page, name);
      await expect(heading(page)).toContainText(title);
      await expect(day(page, '2026-12-30').locator('[aria-hidden]')).toHaveText(
        number,
      );
      await expect(day(page, '2026-12-30')).toHaveAttribute(
        'aria-selected',
        'true',
      );
    }
    await expect(picked(page)).toHaveText('2026-12-30');
  });

  test('Hebrew: a leap year has thirteen months', async ({ page }) => {
    await page.goto(demo('systems'));
    await choose(page, 'Hebrew');
    await expect(heading(page)).toContainText('Tevet 5787');
    await page.locator('button[scCalendarHeading]').click();
    const months = page.locator('[data-slot="calendar-cell-month"]');
    await expect(months).toHaveCount(13);
    // The last, alone in its row, as wide as the others.
    const widths = await months.evaluateAll((cells) =>
      cells.map((cell) => (cell as HTMLElement).offsetWidth),
    );
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
  });

  test('Persian: a locale has its own calendar, unless told', async ({
    page,
  }) => {
    await page.goto(demo('persian'));
    await expect(heading(page)).toContainText('دی');
    await expect(heading(page)).toContainText('۱۴۰۵');
    await expect(days(page)).toHaveCount(30);
    await expect(days(page).first()).toHaveAttribute('data-date', '2026-12-22');
    await expect(days(page).first().locator('[aria-hidden]')).toHaveText('۱');
    await expect(day(page, '2026-12-30').locator('[aria-hidden]')).toHaveText(
      '۹',
    );
  });
});
