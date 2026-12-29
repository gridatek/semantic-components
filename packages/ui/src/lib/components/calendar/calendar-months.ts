import {
  Component,
  ViewEncapsulation,
  computed,
  forwardRef,
  inject,
} from '@angular/core';
import { cn } from 'cn';
import { ScCalendar } from './calendar';

/**
 * The year's months, as a grid — internal: the calendar's month view.
 * ← → a month, ↑ ↓ three, PageUp and PageDown a year; Enter or Space shows
 * its days. Months outside min and max cannot be picked.
 */
@Component({
  selector: '[scCalendarMonths]',
  template: `
    <!-- A grid of divs, not a table: there are no column names to give,
      and a table without header cells is a layout table to WAVE. Its size
      on a box (as the days' table, which WebKit lets run past its frame). -->
    <div class="w-[calc(var(--cell-size)*7)] max-w-full min-w-full">
      <div
        role="grid"
        class="w-full"
        [attr.aria-label]="calendar.heading()"
        (keydown)="onKeydown($event)"
      >
        @for (row of rows(); track $index) {
          <div role="row" class="flex w-full">
            @for (month of row; track month.toString()) {
              <div
                role="gridcell"
                data-slot="calendar-cell-month"
                [attr.tabindex]="isFocused(month) ? 0 : -1"
                [attr.aria-selected]="isFocused(month)"
                [attr.aria-disabled]="isOut(month) || null"
                [attr.aria-current]="isCurrent(month) ? 'date' : null"
                [class]="cellClass(month)"
                (click)="pick(month)"
              >
                <span aria-hidden="true">{{ short(month) }}</span>
                <span class="sr-only">{{ long(month) }}</span>
              </div>
            }
            <!-- A thirteenth month (Hebrew, Coptic…) as wide as the others. -->
            @for (blank of row.length === 1 ? [1, 2] : []; track blank) {
              <div class="min-w-0 flex-1"></div>
            }
          </div>
        }
      </div>
    </div>
  `,
  host: { 'data-slot': 'calendar-months', class: 'w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class ScCalendarMonths {
  private readonly calendar = inject(forwardRef(() => ScCalendar));

  /** The day in focus, in the calendar shown. */
  private readonly focused = computed(() =>
    this.calendar.ɵinSystem(this.calendar.focused()),
  );

  private readonly rows = computed(() => {
    const { year, calendarId: calendar, monthsInYear } = this.focused();
    return Array.from({ length: Math.ceil(monthsInYear / 3) }, (_, r) =>
      Array.from({ length: Math.min(3, monthsInYear - r * 3) }, (_, c) =>
        Temporal.PlainYearMonth.from({ year, month: r * 3 + c + 1, calendar }),
      ),
    );
  });

  private isFocused(month: Temporal.PlainYearMonth): boolean {
    return month.equals(this.focused().toPlainYearMonth());
  }

  private isCurrent(month: Temporal.PlainYearMonth): boolean {
    return month.equals(this.calendar.ɵmonthOf(this.calendar.today()));
  }

  /** Wholly before min or after max. */
  private isOut(month: Temporal.PlainYearMonth): boolean {
    const min = this.calendar.minDate();
    const max = this.calendar.maxDate();
    return (
      (!!min &&
        Temporal.PlainYearMonth.compare(month, this.calendar.ɵmonthOf(min)) <
          0) ||
      (!!max &&
        Temporal.PlainYearMonth.compare(month, this.calendar.ɵmonthOf(max)) > 0)
    );
  }

  private short(month: Temporal.PlainYearMonth): string {
    return this.calendar.ɵformat(month.toPlainDate({ day: 1 }), {
      month: 'short',
    });
  }

  private long(month: Temporal.PlainYearMonth): string {
    return this.calendar.monthHeading(month);
  }

  private pick(month: Temporal.PlainYearMonth): void {
    if (this.isOut(month)) return;
    this.calendar.pickMonth(month);
    this.calendar.focusCell();
  }

  private onKeydown(event: KeyboardEvent): void {
    const rtl =
      getComputedStyle(event.currentTarget as Element).direction === 'rtl';
    const by: Record<string, Temporal.DurationLike> = {
      ArrowLeft: { months: rtl ? 1 : -1 },
      ArrowRight: { months: rtl ? -1 : 1 },
      ArrowUp: { months: -3 },
      ArrowDown: { months: 3 },
      PageUp: { years: -1 },
      PageDown: { years: 1 },
    };
    const focused = this.focused();
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.pick(focused.toPlainYearMonth());
      return;
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const column = (focused.month - 1) % 3;
      const last = Math.min(2 - column, focused.monthsInYear - focused.month);
      const months = event.key === 'Home' ? -column : last;
      this.move({ months });
      return;
    }
    const step = by[event.key];
    if (!step) return;
    event.preventDefault();
    this.move(step);
  }

  private move(by: Temporal.DurationLike): void {
    const calendar = this.calendar;
    calendar.moveTo(calendar.ɵadd(calendar.focused(), by), true);
  }

  private cellClass(month: Temporal.PlainYearMonth): string {
    const picked = this.isFocused(month);
    return cn(
      'flex h-[calc(var(--cell-size)*1.5)] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-(--cell-radius) text-sm outline-none select-none',
      'hover:bg-muted hover:text-foreground',
      'focus-visible:ring-ring/50 focus-visible:ring-3',
      this.isCurrent(month) && !picked && 'bg-muted text-foreground',
      picked &&
        'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
      this.isOut(month) &&
        'text-muted-foreground pointer-events-none opacity-50',
    );
  }
}
