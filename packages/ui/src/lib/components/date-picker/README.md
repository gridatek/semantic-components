# Date Picker

A day or several days, picked in a calendar in a popover — or typed, or a preset. Its value is the calendar's; your trigger writes it — with `injectFormatDate()` (the user's locale and digits, several days as a list) or your own format. A range is the [Date Range Picker](../date-range-picker/README.md)'s. A `[formField]`. It closes when a pick is done, and focus goes back to its trigger — or, `confirm`, picks are a draft until Apply.

## Architecture

```
div[scDatePicker] (mode, [(value)] / [formField],
│                  minDate, maxDate, unavailable, confirm, disabled)
│  hasValue() · draft() · canApply() · pick(value) · apply() · cancel() · canPick(date)
├── div[scDateInput]  — typed part by part
└── div[scPopoverProvider]
    ├── button[scInputButton][scDatePickerTrigger]  — your button: its look, your icon and words
    └── ng-template[scPopoverPortal]
        └── div[scPopover]
            ├── div[scDatePickerPresets]
            │   └── button[scDatePickerPreset] [value] — your words
            └── div[scCalendar] initialFocus [mode]="dp.mode()" [value]="dp.draft()" (valueChange)="dp.pick($event)"
                └── div[scCalendarFooter]          — confirm
                    ├── button[scDatePickerCancel]
                    └── button[scDatePickerApply]
```

The calendar is the [calendar](../calendar/README.md), written in full: its header, footer, months and constraints are yours. Give `minDate`, `maxDate` and `unavailable` to both: the picker uses them to check typed days.

## Usage

```html
<div scDatePicker #dp="scDatePicker" [(value)]="date">
  <div scPopoverProvider [origin]="trigger.overlayOrigin" alignment="start">
    <button scInputButton scDatePickerTrigger #trigger="scDatePickerTrigger">
      <svg siCalendarIcon></svg>
      <span>{{ formatDate(date()) || 'Pick a date' }}</span>
    </button>
    <ng-template scPopoverPortal>
      <div scPopover class="w-auto p-0" aria-label="Choose a date">
        <div scCalendar initialFocus aria-label="Choose a date" [mode]="dp.mode()" [value]="dp.draft()" (valueChange)="dp.pick($event)">
          <div scCalendarHeader>
            <button scCalendarPrevious><svg siChevronLeftIcon></svg><span class="sr-only">Previous month</span></button>
            <button scCalendarNext><svg siChevronRightIcon></svg><span class="sr-only">Next month</span></button>
          </div>
        </div>
      </div>
    </ng-template>
  </div>
</div>
```

Typed, in a field — the input and the trigger in an input group; there the trigger goes on the group's icon button (`scInputGroupButton size="icon-xs"`):

```html
<div scField>
  <label scLabel>Start date</label>
  <div scDatePicker #dp="scDatePicker" [formField]="form.start">
    <div scPopoverProvider [origin]="anchor" alignment="start">
      <div scInputGroup cdkOverlayOrigin #anchor="cdkOverlayOrigin">
        <div scDateInput></div>
        <div scInputGroupAddon side="inline-end">
          <button scInputGroupButton size="icon-xs" scDatePickerTrigger #trigger="scDatePickerTrigger">
            <svg siCalendarIcon></svg>
            <span class="sr-only">Choose a date</span>
          </button>
        </div>
      </div>
      <ng-template scPopoverPortal>…the calendar…</ng-template>
    </div>
  </div>
  <p scFieldDescription>Month, day, year.</p>
</div>
```

## Writing the value

The picker writes no text: your trigger does, from the value. `injectFormatDate()` writes it as the parts write theirs — the user's locale and digits, live; a day `dateStyle: 'medium'` unless your options say, several days as a list:

```typescript
import { injectFormatDate } from '@semantic-components/ui';

private readonly date = signal<ScCalendarValue>(null);
private readonly formatDate = injectFormatDate();
```

```html
<span>{{ formatDate(date()) || 'Pick a date' }}</span> <span>{{ formatDate(date(), { dateStyle: 'long' }) || 'Pick a date' }}</span>
```

Or your own format: any function of the value (`date()?.toLocaleString(…)`, a date library).

## Closing

The same in every picker: each pick moves on to the next part — a day: one pick (several days: it never closes by itself), and the popover closes once the value is whole, focus back on the trigger. `[closeOnPick]="false"`: the picks still move on, but it stays open until Enter (keeping what is picked), Escape or a click outside. The arrow keys only browse. With `confirm`, nothing closes by itself: Apply (or Enter) keeps what is picked; Cancel, Escape or a click outside leave the value as it was before it opened.

## API

### ScDatePicker — `div[scDatePicker]`, `#dp="scDatePicker"`

| Input                              | Type                                        | Default       |
| ---------------------------------- | ------------------------------------------- | ------------- |
| `value`                            | `ScCalendarValue` (model)                   | `null`        |
| `mode`                             | `'single' \| 'multiple'`                    | `'single'`    |
| `minDate` / `maxDate`              | `Temporal.PlainDate \| undefined`           | —             |
| `unavailable`                      | `(date: Temporal.PlainDate) => boolean`     | `() => false` |
| `closeOnPick`                      | `boolean` — a whole value closes it         | `true`        |
| `confirm`                          | `boolean` — picks are a draft until applied | `false`       |
| `disabled` / `invalid` / `touched` | `boolean`                                   | `false`       |
| `class`                            | `string`                                    | `''`          |

| Output  | When                                                                              |
| ------- | --------------------------------------------------------------------------------- |
| `touch` | The calendar closed, or the input was left (Signal Forms marks the field touched) |

| Member          | Description                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------------ |
| `hasValue()`    | A day, or days, picked (the trigger's `data-placeholder` while not)                              |
| `showInvalid()` | Invalid, once touched                                                                            |
| `draft()`       | What the calendar shows: the value — or, `confirm`, the picks not yet applied                    |
| `canApply()`    | The draft is a day, or days                                                                      |
| `pick(value)`   | The calendar's `(valueChange)` or a preset's: kept, closed for a day — `confirm`: into the draft |
| `apply()`       | The draft kept, closed                                                                           |
| `cancel()`      | Closed, the draft dropped                                                                        |
| `canPick(date)` | Within `minDate` / `maxDate`, not `unavailable`                                                  |
| `focus()`       | Focus on the trigger, or the typed date's first part (Signal Forms' `focusBoundControl()`)       |

### ScDatePickerTrigger — `button[scDatePickerTrigger]`

Behaviour only, on your button — which brings the look: `scInputButton` (a field's look, muted while `data-placeholder`), or `scInputGroupButton` in an input group. Opens and closes the popover. `aria-haspopup="dialog"`, `aria-expanded`, `aria-invalid`; `data-placeholder` while there is no value. In a `scField` (not beside a typed input), it is the field's control: see Accessibility.

### Typed — `div[scDateInput]`

A [date input](../date-input/README.md) in the picker is the picker's value; put `[formField]` on the picker. Typed part by part — day, month, year, in the locale's order — or pasted whole.

Single mode. A day it can't pick — outside the limits, unavailable — is written and marked `aria-invalid`. Takes its id and description from `scField`. A range is typed in a [Date Range Input](../date-range-input/README.md), in a [Date Range Picker](../date-range-picker/README.md).

shadcn's "Picker with Input" types into a plain text field; ours types part by part, as ui-sdk's Date Input does: one input for dates, with the number pad on phones.

### ScDatePickerPresets — `div[scDatePickerPresets]`

A column of presets beside the calendar (`role="group"`: name it). Put the popover in a row: `class="w-auto flex-row gap-0 p-0"`.

### ScDatePickerPreset — `button[scDatePickerPreset]`

`[value]`: a ready value, picked as the calendar's would be (with `confirm`, into the draft). `aria-pressed` while it is the value. A ghost button (`variant`, `size`).

The common ranges (`scDateRangePresets()`) are the [Date Range Picker](../date-range-picker/README.md)'s.

### ScDatePickerApply / ScDatePickerCancel — `button[scDatePickerApply]`, `button[scDatePickerCancel]`

With `confirm`, in the calendar's footer. Apply keeps the draft and closes — disabled until `canApply()`. Cancel closes and drops it, as Escape or a click outside does. Buttons (`variant`, `size`): default and outline.

## Accessibility

- The trigger says it opens a dialog and whether it is open; the popover and the calendar are named by you.
- In a `scField`, the trigger takes the field's id, and is named by its label (`scLabel`, with a `for` of yours or none) and its own text ("Arrival Oct 28, 2026"), described by its description and errors; a click on the label focuses it. Your `id`, `aria-label`, `aria-labelledby` or `aria-describedby` win, however you bind them. Beside a typed input, in an input group or not, the input is the field's control.
- `initialFocus` on the calendar puts focus on the selected day (or today) when it opens.
- Closing with a pick or Escape puts focus back on the trigger; a click outside leaves focus where it landed (on the trigger, if it landed on nothing focusable).
- An icon-only trigger needs an `sr-only` name.
