# Component Design Principles

This document outlines the design principles and patterns for building components in the semantic-components library. These guidelines ensure components are customizable, accessible, and follow consistent patterns.

## Core Philosophy

Components should be **verbose but easy to customize**. The library provides:

- Robust styling and behavior through CSS classes
- Accessibility features and ARIA attributes
- Content projection for maximum flexibility

Consumers provide:

- The actual content (icons, text, etc.)
- Context-specific behavior and data

## Naming Conventions

### Input Names Aren't HTML Attributes

A part is a directive on the consumer's own element, so a static input stays in the DOM as an attribute of that name. An input named like an HTML attribute is then read twice: by Angular, and by the browser or a linter for what HTML says it means.

- `align` → **`alignment`** (2026-11-13): browsers read `align="end"` on a `div` as text alignment.
- `scope` → **`mode`** (2026-11-28, `scDataTableSelectAll`: `'page' | 'all'`): `scope` is `<th>`'s (`scope="col"`), and angular-eslint's `table-scope` rule flags it anywhere else.
- `size` → **`controlSize`** (2026-12-29, Switch and Native Select): an `input`'s `size` is its width and a `select`'s the rows it shows, both numbers.
- `part` → **`rangeDay`** (2026-12-29, the Date Input in a range): `part` is global, for `::part()`.

Before naming an input, check it isn't an HTML global attribute (`hidden`, `title`, `dir`, `lang`, `id`, `style`…) or one of its host element's (`width` / `height` on an `img`, a `canvas` or a `video`; `size` and `type` on an `input`; `value` and `name` on a form element…), and name what it means instead. An attribute the host element doesn't have is free: a button's `size` and `variant`. The exceptions are deliberate and on the matching element: a form control's `value`, `disabled`, `required` — what HTML means by them. A test lists them all: `pages/input-names.spec.ts`.

### Use Semantic Names

Component names should describe **what they are**, not just what they contain.

**Good:**

```typescript
// Describes a list of pagination items
ScPaginationList;
```

**Bad:**

```typescript
// Too generic, could be any content
ScPaginationContent;
```

### `Content`: only for content rendered later

`…Content` names a part on an `ng-template` whose content is rendered later — once its menu has opened, its panel expanded:

```html
<div scMenu>
  <ng-template scMenuContent>…the items…</ng-template>
</div>
```

It doesn't name one part among others, as the part between a header and a footer: that is one section of the component, and needs a name saying which. (Being replaced by the rule in [content-body-naming.md](content-body-naming.md): a section is a Body — `ScCardBody`, 2026-11-13.)

### Attribute selectors, prefixed `sc`

A part is an attribute on the consumer's element, in camelCase with the `sc` prefix — never a custom element (`<sc-…>`), not even for an internal part. The element is named in the selector when the part needs it (`nav`, `button`, `a`).

```typescript
@Directive({
  selector: 'nav[scPagination], div[scPagination]',
  // ...
})
```

A part on a native `input` sets the input's `type` itself, as a host attribute — the selector names the element only, and the markup needs no `type` (the user, 2026-11-10). Fewer attributes to write, and the part works as a host directive on any input (the audio player's seek bar is a slider).

```typescript
@Directive({
  selector: 'input[scSlider]',
  host: { type: 'range' /* … */ },
})
// <input scSlider [(value)]="volume" aria-label="Volume" />
```

Checkbox, Switch, Radio and Slider do (2026-11-10). Parts that only add behaviour to someone else's input still name its type (`input[type="checkbox"][scDataTableSelectRow]`). One limit, Angular's: Signal Forms types a plain native radio's `[formField]` by the template's `type`, so a radio bound to a union value (`'off' | 'all' | 'one'`) without `type="radio"` doesn't compile — so the Radio Group is the control (its `[formField]`, typed by the group); a `[formField]` on each radio, the Angular way, still works with `type="radio"` written (radio-group README).

## The Consumer Writes the Content

A part is a directive on the consumer's element, so what is inside is the consumer's already: icons, text, labels. A part never hard-codes them — no template with an icon, no default text, not even an `aria-label` (translation is the consumer's).

### ❌ Don't: Hardcode Content

```typescript
@Component({
  selector: 'button[scPaginationPrevious]',
  template: `
    <svg><!-- icon --></svg>
    <span>Previous</span>
  `,
})
export class ScPaginationPrevious {}
```

### ✅ Do: A Directive on the Consumer's Element

```typescript
@Directive({
  selector: 'a[scPaginationPrevious], button[scPaginationPrevious]',
  host: { '[class]': 'class()' },
})
export class ScPaginationPrevious {}
```

**Usage:**

```html
<button scPaginationPrevious>
  <svg><!-- custom icon --></svg>
  <span>Previous</span>
</button>
```

This allows consumers to:

- Use different icons
- Change text/labels
- Add additional content
- Completely customize the UI while maintaining consistent behavior and styling

## Boolean Inputs

Use the `input<boolean, unknown>` signature with `booleanAttribute` transform for all boolean inputs.

### ❌ Don't: Simple Boolean Input

```typescript
readonly disabled = input<boolean>(false);
```

### ✅ Do: Use Transform

```typescript
import { booleanAttribute } from '@angular/core';

readonly disabled = input<boolean, unknown>(false, {
  transform: booleanAttribute,
});
```

**Benefits:**

- Works with `[disabled]="true"` (property binding)
- Works with `disabled` (attribute without value)
- Works with `disabled="false"` (string attribute)

## State Management

### Library Provides Styling

The library should handle all styling for different states through CSS classes and host bindings.

### ❌ Don't: Require Manual CSS

```html
<!-- User has to add classes manually -->
<button scPaginationPrevious class="pointer-events-none opacity-50"></button>
```

### ✅ Do: Provide Input-Driven Styling

```typescript
@Directive({
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
  },
})
export class ScPaginationPrevious {
  readonly disabled = input<boolean, unknown>(false, {
    transform: booleanAttribute,
  });

  private readonly class = computed(() => cn('base-classes', 'aria-disabled:pointer-events-none aria-disabled:opacity-50', this.classInput()));
}
```

**Usage:**

```html
<!-- Simple and semantic -->
<button scPaginationPrevious [disabled]="true">
  <!-- content -->
</button>
```

## Accessibility

### Always Include ARIA Attributes

Parts set the roles and states (ARIA attributes that follow their state); the names are the consumer's.

```typescript
@Directive({
  host: {
    role: 'navigation',
    '[attr.aria-current]': 'isActive() ? "page" : null',
    '[attr.aria-disabled]': 'disabled() || null',
  },
})
```

```html
<!-- The name: the consumer's, in their language. -->
<nav scPagination aria-label="Results">…</nav>
```

### Screen Reader Support

An icon-only button is named by an `sr-only` span inside it (not `aria-label`); a decorative part is hidden from screen readers, with nothing to read inside:

```html
<button scPaginationNext size="icon">
  <svg siChevronRightIcon></svg>
  <span class="sr-only">Next</span>
</button>

<!-- aria-hidden on the part: the pages left out are not read. -->
<span scPaginationEllipsis><svg siEllipsisIcon></svg></span>
```

## Modern Angular

No lifecycle hooks (`ngOnInit`, `ngOnChanges`, `ngAfterViewInit`, `ngAfterContentInit`, `ngOnDestroy`, and their `implements`):

| Instead of           | Use                                                                                       |
| -------------------- | ----------------------------------------------------------------------------------------- |
| `ngOnInit`           | the constructor: `inject()` and `input()` fields are ready, the host element exists       |
| `ngOnChanges`        | `computed()`, `linkedSignal()`, `effect()` on the inputs                                  |
| `ngAfterViewInit`    | `afterNextRender()` (once), `afterRenderEffect()` (each render)                           |
| `ngAfterContentInit` | signal queries (`contentChild()`, `contentChildren()`) read in `computed()` or `effect()` |
| `ngOnDestroy`        | `inject(DestroyRef).onDestroy()`                                                          |

An input's value isn't read in the constructor (it isn't bound yet): read it in a `computed()` or `effect()`. The avatar's image is a model: it checks in its constructor whether the picture already loaded (the element and its `src` exist then).

## Sides and Directions: Logical Outside, Physical Inside

A rule (the user, 2026-11-13). The consumer speaks logical first — `side="inline-start"`, `alignment="end"`, which flip right to left — and may say physical (`left`, `right`) for a side that stays put. Inside, the library works only in physical sides:

- **Convert as soon as possible**, in one place: `physicalSide(side, direction)` (`utils/overlay-positions`), in the first `computed()` that needs the side. Positions, flips, fallbacks, fits and `data-side` all use the physical result; no code past that point checks for `inline-start`.
- **The direction is a signal**: CDK's `Directionality.valueSignal()`, injected as is — the document's, or the nearest CDK `Dir` directive's. A part provides no `Directionality` of its own and never reads `direction` from the DOM (2026-11-13). An app in one direction sets `dir` on `<html>` and needs nothing else; a box in another direction is the consumer's to mark with `Dir` (`@angular/cdk/bidi`), as our RTL examples do (the Right to left docs page). Never a plain `.value` inside a `computed()`; an event handler reading the current `.value` is fine.
- **`data-side` is physical** — the side the box landed on, after a flip (`top`, `right`, `bottom`, `left`). The styles carry rules for those four only: no `data-[side=inline-…]` and no logical slide utilities (tw-animate's `start` / `end` slides build invalid CSS anyway).
- **The one exception: a part placed by CSS** — the Sidebar. Nothing to convert in script: its `data-side` is the word given, and its CSS uses logical utilities (`start-0`, `border-e`), right in both directions before any script runs, server-rendered pages included. Converting it would need the direction in the browser, and the page would jump on first paint.

Names: `side` is the edge (`top`, `bottom`, `inline-start`, `inline-end`, `left`, `right`); `alignment` is the place along it (`start`, `center`, `end`); their offsets `sideOffset` and `alignmentOffset`. `start` / `end` never name a side.

## An Overlay Takes Its Provider's Direction and Language

A dialog, alert dialog, sheet, drawer or menu is rendered at the end of the page, outside the box it was declared in — outside a right-to-left area, outside a `lang` on a part of the page. So it carries them itself: its provider reads the direction (`Directionality`) and the nearest `lang` from its own element, and the overlay writes `dir` and `lang` on itself as it opens. The provider, not the trigger: the provider is where the overlay is declared and is always there — the overlay may be opened from code, with no trigger — and a trigger sits inside its provider anyway. `lang` matters for screen readers (the voice and pronunciation), hyphenation, quotes and spell-check; `dir` for the layout.

In an app with one language, `<html lang dir>` (set by `loadLocale()`) already reaches the overlay: this only changes an island — a part of the page in another language or direction (the RTL demos: Arabic boxes on an English page). An overlay the CDK opens as a native popover next to its trigger (the Select's list) or a dialog rendered in place (the Native Dialog) sits inside the island and inherits both: nothing to carry.

## The Default Locale: `en-US`, as Angular's

Angular's `LOCALE_ID` is `en-US` until an app provides another, and the library follows it: every part reads `LOCALE_ID` (no part has a `locale` input), so with nothing provided it is `en-US` — dates, numbers, the words from `Intl`, the week.

Where a default depends on the locale and the browser can't give it, the part takes `en-US`'s: Sunday as the week's first day when `Intl` has no week info (Firefox has no `getWeekInfo`) — the Calendar and the Scheduler alike, through `ɵweekStart()` (`packages/ui/src/lib/utils/week-start`). A new default of this kind follows `en-US` too — not ISO, not another library's habit.

The week's first day, in order: the user's choice (`injectFirstDayOfWeek()`, which the app offers in its settings: always a day — theirs once picked, kept as a cookie the server reads, else the locale's), then the part's `firstDayOfWeek`, then the locale's (the app's own setting is inside it: an i18n locale's `firstDayOfWeek`, carried in the tag as `-u-fw-`), then Sunday. The user decides over the app.

The clock, in order: the user's choice (`injectHourCycle()`, 12 or 24 hours), the part's `hourCycle`, the locale's.

Digits, in order: the user's choice (`injectNumberingSystem()`), the app's (an i18n locale's `numberingSystem`, carried as `-u-nu-`), the locale's own, then `latn`. A part formats what it shows with `injectDisplayLocale()` or `injectFormatNumber()` — never `LOCALE_ID` directly — and keeps values and parsing Latin.

## Saved Choices Follow the User's Tabs

A choice kept with `ScStorage` (a cookie the server reads, copied to `localStorage`) that sets how the app looks everywhere — the mode, the theme, a preference such as the week's first day — reaches the user's other tabs at once: the browser fires the `storage` event in each of them, and `ScStorage.watch()` hands the new value on. A tab left light after the user chose dark looks broken.

The language too, though it reloads the page: the other tabs reload in it at once (`ScI18n`, started by `withI18n()`). Someone changing the language wants it everywhere; a tab left in the old one, or half in each, looks broken.

Not every choice: the sidebar's state is the tab's own layout (another tab opens with the last one kept).

## A Link Closes Its Popup at Once

A rule (the user, 2026-11-19). A popup holding links — the Header's mobile menu, the Navigation Menu's panel, the Sidebar's sheet on a phone, a Menu — closes as soon as one of its links is followed, on the click. It never waits for the Router to finish: a menu that stays open while the next page loads looks stuck, and the user can't tell why nothing moves. That's what the web does (shadcn's site, GitHub, Next.js apps).

- **Closing is the part's job; a fast next page is the app's.** The page you leave may show for a moment while the next one loads (lazy routes). The app makes that short or visible: `withPreloading(…)` on its router (the next page loaded before it is asked for), a progress bar while a navigation runs. Not the component.
- **A navigation that ends closes it too**, whatever started it — done, cancelled, failed or skipped: a popup is never left open on a page it no longer matches (the Back button, a link elsewhere, the app's own code). One helper does it for all: `onNavigationEnd(fn)` (`utils/navigation-end`; nothing without a Router), used by the Header (its mobile menu), the Navigation Menu (its panel) and the Sidebar's state (the phone sheet — which as a CDK dialog already closed on Back).
- **Tested** (2026-11-19): `apps/showcase-e2e/src/pages/site-header.spec.ts` — the Header's menu closes on the click while the page picked still loads; `navigation-end.spec.ts` — Back with each popup open closes it. Checked by hand the same day: the Sidebar's sheet and the Navigation Menu's panel close on the click too, before the next page is there.
- **How a link tells its popup**: `scNavigationMenuLink` calls its nearest `SC_NAVIGATION_MENU_LINK_HOST` (the Navigation Menu, the Header), unless `closeOnClick` is off; the Sidebar's buttons on an `a` close the sheet themselves; a Menu item closes its menu on activation.

## Bounds Come From the Form

A rule (the user, 2026-11-20). A control's bounds — the lowest and highest values it takes — are the form's: `min(…)` and `max(…)` in the `form()` schema, never inputs the consumer writes beside `[formField]` (Angular refuses them: NG8022). Without a form, `[min]` / `[max]`. One way per case, the same for every control; with a form, the bounds validate too (a value outside them is an error).

- **A number** (Slider, Number Group): `min(path.volume, 0); max(path.volume, 100);` — Signal Forms feeds the control's `min` / `max` inputs.
- **A pair** (Range Slider): `applyEach(path.price, (value) => { min(value, 0); max(value, 1000); })` — each value's bounds; the control reads its first value's `min` and its second's `max` from the `[formField]` on it (`FormField`, `self: true`).
- **Without a form** — a clip's trim, a live filter, a chart's zoom — `[min]` and `[max]`, the same for every control. Never both: Angular refuses `[min]` / `[max]` beside `[formField]` (NG8022), so it is one way per case. A Slider's or Number Group's `min` / `max` inputs are the ones the form feeds; a Range Slider's are `minInput` / `maxInput` in the class (written `[min]` / `[max]`, as `classInput` is `[class]`), since a Signal Forms control's `min` property is typed as its value — a pair there — and they ignore what the form binds into them. Without either: the defaults (a Range Slider 0 to 100).
- **Not for dates yet**: Signal Forms' `min()` / `max()` take numbers, so Calendar, Date Picker and Date Input keep `minDate` / `maxDate` — to move once Angular takes dates (docs/todo.md, "Date bounds from the form").

## A Provider and Its Parts

A component is not one directive with many inputs (`[hasCloseButton]`, `[iconPosition]`): it is a set of parts the consumer assembles in their template, each a directive on their own element (a part is a `@Directive` unless it needs a template of its own).

- **One part holds the state** — the provider or the root (`scDialogProvider`, `scPdfViewer`, `scEmojiPicker`). Its parts reach it through dependency injection: `inject(ScDialogProvider)`, or an `InjectionToken` named `SC_…` when parts must not depend on the class (`SC_PDF_VIEWER`, `SC_PDF_ANNOTATION`). A part finds it by where it sits — in a portal's template too, since the template's injector is where it was declared.
- **Names say the place**: Provider › X › Content › Header / Body / Footer (see [content-body-naming.md](content-body-naming.md)); a part is named for its role (`scDialogTrigger`, `scDialogTitle`, `scDialogClose`).
- **Leave out what you don't need, put your markup between parts**: no part requires another one to be present, except where it reads its provider.
- **One template, stamped by the part**: where the consumer would repeat markup (a cell, a toolbar on each annotation), they write one `<ng-template scX>` and the part stamps it — never the same markup copied per item.

## State in the Template

UI state is a binding, not a method call: no `dialog.open()` from a service, no `modal.show()`.

- **State is a model**: `[(open)]="isOpen"` on the provider; the consumer reads and writes a signal of their own. A trigger (`scDialogTrigger`) toggles it from the template.
- **What a part offers is read through `exportAs`**: `#viewer="scPdfViewer"`, then `viewer.currentPage()` in the template, `viewer.goBack()` from a button. Members other parts or templates read are public; the rest private.
- **Derived state is `computed()`**, effects only bridge to the outside (the DOM, a third-party engine); signals throughout, so the template updates without zone or manual detection.
- **The trade-off**: the template is longer than one `<sc-dialog [config]>` — and every element, word and icon in it is the consumer's to change. That is the library's bargain (see [the "why" article](../why-semantic-components.md)).

## Component Structure Template

A part is a `@Directive` on the consumer's element — a `@Component` only when it needs a template of its own, encapsulation or a CDK base class. It sets no text (no default label: the consumer writes it), and a `data-slot` only when another component styles by it ([data-slot-pattern.md](data-slot-pattern.md)).

```typescript
import { Directive, booleanAttribute, computed, input } from '@angular/core';
import { injectStyle } from '../../config/style';
import { cn } from '../../utils';

@Directive({
  selector: 'button[scComponentName]',
  host: {
    '[class]': 'class()',
    '[attr.aria-disabled]': 'disabled() || null',
  },
})
export class ScComponentName {
  // What changes from style to style: the style's (packages/styles/<style>/src).
  private readonly styles = injectStyle().componentName;

  // Class input for custom styling, merged last.
  readonly classInput = input<string>('', { alias: 'class' });

  // Boolean inputs with transform
  readonly disabled = input<boolean, unknown>(false, {
    transform: booleanAttribute,
  });

  // The style's classes, then what is the same in every style, then yours.
  private readonly class = computed(() => cn(this.styles.root, 'aria-disabled:opacity-50', this.classInput()));
}
```

## Styling Guidelines

### Provide Comprehensive Base Styles

Include all necessary base styles in the component:

- Layout (flex, grid, spacing)
- Typography
- Interactive states (hover, focus, disabled)
- Transitions

### Support Custom Classes

Always accept a `class` input for consumer customization:

```typescript
readonly classInput = input<string>('', { alias: 'class' });
```

This allows consumers to override or extend styles:

```html
<button scPaginationLink class="custom-spacing custom-color">1</button>
```

## Multi-Element Selectors

Support both `<a>` and `<button>` elements where appropriate:

```typescript
@Directive({
  selector: 'a[scPaginationLink], button[scPaginationLink]',
})
```

This provides flexibility for different use cases:

- Links for server-side navigation
- Buttons for client-side interactions

## Documentation Requirements

Each component should include:

1. **README.md** with:
   - Component description
   - All sub-components
   - Usage examples
   - Input/output tables
   - Accessibility notes

2. **Input tables** documenting:
   - Input name
   - Type
   - Default value
   - Description

3. **Examples** showing:
   - Basic usage
   - All variants
   - State variations (disabled, active, etc.)

## Refactoring Checklist

When refactoring components, ensure:

- [ ] Names are semantic and descriptive
- [ ] Uses `<ng-content />` for customizable content
- [ ] Boolean inputs use `input<boolean, unknown>` with `booleanAttribute`
- [ ] No lifecycle hooks: the constructor, signals, `afterNextRender()`, `DestroyRef` (see Modern Angular)
- [ ] Library handles all state styling (no manual CSS needed by consumers)
- [ ] ARIA attributes are properly set
- [ ] Supports both `<a>` and `<button>` where appropriate
- [ ] Includes `class` input for customization
- [ ] Documentation is updated
- [ ] Demo files are updated with new patterns

## Examples from Codebase

### Pagination Components

See the pagination components for reference implementations:

- `ScPagination` (`nav[scPagination]`) - the navigation, its state
- `ScPaginationList` (`ul[scPaginationList]`) - the list of buttons
- `ScPaginationPrevious`, `ScPaginationNext` - Previous and Next, their content the consumer's
- `ScPaginationLink` - a page, with its states (`aria-current`)
- `ScPaginationEllipsis` - pages left out, hidden from screen readers

All follow these principles and demonstrate:

- The consumer's content, inside directives on the consumer's elements
- Disabled state management
- ARIA attributes
- Flexible styling

## Future Considerations

This is a living document. Update it as patterns evolve and new best practices emerge.
