# Calendar

Days, months and years in the app's language — every word from `Intl`, the week as the locale has it (the day names as `weekdayFormat`: `short` by default — "Sun", "lun.", or narrow where the language's short names are whole words, as Arabic's: ح ن ث… —, `long` where the cells have room — falling back to short, measured in the browser (again when its width changes, or a name's: a font that comes late), when a name doesn't fit its column —, or `narrow`; the full name always read) — one day, several, or a range; reached by the keyboard across months; a `[formField]`. In the look of the app's preset (`calendar` key, shadcn's per style: the padding, the cells' size `--cell-size` and corners `--cell-radius`; no background in a card's content or a popover). Change the cells in your class: `class="[--cell-size:--spacing(10)]"`. It is as wide as its cells by default; give it a width (`class="w-full"`) and the cells grow to fill it, as shadcn's do. In a box narrower than its cells, they shrink to fit (still square) instead of spilling out (it is `max-w-full`; a wrapper of yours in a flex row — a `dir`/`lang` div — needs `max-w-full` too, or its least width stays the cells') — not shadcn's, whose cells keep `--cell-size` and overflow. The grid's size is on a box around its table, not on the table: WebKit ignores a table's `max-width`.

## Architecture

```
div[scCalendar] (mode, [(value)] / [formField], minDate, maxDate, unavailable,
│                    firstDayOfWeek, calendarSystem, numberOfMonths, showOutsideDays, fixedWeeks,
│                    showWeekNumbers, weekdayFormat, startView, disabled)
│  heading() · view() · focused() · previous() · next() · zoomOut() · goToToday() · clear()
├── div[scCalendarHeader]
│   ├── button[scCalendarPrevious]   — your icon and words
│   ├── (heading)                    — built in: heading(), days → months → years;
│   │                                  your button[scCalendarHeading] replaces it
│   └── button[scCalendarNext]
├── ng-template[scCalendarDay] let-day — your content under a day's number (optional)
└── div[scCalendarFooter]
    ├── button[scCalendarToday]
    └── button[scCalendarClear]
```

## Usage

```html
<div scCalendar #cal="scCalendar" aria-label="Appointment" [(value)]="date">
  <div scCalendarHeader>
    <button scCalendarPrevious><svg siChevronLeftIcon></svg><span class="sr-only">Previous month</span></button>
    <button scCalendarNext><svg siChevronRightIcon></svg><span class="sr-only">Next month</span></button>
  </div>
</div>
```

Name the previous and next buttons by `cal.view()` — month, year, or years.

The header shows the heading itself — a button that zooms out. Write your own `button[scCalendarHeading]` in the header to replace it:

```html
<button scCalendarHeading>
  {{ cal.heading() }}
  <svg siChevronDownIcon></svg>
</button>
```

## Value

| `mode`             | `value`                                                                            |
| ------------------ | ---------------------------------------------------------------------------------- |
| `single` (default) | a `Temporal.PlainDate`                                                             |
| `multiple`         | `Temporal.PlainDate[]` — each day picked or unpicked                               |
| `range`            | `{ from, to }` — a preview runs to the pointer; picked before `from`, the two swap |

Empty, it is `null` (Signal Forms' empty: `required` works). A `[formField]`: `disabled`, `invalid`, `touched` come from the form, and it is touched when focus leaves it. `focus()` (Signal Forms' `focusBoundControl()`) goes to the day with the tab stop.

## Where it opens

`startView` (`day`, `month` or `year`) is the view it opens on **while empty**: `year` for a birth date, far from today. With a value it opens on that value's days — the year is known, what you came back for is the day — and the heading still zooms out. It is read when the calendar is created (a popover's calendar: on each open), not when a value is picked.

## Days that cannot be picked

- `minDate` / `maxDate` — kept in the month and year views too; the keys stop at them.
- `unavailable: (date) => boolean` — weekends, booked days. They can be focused (and read), not picked.

## Language

- The locale is `LOCALE_ID` (the app's, or one provided for a section): the day and month names, the heading, each day's full date — all from `Intl`.
- `firstDayOfWeek` (`'mon'` … `'sun'`, `ScFirstDayOfWeek`: Unicode's names, as `Intl.Locale` takes them). The week's first day, in order: the user's choice first (`injectFirstDayOfWeek()`: always a day — theirs, kept as the cookie `sc-first-day-of-week` once they pick — the user's other tabs follow at once — else the locale's), then the part's `firstDayOfWeek`, then the locale's (`Intl`, with the app's own set on its i18n locale), then Sunday (`en-US`, where the browser has none — Firefox). The pickers' calendars alike.

- `calendarSystem` — whose months and years it shows: the locale's own when left out (`Intl`: Persian in `fa`, Buddhist in `th`, the Gregorian in most), or the one you name: `gregory`, `buddhist`, `coptic`, `ethiopic`, `hebrew`, `indian`, `islamic-civil`, `islamic-tbla`, `islamic-umalqura` (Hijri, Saudi Arabia's), `persian`, `roc` (`ScCalendarSystem`). Its months have their own lengths, a year twelve or thirteen of them, and the keys count in them. The value, `minDate`, `maxDate`, `unavailable` and a day's template stay ISO dates; week numbers are ISO's. The Chinese and Japanese calendars aren't there: `Intl` writes their years as names, not numbers.
- Write the picked day in the same calendar: `formatDate(date(), { calendar: 'islamic-umalqura', dateStyle: 'medium' })` (`injectFormatDate()`).

## Keyboard

One Tab stop: the focused day.

| Key               | Days                            | Months                 | Years            |
| ----------------- | ------------------------------- | ---------------------- | ---------------- |
| ← →               | a day (right to left: reversed) | a month                | a year           |
| ↑ ↓               | a week                          | three months           | three years      |
| Home / End        | the week's first / last day     | the row's first / last | —                |
| PageUp / PageDown | a month (Shift: a year)         | a year                 | twelve years     |
| Enter / Space     | picks                           | shows its days         | shows its months |

Focus crosses months by itself: the shown months follow it.

## Accessibility

- Each month is a `grid` named by its month; column headers say the days in full; each day says its full date ("Wednesday, October 14, 2026").
- The months and years views are grids too (named by the year, by the span), built of `div`s (`row`, `gridcell`), not a table: they have no column names to give, and a table without header cells is a layout table to WAVE.
- Today is `aria-current="date"`; picked days `aria-selected`; unpicked-able ones `aria-disabled`.
- The heading is said when it changes (a polite live region).
- It is a `group`: name it (`aria-label` or `aria-labelledby`).

## Not here

Picking a time, range length limits, sliding between months.
