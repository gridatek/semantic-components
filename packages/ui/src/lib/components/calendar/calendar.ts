import {
  Component,
  ElementRef,
  Injector,
  LOCALE_ID,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import {
  type ScFirstDayOfWeek,
  injectDisplayLocale,
  ɵchosenFirstDayOfWeek,
  ɵkeepDigitOrder,
  ɵweekStart,
} from '../../utils';
import { ScCalendarDay } from './calendar-day';
import { ScCalendarMonth } from './calendar-month';
import { ScCalendarMonths } from './calendar-months';
import {
  type ScCalendarSystem,
  ɵresolveCalendarSystem,
} from './calendar-system';
import { ScCalendarYears } from './calendar-years';

export type ScCalendarMode = 'single' | 'multiple' | 'range';
export type ScCalendarView = 'day' | 'month' | 'year';
/**
 * How the day names show over the columns, as `Intl`'s `weekday`: `short`
 * ("Sun"; narrow where a language's short names are whole words, as
 * Arabic's), `long` ("Sunday", where the cells have room), `narrow` ("S").
 */
export type ScCalendarWeekdayFormat = 'narrow' | 'short' | 'long';

/** A range: from a day to a day — the second missing while it is picked. */
export interface ScCalendarRange {
  readonly from: Temporal.PlainDate | undefined;
  readonly to: Temporal.PlainDate | undefined;
}

/** A day (single), days (multiple), or a range — by `mode`; null: none. */
export type ScCalendarValue =
  Temporal.PlainDate | readonly Temporal.PlainDate[] | ScCalendarRange | null;

/**
 * A calendar: days, months and years, in the app's language — every word
 * from `Intl` — its week as the locale has it. One Tab stop: the focused
 * day; arrows, Home and End, PageUp and PageDown (with Shift, years) move
 * it, across months. A `[formField]`.
 */
@Component({
  selector: 'div[scCalendar]',
  exportAs: 'scCalendar',
  imports: [ScCalendarMonth, ScCalendarMonths, ScCalendarYears],
  template: `
    <ng-content select="[scCalendarHeader]" />
    <!-- What the heading says, said when it changes. -->
    <div class="sr-only" aria-live="polite">{{ heading() }}</div>

    @switch (view()) {
      @case ('day') {
        <div class="flex flex-col gap-4 sm:flex-row">
          @for (month of months(); track month.toString()) {
            <div scCalendarMonth [month]="month" class="flex flex-col gap-2">
              @if (months().length > 1) {
                <div class="text-center text-sm font-medium" aria-hidden="true">
                  {{ monthHeading(month) }}
                </div>
              }
            </div>
          }
        </div>
      }
      @case ('month') {
        <div scCalendarMonths></div>
      }
      @case ('year') {
        <div scCalendarYears></div>
      }
    }

    <ng-content select="[scCalendarFooter]" />
  `,
  host: {
    'data-slot': 'calendar',
    role: 'group',
    '[attr.data-disabled]': 'disabled() || null',
    '[attr.data-invalid]': '(invalid() && touched()) || null',
    '(focusout)': 'onFocusOut($event)',
    '[class]': 'class()',
  },
  encapsulation: ViewEncapsulation.None,
})
export class ScCalendar implements FormValueControl<ScCalendarValue> {
  private readonly styles = injectStyle().calendar;
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  readonly classInput = input<string>('', { alias: 'class' });

  readonly value = model<ScCalendarValue>(null);
  readonly mode = input<ScCalendarMode>('single');
  // TODO(angular): minDate / maxDate go once Signal Forms' min() / max()
  // take Temporal dates — the bounds then from the schema with a form, and
  // [min] / [max] without one, as every control's ("Bounds Come From the
  // Form", docs/principles/component-design-principles.md; docs/todo.md, "Date bounds
  // from the form"). Angular: https://github.com/angular/angular/issues/67643
  readonly minDate = input<Temporal.PlainDate | undefined>(undefined);
  readonly maxDate = input<Temporal.PlainDate | undefined>(undefined);
  /** Days that cannot be picked: booked, weekends… */
  readonly unavailable = input<(date: Temporal.PlainDate) => boolean>(
    () => false,
  );
  /** The locale: `LOCALE_ID` — the app's, or one provided for this section. */
  private readonly locale = inject(LOCALE_ID);
  /** What it shows: the locale, in the user's numbering system. */
  private readonly displayLocale = injectDisplayLocale();
  /**
   * The week's first day, `'mon'` … `'sun'` — unless the user chose one
   * (`injectFirstDayOfWeek()`); left out, the locale's.
   */
  readonly firstDayOfWeek = input<ScFirstDayOfWeek | undefined>(undefined);
  /**
   * The calendar its months and years are of: `'islamic-umalqura'` (Hijri),
   * `'persian'`… Left out, the locale's. The value stays an ISO date.
   */
  readonly calendarSystem = input<ScCalendarSystem | undefined>(undefined);
  readonly numberOfMonths = input(1);
  readonly showOutsideDays = input(true, { transform: booleanAttribute });
  /** Always six weeks: the height holds still from month to month. */
  readonly fixedWeeks = input(false, { transform: booleanAttribute });
  readonly showWeekNumbers = input(false, { transform: booleanAttribute });
  /** The day names over the columns: short by default. */
  readonly weekdayFormat = input<ScCalendarWeekdayFormat>('short');
  /**
   * The view it opens on while empty — `year` for a birth date, far from
   * today. With a value it opens on that value's days: the year is known,
   * what you came back for is the day.
   */
  readonly startView = input<ScCalendarView>('day');
  /** Focus on its focused day as it appears — as when its popover opens. */
  readonly initialFocus = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  /** Focus left it (Signal Forms marks it touched). */
  readonly touch = output<void>();

  private readonly system = computed(() =>
    ɵresolveCalendarSystem(this.locale, this.calendarSystem()),
  );

  /** Your content for a day (`ng-template scCalendarDay`). */
  readonly dayTemplate = contentChild(ScCalendarDay);

  /**
   * The view shown: `startView` while empty, the days with a value — read
   * when it is created (a popover's calendar on each open) or `startView`
   * changes, not when a value is picked.
   */
  readonly view = linkedSignal<ScCalendarView, ScCalendarView>({
    source: this.startView,
    computation: (start) => (untracked(() => this.hasValue()) ? 'day' : start),
  });
  /** A day, days or a range picked. */
  private readonly hasValue = computed(() => {
    const value = this.value();
    if (Array.isArray(value)) return value.length > 0;
    if (value instanceof Temporal.PlainDate) return true;
    return !!(value as ScCalendarRange | null)?.from;
  });
  /** Where it opens: the (first) day picked, or today — within min and max. */
  private readonly initial = computed(() => {
    const value = this.value();
    const first =
      value instanceof Temporal.PlainDate
        ? value
        : Array.isArray(value)
          ? (value as readonly Temporal.PlainDate[])[0]
          : (value as ScCalendarRange | null)?.from;
    return this.clamp(iso(first ?? Temporal.Now.plainDateISO()));
  });
  /** The focused day — the Tab stop. */
  readonly focused = linkedSignal<Temporal.PlainDate>(() => this.initial());
  /** The first month shown: kept while the value stays in sight. */
  readonly first = linkedSignal<Temporal.PlainDate, Temporal.PlainYearMonth>({
    source: () => this.initial(),
    computation: (initial, previous) => {
      const month = this.ɵmonthOf(initial);
      // Another calendar's months: the one of the day in focus.
      if (previous && previous.value.calendarId !== month.calendarId)
        return this.ɵmonthOf(untracked(() => this.focused()));
      if (!previous) return month;
      const last = previous.value.add({ months: this.numberOfMonths() - 1 });
      const shown =
        Temporal.PlainYearMonth.compare(month, previous.value) >= 0 &&
        Temporal.PlainYearMonth.compare(month, last) <= 0;
      return shown ? previous.value : month;
    },
  });
  /** A range being picked: the day the pointer or focus is on. */
  readonly hovered = signal<Temporal.PlainDate | null>(null);

  readonly today = signal(Temporal.Now.plainDateISO());

  /** The months shown. */
  readonly months = computed(() =>
    Array.from({ length: Math.max(1, this.numberOfMonths()) }, (_, i) =>
      this.first().add({ months: i }),
    ),
  );

  /** The week's first day as Temporal counts it, 1 (Monday) – 7 (Sunday). */
  readonly weekStart = computed(() =>
    ɵweekStart(this.locale, this.chosenWeekStart() ?? this.firstDayOfWeek()),
  );
  /** The user's first day, once chosen: before the part's. */
  private readonly chosenWeekStart = ɵchosenFirstDayOfWeek();

  /**
   * What is shown: the month(s), the year, or the years — in the user's
   * digits, kept in order (a span between two Arabic-Indic years).
   */
  readonly heading = computed(() =>
    ɵkeepDigitOrder(this.displayLocale(), this.written()),
  );
  private readonly written = computed(() => {
    const locale = this.displayLocale();
    const view = this.view();
    const first = this.first();
    // A year as a year: no grouping (2026, not 2,026).
    const year = (value: number) =>
      new Intl.NumberFormat(locale, { useGrouping: false }).format(value);
    if (view === 'year') {
      const start = this.decadeStart();
      return `${year(start)} – ${year(start + 11)}`;
    }
    if (view === 'month') return year(first.year);
    const months = this.months();
    const last = months[months.length - 1];
    if (months.length === 1) return this.monthHeading(first);
    // "October – November 2026"; across a year, both years.
    const firstLabel =
      first.year === last.year
        ? this.ɵformat(first.toPlainDate({ day: 1 }), { month: 'long' })
        : this.monthHeading(first);
    return `${firstLabel} – ${this.monthHeading(last)}`;
  });

  /** The year view's first year: twelve at a time. */
  readonly decadeStart = linkedSignal(
    () => Math.floor(this.ɵinSystem(this.focused()).year / 12) * 12,
  );

  private readonly class = computed(() =>
    cn(
      // At most its box's width: in a narrower box its cells shrink (still
      // square) — without it, the month's table (its width the cells') sets
      // its least width, and it spills out.
      'group/calendar flex w-fit max-w-full flex-col gap-4',
      this.styles,
      this.disabled() && 'pointer-events-none opacity-50',
      this.classInput(),
    ),
  );

  monthHeading(month: Temporal.PlainYearMonth): string {
    return this.ɵformat(month.toPlainDate({ day: 1 }), {
      month: 'long',
      year: 'numeric',
    });
  }

  /** A day in the calendar shown: its year, month and day there. */
  ɵinSystem(date: Temporal.PlainDate): Temporal.PlainDate {
    const system = this.system();
    return date.withCalendar(system === 'gregory' ? 'iso8601' : system);
  }

  /** The month a day is in, in the calendar shown. */
  ɵmonthOf(date: Temporal.PlainDate): Temporal.PlainYearMonth {
    return this.ɵinSystem(date).toPlainYearMonth();
  }

  /** A day in words, those of the calendar shown. */
  ɵformat(
    date: Temporal.PlainDate,
    options: Intl.DateTimeFormatOptions,
  ): string {
    return date.toLocaleString(this.displayLocale(), {
      ...options,
      calendar: this.system(),
    });
  }

  // ── State of a day ───────────────────────────────────────────────────

  isUnavailable(date: Temporal.PlainDate): boolean {
    return !this.inRange(date) || this.unavailable()(date);
  }

  inRange(date: Temporal.PlainDate): boolean {
    const min = this.minDate();
    const max = this.maxDate();
    return (
      (!min || Temporal.PlainDate.compare(date, min) >= 0) &&
      (!max || Temporal.PlainDate.compare(date, max) <= 0)
    );
  }

  isSelected(date: Temporal.PlainDate): boolean {
    const value = this.value();
    if (!value) return false;
    if (value instanceof Temporal.PlainDate) return same(value, date);
    if (Array.isArray(value)) {
      return (value as readonly Temporal.PlainDate[]).some((d) =>
        same(d, date),
      );
    }
    const { from, to } = value as ScCalendarRange;
    if (!from) return false;
    if (!to) return same(from, date);
    return between(date, from, to, true);
  }

  /** Where a day stands in the range — picked, or previewed. */
  rangePart(
    date: Temporal.PlainDate,
  ): 'start' | 'middle' | 'end' | 'preview' | null {
    if (this.mode() !== 'range') return null;
    const range = this.value() as ScCalendarRange | null;
    if (!range?.from) return null;
    if (range.to) {
      if (same(date, range.from)) return 'start';
      if (same(date, range.to)) return 'end';
      return between(date, range.from, range.to, false) ? 'middle' : null;
    }
    const hovered = this.hovered();
    if (same(date, range.from)) return 'start';
    if (!hovered) return null;
    const [a, b] =
      Temporal.PlainDate.compare(hovered, range.from) < 0
        ? [hovered, range.from]
        : [range.from, hovered];
    return between(date, a, b, true) ? 'preview' : null;
  }

  // ── Doing ────────────────────────────────────────────────────────────

  constructor() {
    afterNextRender(() => {
      if (this.initialFocus()) this.focusCell();
    });
  }

  /** Picks a day, as the mode has it. */
  select(date: Temporal.PlainDate): void {
    if (this.disabled() || this.isUnavailable(date)) return;
    this.focused.set(date);
    const mode = this.mode();
    if (mode === 'single') {
      this.value.set(date);
    } else if (mode === 'multiple') {
      const days = (this.value() as readonly Temporal.PlainDate[]) ?? [];
      this.value.set(
        days.some((d) => same(d, date))
          ? days.filter((d) => !same(d, date))
          : [...days, date],
      );
    } else {
      const range = this.value() as ScCalendarRange | null;
      if (!range?.from || range.to) {
        this.value.set({ from: date, to: undefined });
      } else if (Temporal.PlainDate.compare(date, range.from) < 0) {
        this.value.set({ from: date, to: range.from });
      } else {
        this.value.set({ from: range.from, to: date });
      }
      this.hovered.set(null);
    }
  }

  clear(): void {
    this.value.set(null);
  }

  /** Today: shown, focused, picked. */
  goToToday(): void {
    const today = Temporal.Now.plainDateISO();
    this.view.set('day');
    this.moveTo(today, false);
    this.select(today);
  }

  /** The heading: days → months → years. */
  zoomOut(): void {
    this.view.update((view) => (view === 'day' ? 'month' : 'year'));
  }

  previous(): void {
    this.page(-1);
  }

  next(): void {
    this.page(1);
  }

  private page(by: number): void {
    const view = this.view();
    if (view === 'year') {
      this.decadeStart.update((start) => start + by * 12);
      return;
    }
    const step = view === 'month' ? { years: by } : { months: by };
    this.first.update((first) => first.add(step));
    this.focused.update((date) => this.clamp(this.ɵadd(date, step)));
  }

  /** A month picked in the month view: its days. */
  pickMonth(month: Temporal.PlainYearMonth): void {
    const day = this.ɵinSystem(this.focused());
    this.moveTo(iso(day.with({ year: month.year, month: month.month })));
    this.view.set('day');
  }

  /** A year picked in the year view: its months. */
  pickYear(year: number): void {
    this.moveTo(iso(this.ɵinSystem(this.focused()).with({ year })));
    this.view.set('month');
  }

  /**
   * Moves the focused day (within min and max); the shown months follow.
   * `focus`: the keyboard's — focus goes there once drawn.
   */
  moveTo(date: Temporal.PlainDate, focus = false): void {
    const target = this.clamp(date);
    this.focused.set(target);
    const month = this.ɵmonthOf(target);
    const months = this.months();
    const first = months[0];
    const last = months[months.length - 1];
    if (Temporal.PlainYearMonth.compare(month, first) < 0) {
      this.first.set(month);
    } else if (Temporal.PlainYearMonth.compare(month, last) > 0) {
      this.first.set(month.subtract({ months: months.length - 1 }));
    }
    if (this.mode() === 'range') this.hovered.set(target);
    if (focus) this.focusCell();
  }

  /** Focus on the focused cell, once drawn — in whichever view. */
  focusCell(): void {
    afterNextRender(() => this.focus(), { injector: this.injector });
  }

  /** Focuses the cell with the tab stop — Signal Forms does, to show an invalid field. */
  focus(options?: FocusOptions): void {
    this.host
      .querySelector<HTMLElement>('[data-slot^="calendar-cell"][tabindex="0"]')
      ?.focus(options);
  }

  /** The days' keys: arrows, Home, End, PageUp, PageDown; Enter or Space picks. */
  onDayKeydown(event: KeyboardEvent): void {
    const date = this.focused();
    const rtl = getComputedStyle(this.host).direction === 'rtl';
    const start = this.weekStart();
    const intoWeek = (date.dayOfWeek - start + 7) % 7;
    const page = event.shiftKey ? { years: 1 } : { months: 1 };
    const moves: Record<string, () => Temporal.PlainDate> = {
      ArrowLeft: () => date.add({ days: rtl ? 1 : -1 }),
      ArrowRight: () => date.add({ days: rtl ? -1 : 1 }),
      ArrowUp: () => date.subtract({ days: 7 }),
      ArrowDown: () => date.add({ days: 7 }),
      Home: () => date.subtract({ days: intoWeek }),
      End: () => date.add({ days: 6 - intoWeek }),
      PageUp: () => this.ɵadd(date, page, -1),
      PageDown: () => this.ɵadd(date, page),
    };
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.select(date);
      return;
    }
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    this.moveTo(move(), true);
  }

  private onFocusOut(event: FocusEvent): void {
    const to = event.relatedTarget as Node | null;
    if (!to || !this.host.contains(to)) {
      this.hovered.set(null);
      this.touch.emit();
    }
  }

  /** Months and years further (`-1`: back), of the calendar shown. */
  ɵadd(
    date: Temporal.PlainDate,
    step: Temporal.DurationLike,
    way: 1 | -1 = 1,
  ): Temporal.PlainDate {
    const from = this.ɵinSystem(date);
    return iso(way === 1 ? from.add(step) : from.subtract(step));
  }

  /** Within min and max. */
  private clamp(date: Temporal.PlainDate): Temporal.PlainDate {
    const min = this.minDate();
    const max = this.maxDate();
    if (min && Temporal.PlainDate.compare(date, min) < 0) return iso(min);
    if (max && Temporal.PlainDate.compare(date, max) > 0) return iso(max);
    return date;
  }
}

/** The day as the app has it: an ISO date, whatever calendar is shown. */
const iso = (date: Temporal.PlainDate) => date.withCalendar('iso8601');

/** The same day, in any calendar. */
const same = (a: Temporal.PlainDate, b: Temporal.PlainDate) =>
  Temporal.PlainDate.compare(a, b) === 0;

/** `date` between `a` and `b` (ends counted, or not). */
function between(
  date: Temporal.PlainDate,
  a: Temporal.PlainDate,
  b: Temporal.PlainDate,
  ends: boolean,
): boolean {
  const after = Temporal.PlainDate.compare(date, a);
  const before = Temporal.PlainDate.compare(date, b);
  return ends ? after >= 0 && before <= 0 : after > 0 && before < 0;
}
