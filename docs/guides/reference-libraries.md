# Reference libraries

For a component shadcn/ui doesn't have — or whose behaviour shadcn leaves to
another library, as its charts do to Recharts — the libraries we follow: what
they do, what we took, and what is still open. We follow their behaviour and
layout — never their CSS; the look stays ours (shadcn's tokens).

Check them before deciding how a component behaves — don't guess. Changes are
made in place, on the component as it is.

## How we research

**A component shadcn has**: no web search, no downloads. Follow **Base UI** —
shadcn's nova is built on it: its parts, behaviour and keyboard from Base UI (its
docs in `shadcn-reference/presets/nova/node_modules/@base-ui/react/docs`), its
look from shadcn's generated reference app
([shadcn-style-reference.md](shadcn-style-reference.md)).

**A component shadcn doesn't have**:

1. **Who is used the most.** Weekly npm downloads of the main packages (React,
   Angular, Vue, framework-agnostic), with a small script:

   ```js
   const names = ['react-easy-crop', 'react-image-crop', 'cropperjs', 'ngx-image-cropper'];
   for (const name of names) {
     const res = await fetch(`https://api.npmjs.org/downloads/point/last-week/${name}`);
     console.log((await res.json()).downloads, name);
   }
   ```

2. **What the best ones do.** Their features, interaction model, API shape and
   accessibility (keyboard, screen readers) — usually the weakest point, and
   where we can do better.
3. **Write down what we take from each** — features and layout, never their CSS
   — in a section of this file, with what is still open.

## Charts

shadcn's charts are [Recharts](https://recharts.org) with shadcn's config,
tooltip and legend around it. Ours (`ui/charts`) take Recharts' API — composable
parts, their option names, their chart types — and shadcn's look, but the
drawing is our own: d3 for the maths (scales, shapes, stacks, the treemap and
sankey layouts), Angular templates and signals for the SVG. Recharts' code isn't
used; it's React. The tooltip's and legend's contents are Recharts' `content`
as parts: you write them from their `label()` and `payload()` (Recharts' names),
where shadcn's `ChartTooltipContent` takes props.

| Library                                          | What to read                                                                                                                                                                                                                               |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Recharts](https://recharts.org)                 | The [API docs](https://recharts.org/en-US/api), part by part; the [source](https://github.com/recharts/recharts/tree/main/src) (`cartesian/`, `polar/`, `chart/`, `component/`); its [issues](https://github.com/recharts/recharts/issues) |
| [shadcn/ui charts](https://ui.shadcn.com/charts) | The examples (our checklist), the [chart docs](https://ui.shadcn.com/docs/charts/chart): config, tooltip, legend; the styles in `registry/styles/style-nova.css`                                                                           |

**Check Recharts first when:**

- **Fixing a chart bug.** Recharts has met most of them — edge cases in stacks,
  negative values, empty data, a single row, labels that collide, a pointer
  between two points. Read how its part handles it (source, issues) before
  writing our own fix.
- **Writing or changing a part's README.** Its API docs say what each option
  does and its default; ours should cover the same ground, in our words.
- **Adding an option or a type.** Use its name and its default unless we have
  a reason not to (see below), so its examples port.

**Taken:**

- **The parts**: a plot holding a grid, axes, a cursor, series and labels
  (`LabelList`), with a tooltip and a legend.
- **The names**: `layout` (`vertical`), `stackOffset` (`expand`), `stack`
  (Recharts' `stackId`), `startAngle` / `endAngle`, `innerRadius`,
  `outerRadius`, `padAngle`, `cornerRadius`, label positions.
- **The types**: shadcn's six (area, bar, line, pie, radial, radar), then
  Recharts' scatter, funnel, treemap, sunburst and sankey.

**Ours, on purpose:**

- **Directives on the consumer's elements** (`<g scChartBar>`,
  `<svg scChartPlot>`), not components that render their own tags.
- **The axes are named by what they show**: `scChartCategoryAxis` and
  `scChartValueAxis`, not `XAxis` and `YAxis` — laid out `vertical`, the
  categories run down the side.
- **The keyboard and screen readers by default**: the plot is one tab stop,
  ←/→, Home and End move through the rows, the tooltip is a live region
  (Recharts: an opt-in `accessibilityLayer`).
- **A scatter's axes span its values**, not from 0 (Recharts' number axis
  default).
- **Less API**: no callback per event where state or Signal Forms cover it.

**Open — to follow it later:**

- **Animations.** Recharts animates its series as they appear and when the
  data changes (`isAnimationActive`, `animationBegin`, `animationDuration`,
  `animationEasing`); ours don't animate yet. Read how each series animates
  (bars grow from their base, lines draw along, slices sweep) and its
  defaults; honour `prefers-reduced-motion`.
- **What it has that we don't**: its other options per part (`Brush`,
  `ReferenceLine`, `ReferenceArea`, `ErrorBar`, axis `domain`, …), checked
  against shadcn's examples first.

## Collapsible: rewritten

Rewritten 2026-11-11: built beside the old one as Collapsible Next, switched in. Base UI's Collapsible (root, trigger, panel); shadcn adds no classes, so no style key.

- **No Angular Aria**: it has no disclosure pattern. The old one was Aria's Accordion, its trigger wired by `[panel]="x.panel"`, its content in `ng-template scCollapsibleContent` inside `scCollapsibleBody` (padding and animate classes of its own).
- **The state on the root**: `[(open)]` (Base UI's `open` / `onOpenChange`), not the trigger's `[(expanded)]`; `disabled` there too. The trigger finds its panel itself (`aria-controls`).
- **The content written in the panel**, always in the page; closed, the `hidden` attribute (Tailwind's base keeps it `display: none` over the panel's own display class), opening and closing with shadcn's animation (tw-animate's `animate-collapsible-down` / `-up`, to and from `height: auto` with `interpolate-size`), the `hidden` attribute set once the closing ends (not on the first render). Base UI's `hiddenUntilFound` as `hidden="until-found"`: find-in-page searches it and its `beforematch` opens it. Left out: `keepMounted` (always kept).
- **Users migrated**: Trace (`[open]` on the `scCollapsible`; its content's own margins, as shadcn's, no body padding), Sidebar sub-menus, Bubble's Show more (`#details="scCollapsible"`, `details.open()`), the blocks' chat.
- **Examples**: shadcn's Demo (the Usage), Basic, Settings, File Tree, RTL; Base UI's Hidden until found; ours: Disabled, Open by default.

## Link

A link styled as a button (`a[scLink]`). shadcn has no Link component — its Button page styles an `<a>` with `buttonVariants` — so it is checked against these (2026-10-30):

| Library                                                                                                | What to read                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Base UI Button](https://base-ui.com/react/components/button)                                          | No link component: a Button must not render a link; a link that looks like a button is an `<a>` styled with CSS                                                                                 |
| [Angular Material](https://github.com/angular/components/blob/main/src/material/button/button-base.ts) | `a[mat-button]`: no `href` input, no default, no check or warning for a missing one; disabled: `aria-disabled`, `tabindex="-1"`, clicks stopped (`preventDefault` + `stopImmediatePropagation`) |
| [React Aria Link](https://react-aria.adobe.com/Link)                                                   | `isDisabled` blocks navigation and keeps the link announced; a link without `href` becomes `role="link"`                                                                                        |

**Taken:**

- **The address is the consumer's** (`href` or `routerLink`), as Angular Material: no `href` input, no default `'#'`, nothing written by the link; without one, the `<a>` is not a link — documented, not warned about (the user's choice).
- **Disabled** as Angular Material, plus middle-click, and in the capture phase so a `routerLink` never hears the click; the `href` kept, as React Aria.

## Input

A native text field (`input[scInput]`). A shadcn component: Base UI and shadcn's reference app (2026-10-30).

| Library                                                     | What to read                                                                                                                                           |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Base UI Input (`@base-ui/react/docs`)                       | A native input that works with Field; must have an accessible name (a label or Field); state attributes (`data-invalid`, `data-dirty`, `data-filled`…) |
| shadcn Input (`shadcn-reference/presets/*/input.tsx`, docs) | Eight looks; examples: Field, Field Group, Disabled, Invalid, File, Inline, Grid, Required, Badge, Input Group, Button Group, Form, RTL                |

**Taken:**

- **The name rule**, as Base UI: a label or `aria-label`, and a dev warning without one (`ɵwarnIfUnnamed`).
- **Each style's look**, from its own `input.tsx`; the parts that look like an input share it.
- **Not Base UI's state attributes**: Signal Forms holds that state (`touched`, `dirty`, `invalid`), and `aria-invalid` / `disabled` are what the styles read.

## Input Group

An input or a textarea with addons in one box (`div[scInputGroup]`). A shadcn component: Base UI has none; shadcn's reference app (2026-10-30).

| Library                                                                 | What to read                                                                                                                                                                                                                              |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Input Group (`shadcn-reference/presets/*/input-group.tsx`, docs) | Six parts (group, addon, button, text, input, textarea); a click on an addon focuses the input; addons after the input for focus order, `align` to place them; a custom control joins with `data-slot="input-group-control"`; eight looks |

**Taken:**

- **The parts and behaviour**, with a button part of our own selector (`button[scInputGroupButton]`) on the style's button.
- **Not the input and textarea parts**: the group shapes `scInput` / `scTextarea` itself, so there is one input, not two.
- **Not shadcn's `align` on the addon** (the user, 2026-11-13): it picks an edge of the control, so it is `side` — `inline-start`, `inline-end`, `top`, `bottom` (shadcn's `block-start` / `block-end`), the words of every `side` here; `alignment` stays for a place along an edge.

## Select

A choice among a short list (`div[scSelect]`). A shadcn component: Base UI's Select (local docs) and shadcn's reference app (2026-10-30).

| Library                                                                          | What to read                                                                                                                                                                                                                                                                                                |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base UI Select (`@base-ui/react/docs/react/components/select.md`)                | Parts (Label, Trigger, Value, Icon, Popup, List, Item, ItemText, ItemIndicator, Group, GroupLabel, Separator, ScrollUp/DownArrow); `alignItemWithTrigger` (over the trigger; off by touch, without room); placeholder on the Value; `items` for labels; a name is required; prefer Combobox for large lists |
| shadcn Select on Radix (`shadcn-reference/presets-radix/*/select.tsx`), its docs | Eight looks (Radix's, the user's choice: not the Base UI ones); Radix's `position` (`item-aligned`, `popper`); examples: Align Item With Trigger, Groups, Scrollable, Disabled, Invalid, RTL                                                                                                                |

**Taken:**

- **The parts, the label and the scroll buttons**, as Base UI's; **the list below the trigger, as wide as it** (Radix's `popper`: the user wants the trigger in sight).
- **Not**: the list over the trigger (Base UI's `alignItemWithTrigger`, Radix's `item-aligned` — removed, 2026-11-03: "no more maintenance"), several values (our Multiselect), object values (a string, as Signal Forms binds it), Backdrop and Arrow (shadcn uses neither).

## Pagination

Pages of results (`nav[scPagination]`). A shadcn component, but Base UI and Radix have none, so compared on the web too, at the user's request (2026-11-03).

| Library                                                            | What to read                                                                                                                                                                                            |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Pagination (`shadcn-reference/presets/*/pagination.tsx`)    | Parts (Content, Item, Link, Previous, Next, Ellipsis): plain `a`s with your `href`, `aria-current="page"`, ellipsis `aria-hidden`; text hidden on phones; eight looks                                   |
| [Ark UI Pagination](https://ark-ui.com/docs/components/pagination) | `count`, `pageSize`, `page` (controlled or not), `siblingCount`, `boundaryCount`, `type: 'link'` with `getPageUrl`; context `previousPage`, `nextPage` (null at the ends), `pageRange`, `slice(data)`   |
| [Mantine Pagination](https://mantine.dev/core/pagination/)         | `siblings`, `boundaries`, `withEdges` (first, last); `getItemProps` / `getControlProps` for links; a responsive "Page X of Y" label                                                                     |
| [MUI Pagination](https://mui.com/material-ui/react-pagination/)    | `siblingCount`, `boundaryCount` (1 and 1: `1 … 5 6 7 … 11`, as many items wherever the page is); first/last buttons; router links through `renderItem`; `TablePagination` for rows per page and a range |

**Taken:**

- **shadcn's parts and look**; First, Last and a Status as Ark's and Mantine's.
- **`siblings`, `boundaries`** (all three; Mantine's names, Ark's and MUI's `siblingCount`, `boundaryCount` — renamed by the user, 2026-11-04), with MUI's algorithm: the count of items stays the same as the page moves.
- **`previousPage()`, `nextPage()`, `range()`** (Ark's context and `pageRange`): links' hrefs, "Showing 11–20 of 100".
- **Two-way `[(currentPage)]`, `[(pageSize)]`** (Ark's controlled `page`), as `model()`; `change` stays, the one event for loading a page.
- **Kept in range**: at least one page, the current page never past the last one (MUI and Ark).
- **Links follow their `href`** (shadcn, Ark's link type, Mantine, MUI — and Bootstrap's `?page=` links); a button is `type="button"` unless given a type.
- **Not**: `slice(data)` (`range()` covers it), Mantine's `startValue`, `withPages`, responsive layout; default labels (MUI's "pagination navigation": the text is the consumer's); a page-size part (a Select).

## Table

The native table elements, styled (`table[scTable]`). A shadcn component; Base UI has no table, so shadcn's reference app only (2026-11-04).

| Library                                               | What to read                                                                                                                                                        |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Table (`shadcn-reference/presets/*/table.tsx`) | Parts on the native elements; the table wraps itself in a scrolling container; rows highlighted on hover, `has-aria-expanded`, `data-state="selected"`; eight looks |

**Taken:**

- **The parts and each style's look** (the table's text size, header cell, cell, caption — the rest is the same in every style); the row's `has-aria-expanded` highlight.
- **A frame on the container**: `scFrame` (the user, 2026-11-04; first a `bordered` input) — shadcn's Table has none, its examples hard-code `rounded-md border`, which suits no style but vega and mira. The style's `frame`: the style's card radius, ring and shadow.
- **The container as a part of its own** (`scTableContainer`): a directive on `table` can't wrap it. Named and focusable when it scrolls (axe's `scrollable-region-focusable`).
- **Not**: the Actions example (a row's menu) and anything a Data Table does — sorting, selection, pages are on its page (the user, 2026-11-04).

## Card

A box of related content (`div[scCard]`). A shadcn component; Base UI has no card, so shadcn's reference app and its docs' examples (2026-11-04).

| Library                                                                                         | What to read                                                                                                                   |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| shadcn Card (`shadcn-reference/presets/*/card.tsx`)                                             | Parts (Header, Title, Description, Action, Content, Footer); `size`; `--card-spacing`; eight looks (every part but the action) |
| shadcn's examples (`apps/v4/examples/base/card-*.tsx`, `content/docs/components/base/card.mdx`) | Demo (login), Small, Spacing, Edge to Edge, Image, RTL                                                                         |

**Taken:**

- **The parts, `size` and `--card-spacing`**, each style's look; the examples, our way (Signal Forms, a local image, the Toggle Group).
- **`ScCardBody`**, not shadcn's `CardContent` (the user, 2026-11-13: a section between a header and a footer is a Body — docs/principles/content-body-naming.md).
- **Not**: the old Form, Notification and Stats demos (the user: replaced by better ones; stats are the Stat Card's).

## Badge

A short label (`span[scBadge]`). A shadcn component; Base UI has no badge, so shadcn's reference app and its docs' examples (2026-11-04).

| Library                                                                                           | What to read                                                                                   |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| shadcn Badge (`shadcn-reference/presets/*/badge.tsx`)                                             | Six variants in a cva; `data-icon` padding; `render` for a link; eight looks (sera: bare text) |
| shadcn's examples (`apps/v4/examples/base/badge-*.tsx`, `content/docs/components/base/badge.mdx`) | Variants, With Icon, With Spinner, Link, Custom Colors, RTL                                    |

**Taken:**

- **Each style's cva** (`injectStyle().badge({ variant })`, as the button's); `badgeVariants` left the public API.
- **The examples**, our way: our Spinner (named, a status), the link on `a[scBadge]` with a `routerLink`.
- **The Tags Input's tags follow the style; the Notification Center's count doesn't** (the user, 2026-11-04): a counter keeps a filled pill — sera's badges are bare text.

## Alert

A callout (`div[scAlert]`). A shadcn component; Base UI and Radix have none, so shadcn's reference app and its docs' examples (2026-11-04).

| Library                                                                                           | What to read                                                                                  |
| ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| shadcn Alert (`shadcn-reference/presets/*/alert.tsx`)                                             | Parts (Title, Description, Action); two variants in a cva; `role="alert"` always; eight looks |
| shadcn's examples (`apps/v4/examples/base/alert-*.tsx`, `content/docs/components/base/alert.mdx`) | Basic, Destructive, Action, Custom Colors, RTL                                                |

**Taken:**

- **The parts, the variants and each style's look.**
- **`success` and `warning` variants, not shadcn's** (the user, 2026-11-11, with the Toast's colours): each style's `destructive` with the theme's `--sc-success` / `--sc-warning`; the description in the full colour (they sit at 4.5:1: no `/90`). No `info`: the default with an info icon is one. The Success and warning example.
- **Not `role="alert"` on every alert** (the user, 2026-11-04): no role by default; the consumer adds `role="status"` or `role="alert"` on a region that is there from the start, when the alert appears after an action. The page's Announcing section and the Announced example say how.

## Alert Dialog

A modal dialog asking for an answer (`div[scAlertDialog]`). A shadcn component: Base UI's Alert Dialog (local docs) and shadcn's reference app and docs' examples (2026-11-04).

| Library                                                                                                                    | What to read                                                                                                                                                                                 |
| -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base UI Alert Dialog (`@base-ui/react/docs/react/components/alert-dialog.md`)                                              | Parts (Trigger, Portal, Backdrop, Viewport, Popup, Title, Description, Close); close reasons: `escape-key`, not an outside press; initial and final focus; handles, payloads, nested dialogs |
| shadcn Alert Dialog (`shadcn-reference/presets/*/alert-dialog.tsx`), examples (`apps/v4/examples/base/alert-dialog-*.tsx`) | Header, Footer, Media, Cancel, Action; `size`; eight looks; Basic, Small, Media, Small with Media, Destructive, RTL                                                                          |

**Taken:**

- **Escape closes it** (Base UI, and the WAI-ARIA pattern) — ours ignored it until 2026-11-04; a click outside still doesn't.
- **shadcn's parts, `size` and each style's look**, without its placement and animation classes (the CDK overlay, Angular's `animate.enter`/`leave`).
- **shadcn's width** (2026-11-11, the user, after the Dialog's): `w-screen`, capped by the style's `max-w` for the size — the CDK's pane is as wide as its content, so a short alert stayed narrow.
- **Not**: Base UI's handles and payloads (detached triggers), nested dialogs, `initialFocus`/`finalFocus` (the focus trap takes the first button and gives focus back).

## Avatar

A person's picture (`span[scAvatar]`). A shadcn component: Base UI's Avatar (local docs) and shadcn's reference app and docs' examples (2026-11-04).

| Library                                                                                                  | What to read                                                                                                                                                                                                                             |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base UI Avatar (`@base-ui/react/docs/react/components/avatar.md`)                                        | Root, Image, Fallback; `keepMounted`: the image rendered at once, stacked over the fallback, hidden by `visibility` while `data-loading`/`data-error` — lazy loading and image optimizers work; server rendering; the fallback's `delay` |
| shadcn Avatar (`shadcn-reference/presets/*/avatar.tsx`), examples (`apps/v4/examples/base/avatar-*.tsx`) | Badge, Group, GroupCount; sizes; the outline (`after:`); the same look in every style but the group count's text; Basic, Badge, Badge with Icon, Group, Group Count, Group with Icon, Sizes, Dropdown, RTL                               |

**Taken:**

- **Base UI's loading, as its `keepMounted`** (the user, 2026-11-04): ours hid the image with `display: none` until loaded — a lazy image never loaded — and missed an image loaded before hydration. Now stacked, `visibility`, `data-loading`/`data-error`, `img.complete` checked on start; the state in attributes (hydration).
- **shadcn's parts, outline and examples**; only the group count from the style.
- **Not**: the fallback's `delay`.

## Aspect Ratio

A box kept to a ratio (`[scAspectRatio]`). A shadcn component; Base UI has none, so shadcn's reference app and its docs' examples (2026-11-04).

| Library                                                                                                                    | What to read                                                                                                              |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| shadcn Aspect Ratio (`shadcn-reference/presets/*/aspect-ratio.tsx`), examples (`apps/v4/examples/base/aspect-ratio-*.tsx`) | `--ratio` read by `aspect-(--ratio)`, no width of its own, the same in every style; Usage (16 / 9), Square, Portrait, RTL |

**Taken:**

- **The ratio as a CSS variable** (ours was an inline `aspect-ratio`, which no class could change) and **no width of its own** (ours was `w-full`).
- **Not**: a required `ratio` — ours defaults to 1 (the user, 2026-11-04).
- **Ours beside shadcn's examples**: Video, and Responsive (another ratio on a phone, by a class).
- **`scFrame`, not shadcn's examples' `rounded-lg`** (which fits few styles; the user, 2026-11-04): the style's card frame; the aspect ratio always clips (`overflow-hidden`), so the photo takes the frame's corners. Tried and set aside: `scCard` on the same element — it works for a photo (`fill`), but its padding pushes in-flow content (a video), and it borrows a card's meaning.

## Breadcrumb

Where the page is (`nav[scBreadcrumb]`). A shadcn component; Base UI has none, so shadcn's reference app and its docs' examples (2026-11-04).

| Library                                                                                                              | What to read                                                                                                                                                                                                                                |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Breadcrumb (`shadcn-reference/presets/*/breadcrumb.tsx`), examples (`apps/v4/examples/base/breadcrumb-*.tsx`) | Parts; the page as `role="link"` `aria-disabled` `aria-current`; separator and ellipsis hidden; the default chevron turned in RTL; the list, item and ellipsis per style; Basic, Custom separator, Dropdown, Collapsed, Link component, RTL |

**Taken:**

- **The parts and each style's look** — ours mixed vega's list with nova's item.
- **The separator's icon turned right to left**, whatever the icon (ours has no default; a slash or a dot looks the same turned).
- **Not**: shadcn's default `aria-label="breadcrumb"`, chevron and ellipsis icon, nor its `sr-only` "More" inside the hidden ellipsis — the consumer writes the name and the icons.

## Menu

A menu of actions from a button (`div[scMenuProvider]`; rewritten 2026-11-05, switched in the same day): shadcn's Dropdown Menu. A shadcn component, so no web research: Base UI's docs and shadcn's reference app (2026-11-05).

| Library                                                               | What to read                                                                                                                                                                          |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Dropdown Menu (`shadcn-reference/presets/*/dropdown-menu.tsx`) | Parts (group, label, item, checkbox and radio items, separator, shortcut, submenu); `variant="destructive"`, `inset`; the check at the item's end; eight looks                        |
| Base UI Menu (`@base-ui/react/docs`)                                  | `data-highlighted`, and none after a pointer open; checkbox and radio items stay open on a click; the submenu at the reading end, flipped in RTL; Escape back to the trigger, Tab out |
| `@angular/aria` Menu                                                  | The roles, roving focus, type-ahead and submenu keys we build on; disabled items stay reachable (`softDisabled`)                                                                      |

**Taken:**

- **The parts and each style's look**, from each style's `dropdown-menu.tsx`, as the `menu` style key.
- **Base UI's highlight**: `data-highlighted` on the active item, none after a click open until the pointer moves or a key is pressed; the first ArrowDown then shows the first item.
- **Checkbox and radio items that stay open**, `[(checked)]` and the group's `[(value)]`.
- **The menu takes its provider's direction and language** — no `dir` on the menu.
- **A key that opens a submenu focuses its first item** — Aria tries, but our submenu exists only once its overlay renders, so the item does it then.
- **Not**: shadcn's default check and chevron icons — the consumer writes them.

## Menubar

A row of menus (`[scMenubar]`): shadcn's Menubar. A shadcn component, so no web research: shadcn's reference app and its docs' examples (2026-11-05).

| Library                                                                                                     | What to read                                                                                                                                                         |
| ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Menubar (`shadcn-reference/presets/*/menubar.tsx`), examples (`apps/v4/examples/base/menubar-*.tsx`) | The bar and its triggers; menus 8px below, 4px toward the start; its items over the dropdown's, checks at the start; Demo, Checkbox, Radio, Submenu, With Icons, RTL |
| `@angular/aria` MenuBar                                                                                     | The bar's roles and keys we build on; its direction read from the document                                                                                           |

**Taken:**

- **The look of each style**, as the `menubar` key: the bar, its triggers, and the Menu's parts in a bar (where shadcn's menubar part wraps a dropdown part, its classes merged over it).
- **The same parts as the Menu** — not shadcn's MenubarItem, MenubarCheckboxItem…: a Menu part reads the menu bar's look when it is in one.
- **The placement**, mirrored right to left; **the bar's arrows follow its area's direction**, not only the document's.
- **Not**: shadcn's trigger with no focus style — ours has a focus ring.

## Context Menu

A menu at the pointer (`div[scContextMenu]`): shadcn's Context Menu. A shadcn component, so no web research: shadcn's reference app and its docs' examples, Base UI's docs (2026-11-05).

| Library                                                                                                                    | What to read                                                                                                                                                                                                      |
| -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Context Menu (`shadcn-reference/presets/*/context-menu.tsx`), examples (`apps/v4/examples/base/context-menu-*.tsx`) | Its own classes per style (close to the dropdown's); at the pointer's inline end, 4px down; the area's look in the examples; Basic, Submenu, Shortcuts, Groups, Icons, Checkboxes, Radio, Destructive, Sides, RTL |
| Base UI Context Menu                                                                                                       | Nothing highlighted after a pointer open                                                                                                                                                                          |

**Taken:**

- **The look of each style**, as the `contextMenu` key, read by the Menu's parts in a context menu — not shadcn's ContextMenuItem, ContextMenuCheckboxItem…
- **The highlight**: none after a right-click or a long press; the first item after Shift+F10 or the Menu key.
- **The placement**, and `side` — as `'start'` / `'end'` for shadcn's left / right, so it mirrors right to left.
- **The menu in a portal, as the Menu's** (`ng-template scMenuPortal`, rendered while open), with `side` and `[(open)]` on the root, `div[scContextMenu]` (the name freed by the old part, a `div` whose menu was created with the page; the root was `scContextMenuProvider`).
- **The area is the consumer's**: the trigger part keeps `select-none`, its focus and nothing of the look (it had a dashed box); the demos frame it with `scFrame`, the style's frame, not shadcn's hand-drawn `rounded-xl border border-dashed`.
- **Not**: shadcn's area, which is not focusable — ours is, so the keyboard opens the menu too.

## Tabs

Tabs and their panels (`[scTabs]`; rewritten and switched in 2026-11-05): shadcn's Tabs, Base UI's parts. A shadcn component, so no web research: Base UI's docs, shadcn's reference app and its docs' examples (2026-11-05).

| Library                                                                                            | What to read                                                                                                                        |
| -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Tabs (`shadcn-reference/presets/*/tabs.tsx`), examples (`apps/v4/examples/base/tabs-*.tsx`) | The look per style (list `default` / `line`, trigger, panel); Demo (cards), Line, Vertical, Disabled, Icons, RTL                    |
| Base UI Tabs (`@base-ui/react/docs`)                                                               | The state on the root (`value`, `orientation`); `activateOnFocus` off by default; `loopFocus`; Indicator; `keepMounted`             |
| `@angular/aria` Tabs                                                                               | Roles, roving focus, soft-disabled tabs; a panel renders only through its `ngTabContent` template (a content query, checked in dev) |

**Taken:**

- **Base UI's state**: `[(value)]` and `orientation` on the root only (they were on the list too); `activateOnFocus` (default off) and `wrap` on the list. Aria's `selectionMode` and `focusMode` are not exposed.
- **Each style's look**, as the `tabs` key.
- **The list's arrows follow its area's direction**, not only the document's.
- **A disabled tab is reached by the arrows**: the tab part removes a native `disabled` (it would take the tab out of focus).
- **Not**: content written straight in a panel, nor Base UI's `keepMounted` — Aria allows a panel's content only in its template, created when shown, destroyed when hidden (tried: a template inside the panel's own view does not satisfy Aria's content query). Documented as a limitation. Not Base UI's Indicator nor `data-activation-direction` (shadcn uses neither).

## Code Block

Code to read and copy (`div[scCodeBlock]`, entry `ui/code-block`): shadcn's Code Block — no Base UI part. Its styles and docs' examples (2026-11-05).

| Library                                                                                                              | What to read                                                                                                                                                                            |
| -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Code Block (`shadcn-reference/presets/*/code-block.tsx`), examples (`apps/v4/examples/base/code-block-*.tsx`) | The look per style; Basic, Header, Actions, Floating Actions, Line Numbers, Start Line, Wrap, Highlighted Lines, Diff, Height, Show More, Size, Destructive, Tabs, Languages, ANSI, RTL |

**Taken:**

- **Each style's look**, as the `codeBlock` key (it had nova's only).
- **The examples**, in shadcn's order. Show More is composition, not a part: a max height on the code, your button in the footer (`aria-expanded`).
- **Terminal output** (`language="ansi"`): Shiki's own; its dim text in `--muted-foreground`, not at half opacity.
- **Not**: the integrations (Trace, Message, Chat, Typeset, Markdown, Streaming) — on those components' pages; shadcn's `aria-label="Copy"` default — the copy button's name is yours.

## Dialog

A window over the page (`div[scDialogProvider]`): shadcn's Dialog. Its styles, its docs' examples, and how other libraries close a dialog (2026-11-05).

| Library                                                                                | Close on any button                                                             | The ✕                                                           | Code first (Save)                    |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------ |
| Base UI (`@base-ui/react/docs`)                                                        | `Dialog.Close`, no look                                                         | none: a `Dialog.Close` you place                                | controlled `open` / `onOpenChange`   |
| shadcn (`shadcn-reference/presets/*/dialog.tsx`, `apps/v4/examples/base/dialog-*.tsx`) | `DialogClose` as your button                                                    | built into `DialogContent` (`showCloseButton`), place per style | a submit button, not a `DialogClose` |
| Angular Material (`MatDialogClose`)                                                    | `mat-dialog-close`: behaviour only, no classes, `type="button"`, a result value | none                                                            | `dialogRef.close(result)`            |
| Ark UI                                                                                 | `Dialog.CloseTrigger`, a plain button part                                      | none                                                            | state                                |
| React Aria                                                                             | `<Button slot="close">` or the dialog's `close` function                        | none                                                            | that `close` function                |
| Headless UI                                                                            | `CloseButton`, any element                                                      | none                                                            | `useClose()` or state                |
| Mantine                                                                                | none: `onClose`                                                                 | built in, and `Modal.CloseButton`                               | `onClose` / `opened`                 |

**Taken:**

- **Close is behaviour only**, on any button — all of them (not followed since 2026-11-05, below). `scDialogClose` was the ✕ with its look and place built in (a Cancel with it went to the corner); then it was behaviour only on a `scButton`; since the user's revision (2026-11-05) it is the style's button again (`variant`, `size`: ghost / icon-sm by default, `variant="outline" size="default"` for Cancel), and the dialog places a close that is its direct child (`data-slot="dialog-close"`) where the style says — no second part. Unlike the other libraries, the look is ours.
- **Code first closes through the state** (`[(open)]`) — everyone. Not Material's result value: ours live in the template.
- **Each style's look**, as the `dialog` key (the ✕'s place and fill too: `top-2 end-2` to `top-5 end-5`, `bg-secondary` in luma, sera, rhea).
- **The direction and language of its provider** (where it is declared), given to the dialog (rendered at the end of the page).
- **shadcn's width** (2026-11-11, the user, after the Command dialog opened narrow and collapsed while zooming in): `w-screen` on `scDialog`, capped by the style's `max-w` — the CDK's pane is as wide as its content, so the style's `w-full` alone left short dialogs narrow.

## Accordion

Items whose panels open and close (`[scAccordion]`; rewritten and switched in 2026-11-05): shadcn's Accordion, Base UI's parts. A shadcn component, so no web research: Base UI's docs, shadcn's reference app and its docs' examples (2026-11-05).

| Library                                                                                                | What to read                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Accordion (`shadcn-reference/presets/*/accordion.tsx`, `apps/v4/examples/base/accordion-*.tsx`) | The look per style (luma frames the whole and tints the open item); two chevrons swapped; Basic, Multiple, Disabled, Borders, Card, RTL                                                                   |
| Base UI Accordion (`@base-ui/react/docs`)                                                              | Root `value` (open items), `multiple` (default false), `disabled`; Item `value`; Header around the Trigger; `keepMounted`, `hiddenUntilFound`; roving focus dropped (APG update)                          |
| `@angular/aria` Accordion                                                                              | Roles, `aria-expanded`/`aria-controls`, arrow keys between triggers; the trigger's `panel` is a **required** input; a panel renders only through `ngAccordionContent` (checked in dev); `preserveContent` |

**Taken:**

- **Base UI's state** on the root: `[(value)]` and `multiple` (one at a time by default — Aria's default is several), the item's `value`; the trigger in a real heading (`h2`–`h6`).
- **Each style's look**, as the `accordion` key; one chevron turned (`scAccordionTriggerIcon`) for shadcn's two swapped.
- **The panel animates its height both ways**: a transition on height and display (`starting:h-0`, `[[inert]]:h-0`), the content kept after the first opening (created by our `scAccordionPanelContent`: Aria's own is destroyed on close).
- **The item connects its trigger and panel** (nothing to wire), though Aria's trigger declares `panel` a required input (every template would have to bind it, `NG8008`): the trigger and panel parts **extend** Aria's directives — the trigger redeclares `panel` as optional — and register with their item as they are created; it sets the panel before Aria's trigger reads it (`ngOnInit`). No official way in angular/components: `[panel]="ref"` is Aria's design since #32855 (it was matching ids before; #32977), Aria is in developer preview. Relies on Aria's classes staying extendable. - **Not** `hiddenUntilFound` (Aria's template). Aria's arrow keys stay (APG and Base UI dropped them).

## Attachment

A file and its upload state (`div[scAttachment]`; restyled 2026-11-05): shadcn's Attachment. A shadcn component, so no web research: shadcn's reference app and its docs' examples (2026-11-05). Base UI has no attachment.

| Library                                                                                                   | What to read                                                                                                                              |
| --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Attachment (`shadcn-reference/presets/*/attachment.tsx`, `apps/v4/examples/base/attachment-*.tsx`) | The look per style (root and media cvas, the text, actions, group); states, sizes, orientation; image media; a trigger over the card; RTL |

**Taken:**

- **Each style's look**, as the `attachment` key (`root({ size, orientation })`, `media({ variant })`, the rest as strings).
- **An action part** (`scAttachmentAction`): shadcn's examples put a ghost icon button in the actions; ours styles itself from the style's button (ghost, icon-xs), `type="button"`.
- **The trigger** on a link or a button (`type="button"`), with `scDialogTrigger` for a dialog — shadcn's examples wrap a link or a dialog trigger.
- **The error's description** in the full destructive colour (shadcn: `/80`, 4.36:1 in dark).

## Bubble

A message's surface (`div[scBubble]`; restyled 2026-11-05): shadcn's Bubble. A shadcn component, so no web research: shadcn's reference app, its docs page and examples (2026-11-05). Base UI has no bubble.

| Library                                                                                             | What to read                                                                                                                                                                                 |
| --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Bubble (`shadcn-reference/presets/*/bubble.tsx`, `apps/v4/examples/base/bubble-*.tsx`, docs) | Only the content and the reactions change per style; 7 variants, align, group, reactions (side, align: end by default), links and buttons (`render`); examples; accessibility (`role="img"`) |

**Taken:**

- **Each style's look** for what changes, as the `bubble` key (`content`, `reactions`); the variants, alignment and positions stay in the parts.
- **Reactions at the end by default**, `data-side` / `data-align` set, as shadcn's (ours were at the start).
- **Links and buttons**: `scBubbleContent` on a `button` (`type="button"`) or an `a` for shadcn's `render`.
- **The examples**: Variants, Alignment, Group, Links and buttons, Reactions, Show more (our Collapsible: the first paragraph, the rest in its panel, for shadcn's swapped text), Tooltip, Popover, RTL.
- **Not** the Markdown example: it is on the Markdown page (In a bubble).

## Questionnaire

Questions one at a time (`form[scQuestionnaire]`; built 2026-10-29, restyled 2026-11-05): shadcn's Questionnaire. A shadcn component, so no web research: shadcn's reference app, its headless primitive (`@shadcn/react/questionnaire`), its docs page and 14 examples (2026-11-05).

| Library                                                                                                            | What to read                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Questionnaire (`shadcn-reference/presets/*/questionnaire.tsx`, `apps/v4/examples/base/questionnaire-*.tsx`) | Almost every part's look changes per style; Multiple, Freeform (`QuestionnaireInput` beside choices), Skip, Shortcuts, Validation (Zod), Controlled, Resume, Conditional (disabled items), Navigation state, Custom progress, Animated, Card, Dialog |

**Taken:**

- **Each style's look**, as the `questionnaire` key (13 strings); `data-checked` / `data-disabled` read as `:has(>input:checked / :disabled)`, the check icon (yours) as `[&>svg]:`.
- **The examples**, the Angular way: Validation is a validator in the schema (Submit goes back to the question left wrong); Conditional an `@if` with `required(…, { when })`; Navigation state reads `active()?.answered()`; Resume sets the model and `item`; Custom progress draws steps inside the part; Animated a `starting:` transition; Card names each question with `aria-labelledby`.
- **Not** `QuestionnaireInput` beside choices: free answers stay your `scInput` / `scTextarea` (one field can't hold a choice and free text). Freeform is a question answered in words.

## Trace

An agent's steps (`div[scTrace]`; built 2026-10-29, restyled 2026-11-05): shadcn's Trace. A shadcn component, so no web research: shadcn's reference app, its docs page and 16 examples (2026-11-05).

| Library                                                                                    | What to read                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| shadcn Trace (`shadcn-reference/presets/*/trace.tsx`, `apps/v4/examples/base/trace-*.tsx`) | The row, line, icon and the collapsible's trigger and content change per style; Line, Status, Description, Collapsible, Open state, Link, Dialog, Sheet, Group, Sources, Chain of thought, Commit, Whole turn, Reasoning and Tool (AI SDK) |

**Taken:**

- **Each style's look**, as the `trace` key (`root`, `line`, `icon`, `collapsibleIcon`, `collapsibleTrigger`, `collapsiblePanelContent`), with our contrast fixes (a pending step dims its icon only) and the output at the lines' size.
- **All the examples**; the Usage, Reasoning and Tool ones without the AI SDK: Usage a static turn, Reasoning and Tool replay their states on a timer (a Replay button), in a live region.
- **Open state** through the Collapsible's `[(open)]`, "open while running, your click wins" as `choice() ?? running()`.

## Markdown

Markdown as elements (`div[scMarkdown]`, entry `ui/markdown`; built 2026-12-30): shadcn's Markdown, which wraps Streamdown (React only).

| Library                                                                                                                                     | What to read                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| shadcn Markdown (`apps/v4/components/markdown.tsx`, examples `markdown-demo`, `message-markdown`, `bubble-markdown`, `code-block-markdown`) | Code blocks as Code Blocks, the copy button waiting for the closing fence; inline code; in a message, a bubble |
| Streamdown (what shadcn's wraps)                                                                                                            | Half-written marks finished as the text streams                                                                |
| marked (its `lexer`)                                                                                                                        | The parser: tokens only, never its HTML — Angular draws the elements                                           |

**Taken:**

- **The look from Typeset**, one for every rendered text, where shadcn uses Streamdown's own classes; its size and color are its place's.
- **Marks finished while it streams** (`streaming`): bold from its first letter, a link once its address is whole, a table once its second row is.
- **`complete`** for a code block of your own (shadcn's `useIsCodeFenceIncomplete`), written once in `scMarkdownCode`.
- **Ours, stricter:** HTML is text; a link leads to a page, an email or a phone only; images are links until `images` — an image's address in a reply made by an attacker can carry the conversation away.
- **Not** Streamdown's controls (download, fullscreen), Mermaid and math: heavy, and shadcn turns the controls off.

## Marker

A note between messages (`div[scMarker]`; restyled 2026-11-05): shadcn's Marker. A shadcn component, so no web research: shadcn's reference app, its docs page and 8 examples (2026-11-05).

| Library                                                                                       | What to read                                                                                                                              |
| --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Marker (`shadcn-reference/presets/*/marker.tsx`, `apps/v4/examples/base/marker-*.tsx`) | Only the root's text and icon sizes change per style (sera: uppercase); default, separator, border; `render` for links and buttons; roles |

**Taken:**

- **Each style's look** for what changes, as the `marker` key (`root`, `icon`); the variants and the content stay in the parts.
- **A button host** (`button[scMarker]`, `type="button"`) for shadcn's `render={<button />}`; the hover colour is the part's (shadcn's example writes it in the consumer's className).
- **The examples**: Variants, Status (our Spinner), Shimmer, Separator, Border, With icon, Links and buttons, RTL.

## Kbd

A key (`kbd[scKbd]`; restyled 2026-11-05): shadcn's Kbd. A shadcn component, so no web research: shadcn's reference app, its docs page and 6 examples (2026-11-05).

| Library                                                                              | What to read                                                                                                                                    |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Kbd (`shadcn-reference/presets/*/kbd.tsx`, `apps/v4/examples/base/kbd-*.tsx`) | Only the key changes per style (corners, size, text; an input group's background in luma, sera, rhea); Group, Button, Tooltip, Input Group, RTL |

**Taken:**

- **Each style's look** as the `kbd` key (a string); the group stays in the part.
- **The examples**: Group, Button, Input group, RTL — ours (Shortcuts, Arrow keys, Function keys…) folded into Usage. Symbols named in sr-only text.
- **Not yet** the Tooltip example: our tooltip takes plain text (docs/todo.md).

## Message

A row of a conversation (`div[scMessage]`; restyled 2026-11-05): shadcn's Message. A shadcn component, so no web research: shadcn's reference app, its docs page and 8 examples (2026-11-05).

| Library                                                                                          | What to read                                                                                                                                        |
| ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Message (`shadcn-reference/presets/*/message.tsx`, `apps/v4/examples/base/message-*.tsx`) | Group, row, content, header and footer change per style (sera: uppercase); Avatar, Group, Header and footer, Actions, Attachment, Markdown, Pattern |

**Taken:**

- **Each style's look** as the `message` key (`group`, `root`, `content`, `header`, `footer`); the avatar stays in its part. The footer's `justify-end` on your messages, which ours lacked.
- **The examples**: Avatar, Group, Header and footer, Actions, Attachment (ours), Status (a Marker, from shadcn's accessibility notes), Pattern (Copy → Copied; feedback with `aria-pressed`), RTL.
- **Not** Markdown (on the Markdown page; the AI Elements' Message uses it), nor the Pattern's local `MessageAction` (button + tooltip): actions are your `scButton`s, named in sr-only text.

## Message Scroller

A conversation that scrolls itself (`div[scMessageScroller]`; built 2026-10-29, restyled 2026-11-05): shadcn's Message Scroller. A shadcn component, so no web research: shadcn's reference app, its headless primitive, its docs page and 12 examples (2026-11-05).

| Library                                                                                                                     | What to read                                                                                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| shadcn Message Scroller (`shadcn-reference/presets/*/message-scroller.tsx`, `apps/v4/examples/base/message-scroller-*.tsx`) | Only the rows' gap changes per style; Core concepts: anchoring, group chat, previous-item peek, live edge, opening position, reload flash, history, animation, jumping, visibility, scroll state |

**Taken:**

- **The rows' gap** as the `messageScrollerContent` style key; the jump is the style's button already.
- **Every Core concept as an example**: Anchoring turns (an "Anchor the reply" toggle), Group chat (a marker as the anchor), Keeping context visible (the peek), Following the live edge, Opening saved threads, Loading earlier messages, Animating new messages (a `starting:` transition, not height), Jumping to messages, Tracking the reader's position (a jump menu from `visibility()`), Reading scroll state (`scrollable()`), RTL.
- **Not** the "Avoiding a flash on reload" script: React SSR-specific; our viewport stays hidden until positioned (`data-pending-scroll`).

## Item

A row of content (`div[scItem]`; restyled 2026-11-05): shadcn's Item. A shadcn component, so no web research: shadcn's reference app, its docs page and 11 examples (2026-11-05).

| Library                                                                                 | What to read                                                                                                                                                 |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| shadcn Item (`shadcn-reference/presets/*/item.tsx`, `apps/v4/examples/base/item-*.tsx`) | The item (cva), the image media, the content, title and description change per style; Variant, Size, Icon, Avatar, Image, Group, Header, Link, Dropdown, RTL |

**Taken:**

- **Each style's look** as the `item` key (`root({ variant, size })`, `media({ variant })`, `body`, `title`, `description`); shadcn's `dropdown-menu-content` slot is our menu's (`menu`), its `item-content` our `item-body`.
- **`data-slot="item"`** and a `button` host (shadcn's `render`).
- **The examples**, images local (`NgOptimizedImage`), avatars as initials.
- **Not** `role="list"` built into the group (axe fails without listitems): the consumer says it, and not on a link item (`aria-allowed-role`).

## Empty

An empty state (`div[scEmpty]`; restyled 2026-11-05): shadcn's Empty. A shadcn component, so no web research: shadcn's reference app, its docs page and 8 examples (2026-11-05).

| Library                                                                                    | What to read                                                                                                                            |
| ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Empty (`shadcn-reference/presets/*/empty.tsx`, `apps/v4/examples/base/empty-*.tsx`) | Every part's look changes per style (padding, icon size, title size); Outline, Background, Avatar, Avatar group, Input group, Card, RTL |

**Taken:**

- **Each style's look** as the `empty` key (`root`, `header`, `media({ variant })`, `title`, `description`, `body` — shadcn's EmptyContent).
- **The title on a heading** (`h2`–`h6`) as well as a `div`: shadcn's is a `div`; a heading can be found by heading.
- **The examples**; links that look like buttons are `a[scLink]` (shadcn: `Button render={<a />}`); Card is inside a real Card.

## Radio Group: restyled

Restyled 2026-11-10: shadcn's Radio Group in each style, and its examples.

- **The `radioGroup` style key**: `group` (`gap-2` / `gap-3`), `item` (the radio), `dot`. Our radio is a native input: Base UI's `data-checked:` / `aria-checked:` are `checked:`; shadcn's dot span is our `::before`, its classes `checked:before:…` (shown only when checked, no scale transition).
- **A radio field's text** takes the `label` style at normal weight and case — shadcn's `FieldLabel className="font-normal"` beside a radio (sera's uppercase drops there); medium with a description. Its radio column is `auto` (sera's radio is `size-4.5`).
- **The group holds the choice** (2026-11-10, the user): `ScRadioGroup` implements `FormValueControl` — `[formField]` or `[(value)]` on the group, `value` on each radio (as Base UI's RadioGroup); it checks the matching radio, names them alike, emits `touch` when focus leaves it. The radio sets its own `type`. Signal Forms' own native-radio binding (a `[formField]` on each) still works, with `type="radio"` written: Angular types a native input's `[formField]` by the template's `type` (compiler `TcbNativeFieldOp`), so a union-typed field fails without it.
- **shadcn's examples**: Demo (the Usage), Description, Choice card, Fieldset, Disabled (one option: a plain disabled radio — Signal Forms owns a bound field's `disabled`), Invalid (required, touched), RTL; ours kept: Horizontal, In a form, Custom theme.

## Checkbox: rewritten

Rewritten 2026-11-10: shadcn's Checkbox in each style, and its examples. Restyled first (a box drawn by the field beside a transparent input, the field required), then rebuilt beside it as Checkbox Next — the input drawing itself — and switched in (the user: one element, works alone, nothing hidden).

- **The `checkbox` style key**: `item`, shadcn's root class on the native input (`appearance-none`): `data-checked:` as `:checked` and again as `:indeterminate`. `mark`: its `::before`, the style's icon as a mask (lucide in nova, vega, luma, sera, rhea; hugeicons' Tick02 in maia, mira; phosphor in lyra — `strokeWidth 2` as shadcn's), `size-3.5` (shadcn's indicator). The mask reads `--sc-checkbox-check` / `--sc-checkbox-indeterminate` first (the user): a consumer's own shape (the Custom mark example).
- **Indeterminate filled** like checked, with a minus: Base UI's root has no `data-checked` when indeterminate (shadcn draws only a check); Radix's shadcn fills it. A minus from the same icon set. A click clears the native `indeterminate`; the input sets it back to its own.
- **The field is optional**: a checkbox alone (a table row) draws itself; `scField orientation="horizontal"` only lays out the checkbox and its text (the separate `scField orientation="horizontal"` merged into it, 2026-11-14) — the `label` style at normal weight and case, as the radio field's; its box column `auto` (sera's box is `size-4.5`). In a `scField` (a card label) its description is read with it.
- **shadcn's examples**: Demo (the Usage), Description, Group (a fieldset), Disabled, Invalid (required, touched), Table, RTL; ours kept: Indeterminate, Signal Forms, Form (two-way, no form, in a Card), Custom theme; new: Custom mark. Basic, Label and With description dropped (shadcn's cover them).
- **Gone**: `ScCheckboxVisual`, `SC_CHECKBOX_FIELD` / `ScCheckboxContext`, the field's `data-state` / `data-disabled` (style by `has-checked:`, `has-disabled:`).

## Switch: rewritten

Rewritten 2026-11-10 as Checkbox was: built beside the old one as Switch Next (the old one not restyled: the user), compared, switched in. shadcn's Switch in each style, and its examples.

- **The `switch` style key**: `track`, shadcn's root class on the native checkbox (`role="switch"`, `appearance-none`): `data-checked:` / `data-unchecked:` / `data-disabled:` as `:checked` / `:not(:checked)` / `:disabled`. `thumb`: its `::before` (shadcn's thumb classes under `before:`; its `group-data-[size=…]/switch:` the input's own `data-[size=…]:`), centred by its margins, moved by the style's `translate-x`.
- **`size`** (`default`, `sm`) as shadcn's, on the input as `data-size`.
- **Lyra square**, a deliberate divergence: track and thumb `rounded-none`, true squares on a 4px grid (see shadcn-style-reference.md).
- **The field is optional**: `scField orientation="horizontal"` only lays out a switch and its text (the separate `scField orientation="horizontal"` merged into it, 2026-11-14) — first at the start, last at the end — in the `label` style at normal weight. A switch alone or in a `scField` (a card label) draws itself.
- **shadcn's examples**: Demo (the Usage), Description, Choice card, Disabled, Invalid, Sizes, RTL; ours kept: State, Signal Forms; Input first and Input last merged into Placement.
- **Gone**: `ScSwitchVisual`, `SC_SWITCH_FIELD` / `ScSwitchContext`, the field's `data-state` / `data-disabled` (style by `has-checked:`, `has-disabled:`).

## Slider: rewritten

Rewritten 2026-11-10: built beside the old one as Slider Next, switched in. shadcn's Slider in each style, and its examples.

- **A native range, styled by the `slider` style key** (`root`, `track`, `thumb`): shadcn's classes on the browser's parts (`::-webkit-slider-runnable-track` / `::-moz-range-track`, `::-webkit-slider-thumb` / `::-moz-range-thumb`), hover, focus and active from the input; Chrome's thumb centred by the generator (`margin-block-start`).
- **Sizes logical** (`block-*` thickness, `inline-*` along the track): `orientation="vertical"` is the native range turned (`writing-mode: vertical-lr`, `direction: rtl`), the same classes; `aria-orientation`.
- **The range**: Firefox's `::-moz-range-progress`; on Chrome's track a fill up to the thumb's centre (shadcn's `thumbAlignment="edge"`): `thumb/2 + (100% - thumb) × value`. `var(--primary)`, so a section's colours apply.
- **Its own `type="range"`**, as before: the markup needs none, and the media player uses it as a host directive (Checkbox and Switch do the same now: component-design-principles.md).
- **One thumb**: shadcn's Range and Multiple are left out (Range Slider is ours, in its turn).
- **shadcn's examples**: Demo (the Usage), Controlled, Disabled, Vertical, RTL; ours kept: Form, Custom color.

## Sidebar: rewritten again

Rewritten 2026-11-12: built beside the one of 2026-10-30 as Sidebar Next (the user: "sidebar avec next process"), switched in. Its users (the showcase's docs layout, the blocks dashboard, `ScSidebarLayout`, the Sidebar Layout page) needed no change: the parts and names are the same. shadcn's own component (Base UI has none), so no web research: its `sidebar.tsx` in the 8 styles, its docs and 14 examples.

- **The `sidebar` style key** (15 strings and the menu button's `cva`): the styles differ on 2 to 17 lines — corners (lyra, sera square; luma, rhea `rounded-xl` items, `rounded-2xl` floating and inset), spacing (`px-3 py-2`, `gap-0.5` items, `gap-2` groups in luma, rhea, sera), lyra's `text-xs`, sera's uppercase labels, the input's background, the large button's height. The frame (gap, container, rail), the provider, footer, separator and sub-menu are the same everywhere: in the parts. Adapted: the menu button's `data-[sidebar=menu-action]` reads our `data-slot`; rhea's `hsl(var(--sidebar-border))` is `var(--sidebar-border)` (our colours are oklch).
- **The tooltip** (the user's choice, A): `[tooltip]` stays (shadcn's API), now built from the Tooltip's own `scTooltip` and `scTooltipArrow` — they read a context token (`SC_TOOLTIP_CONTEXT`) the provider gives, and the sidebar's panel gives too. The copied panel classes are gone. Its button is described by it while it shows (a signal: before, the attribute didn't follow).
- **The scrollbar shown** (the user's choice, A — Base UI over shadcn): `no-scrollbar` left out of the content, `hideScrollbar` brings it back.
- **No lifecycle hook**: the provider's `ngOnInit` is an effect that reads the saved state once.
- **Kept from October**: `side` start / end, `aside` a named landmark, the cookie and `localStorage`, the shortcut, the phone sheet, `aria-expanded` / `aria-controls`.
- **Examples**: shadcn's Demo (the Usage), Header, Footer, Group, Collapsible group, Group action, Menu, Menu action, Sub-menu, Collapsible menu, Menu badge, Skeleton (its server-component example, as a loading state), Controlled; ours: Collapse to icons, Floating, Inset; RTL.

## Combobox: rewritten

Rewritten 2026-11-11: built beside the old one as Combobox Next, switched in 2026-11-12. The Phone Input's country picker moved onto it (a trigger with the search inside the popup; `namedByField` off, as the field's label is the number's). A shadcn component with a Base UI one, so no web research: Base UI's docs (`combobox.md`), shadcn's `combobox.tsx` in the 8 styles and its 12 examples.

- **On Angular Aria** (the user, 2026-11-11: "here we should use angular aria, forget about command, they are two separate components"): Aria's Combobox on the input, Listbox and Option for the list. So **filtering is the consumer's** (Aria's listbox can't skip hidden options): the root gives `query()`, the text typed since it opened, and `scComboboxMatches` helps.
- **Base UI's three layouts**, the old one had only the last: the input as the field (in our `scInputGroup`), several values as chips, a trigger with the search inside the popup. One input part reads where it is. With the search inside, the trigger is a plain button (`aria-haspopup="dialog"`) and the search the only Aria combobox; its list needs a template (`scComboboxListTemplate`: the project's `…Content` name for a template rendered later), as Aria renders a combobox's list from one. That trigger takes the field's look by itself and, in a `scField`, is named by the label and the value it shows — the popup by the label (the user, 2026-11-11: "make the API simple").
- **Two roots, by the `multiple` attribute**: `T | null` and `T[]`, each exact for `[formField]`.
- **`itemToStringLabel`** for a value's label before the list has opened (the user's choice over the Select's `items`); object values.
- **Base UI's behaviour**: the input shows the value's label, a list opened on a value shows every option, text that is no option goes on closing, emptying the input clears one value; several: picking toggles and keeps the list open, Backspace removes the last chip, the arrows reach the chips. `autoHighlight`, `highlightItemOnHover`, `loopFocus`, `openOnInputClick`, `isItemEqualToValue`.
- **The `combobox` style key** (15 strings): Base UI's states as Aria shows them (`data-highlighted:` → `data-[active=true]:`, `data-disabled:` → `aria-disabled:`), its positioner variables and `data-open:` / `data-closed:` left out (the CDK, `animate.enter` / `animate.leave`). The popup is as wide as its field (shadcn's is 28px wider).
- **Aria's limits, kept and documented**: keys pressed in one frame move the highlight once (checked on 22.2.6); Home / End go to the list while open.
- **Left out**: virtualization, grid, `limit`, `modal`, inline, Creatable; Arrow, Backdrop, Positioner, Collection, Row, Label parts.
- **Examples**: shadcn's Demo (the Usage), Multiple, Clear, Groups, Custom items, Invalid, Disabled, Auto highlight, Popup, Input group, RTL; ours: Form, Async search. shadcn's Basic is its Demo.

## Command: rewritten

Rewritten 2026-11-11 (the user: "check what other libs do"): built beside the old one as Command Next, switched in. The showcase's docs search (Ctrl+K) moved onto it: its own filtering gone, descriptions as keywords, results as links. Base UI has no Command (its Autocomplete has a command-palette example); shadcn's is cmdk in both bases.

| Library (weekly npm downloads, 2026-11-11)             | What we read                                                                                                                                                                                               |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cmdk` (46.4M)                                         | Its parts and props (README), its ARIA and keys (its dist, in the shadcn reference app): combobox input, listbox, options `aria-selected`, groups `aria-labelledby`; arrows, Home/End, Enter, vim bindings |
| Base UI Autocomplete (`@base-ui/react` 28.8M)          | Its "Command palette" example: inline list always open, `autoHighlight="always"`, `loopFocus` (on), `highlightItemOnHover`, a `Status` part                                                                |
| React Aria Autocomplete (`react-aria-components` 9.1M) | Search field over a Menu, virtual focus, empty state, its command palette (⌘J)                                                                                                                             |
| Bits UI Command (1.7M)                                 | A cmdk port: `LinkItem`, `columns` (grid), `onStateChange`, `disablePointerSelection`                                                                                                                      |
| `kbar` (395k)                                          | An actions registry, nested actions (Backspace back), undo                                                                                                                                                 |
| `@angular/aria` (175k)                                 | Combobox (`alwaysExpanded`, popup an `ng-template`) and Listbox: the old Command's base                                                                                                                    |
| spartan (`@spartan-ng/brain`, 117k)                    | An Angular Command with its own engine                                                                                                                                                                     |
| WAI-ARIA combobox pattern                              | Roles and keys of a list autocomplete                                                                                                                                                                      |

- **Taken**: shadcn's parts and look (the `command` style key, 13 strings); cmdk's built-in filter (text, `value`, `keywords`; `filter`, `shouldFilter`, `forceMount`), its hiding of empty groups and of separators while searching, its ARIA and vim bindings, Alt+arrows between groups; Bits UI's link items; Base UI's `loopFocus`, `highlightItemOnHover`, the first match always highlighted, a status live region (cmdk announces nothing).
- **Ours**: the CDK's `ActiveDescendantKeyManager`, not Aria (the user's choice, A): no `ng-template` wrapper, no coalesced keys (checked on Aria 22.2.6), hidden items skipped. Home/End stay the search's (cmdk takes them for the list). The search applied as typed, so an Enter right after typing never runs a hidden item (a bug found while building).
- **Left out**: re-sorting by score (fights `@for`), grid, virtualization, a built-in ⌘K listener, nested pages (an example), shadcn's check icon, cmdk's Loading.
- **Examples**: shadcn's Demo (the Usage), Basic, Shortcuts, Groups, Scrollable, Dialog (⌘J with TanStack Hotkeys, `injectHotkey`); ours: Keywords, Async search, Pages, Links; RTL.

## Navigation Menu: rewritten again

Rewritten 2026-11-12 (the user: "navigation-menu with next process"): built beside the one of 2026-10-29 as Navigation Menu Next, switched in. Its users kept their markup (same part names); the showcase header and the blocks navbar now write their panels as the Usage does (the user: "follow our example and dogfood"). A shadcn component, so no web research: shadcn's reference app (`navigation-menu.tsx` in each style), its 2 examples, Base UI's Navigation Menu docs.

- **The `navigationMenu` style key** (`trigger`, `link`, `content`, `popup`), generated from the 8 styles: corners (lyra and sera square, luma `rounded-3xl`), padding (maia, luma, sera `p-2.5 pe-3`, links `p-3`), text (lyra `text-xs`, mira `text-xs/relaxed`), focus ring, the box's shadow and ring. Base UI's `data-popup-open:` is `aria-expanded:` (our trigger's); shadcn's `in-data-[slot=navigation-menu-content]:` link classes are resolved into `link`. The old one had nova's classes in the parts.
- **`align`** (`start`, `center`, `end`; shadcn's root prop): the panel and the shared box line up under the trigger. Centred by `transform`, apart from the slide's `translate`.
- **`alignment`, not `align`** (the user, 2026-11-13): Base UI and shadcn name it `align`; ours is `alignment` on every part that had it, since `align` on a `div` is an HTML attribute the browser reads as text alignment.
- **`closeOnClick` on checkbox and radio items** (2026-11-13): Base UI's `Menu.CheckboxItem` / `Menu.RadioItem` prop, default false (`Menu.Item`'s is true) — the same here; the showcase's theme and style menus set it.
- **`closeOnClick` on links** (default true — Base UI's is false: a page shown without reloading would keep the menu open; the user left it to me).
- **Kept**: the disclosure pattern, panels inside their items and always in the page (Tab order, crawlers), the shared box, the slide from the side you came from, the keyboard.
- **`data-slot` only on the link** (the panel styles its links by it).
- **Examples**: shadcn's Demo (the Usage, its links to real showcase pages; With Icon's `href="#"` became `routerLink="." fragment`: `#` resolves against the base href), Open Item, Separate Panels, Align, RTL.
- **Left for later** (the user): Base UI's vertical orientation and nested menus (docs/todo.md).

## Carousel: rewritten

Rewritten 2026-11-12: built beside the old one as Carousel Next, switched in (no users outside its page). Still on Embla (`embla-carousel`, an optional peer of the `@semantic-components/ui/carousel` entry point). A shadcn component, so no web research: shadcn's reference app (`carousel.tsx` in each style) and its 8 examples.

- **The `carousel` style key** (a string): the buttons' corners — `rounded-full` in nova, vega, maia, mira and luma, `rounded-2xl` in rhea, none in lyra and sera (the style's button keeps its own); the old one hard-coded `rounded-full`.
- **Embla restarts** when `options`, `plugins` or `orientation` change (the old one read them once); its `direction` from the page's `dir` unless given.
- **Keys follow direction**: ← and → mirrored right to left, ↑ and ↓ when vertical (shadcn's: ← → only, never mirrored).
- **Names are the consumer's**: the region's and each slide's `aria-roledescription` and `aria-label` (shadcn hard-codes "carousel" and "slide"). The slide gives `index()` and `count()` for "2 of 5", right from the first render: slides register with the root, so no Embla is needed (the server too).
- **exportAs**: `api()` (Embla's), `count()` (positions), `canScrollPrev()` / `canScrollNext()` — shadcn's `setApi`.
- **Icons are the consumer's**, turned 180° right to left by the buttons (shadcn's `rtl:rotate-180` on its own icons).
- **Every part a directive**: the root, the viewport and the buttons only projected their content.
- **Examples**: shadcn's Demo (the Usage), Sizes, Spacing, Orientation, API, Plugin (with a pause button, WCAG 2.2.2, and the `embla-carousel-autoplay` install step), Multiple, RTL; ours: Images (local photos, `NgOptimizedImage`). Dropped: the old Default, Cards, Third and Half width, Vertical.
- **Autoplay's events come before its state**: `autoplay:play` / `autoplay:stop` are emitted before `isPlaying()` changes, so the Plugin example follows the events.

## Native Select: rewritten

Rewritten 2026-11-11: built beside the old one as Native Select Next, switched in. Its users (the PDF Viewer, two Theme examples) moved to the container, chevron and option parts. shadcn's Native Select (`native-select.tsx` in each style, its docs' examples); Base UI has none.

- **The `nativeSelect` style key** (`select`, `icon`), copied as shadcn writes them: heights 6 to 10, corners, backgrounds (`bg-input/…` in maia, mira, luma, rhea), lyra's `text-xs` and `ring-1`, sera's underline; the chevron's place (`end-3.5` maia, `end-1.5` and smaller in mira, `end-0` sera). The wrapper's classes are the same in every style: in the container part.
- **Parts**: the select (`size`, the field's id and description, `[formField]`, `aria-invalid` once touched), the container (it carries its select's `data-size`, for mira's icon), your chevron (`aria-hidden` by the part: the old one wasn't hidden), option and optgroup with shadcn's `bg-[Canvas] text-[CanvasText]` (the old ones had no classes).
- **Not taken**: the customizable select (`appearance: base-select`), Chromium only, not in shadcn's.
- **Examples**: shadcn's Demo (the Usage, in a field), Groups, Disabled, Invalid (Signal Forms, its error), RTL; ours: Sizes. shadcn's "Native Select vs Select" note as a section of the page.

## Toast: restyled

Restyled 2026-11-11: shadcn's Toast (Base UI's, `toast.tsx` in each style; it replaced Sonner) and its examples.

- **The `toast` style key** (`toast`, `list`): the toast's look, only its corners changing (`rounded-2xl`; mira `rounded-md`; lyra and sera none), and the same corners on the stack's focus ring.
- **shadcn's look**: the title `font-medium`, the description muted, the variants colour the title, description and icon, the Alert's way — `success`, `warning`, `error`; `info` neutral, its icon enough (the user, 2026-11-11; shadcn's colours only the error icon) — `max-w-sm`, shadcn's stack (12px peek, 12px gap, 10% smaller each). An `info` variant (shadcn's types).
- **The close at the end of the row**, always shown (ghost `icon-sm`, muted, its hit area larger): it was in the corner, shown on hover or focus.
- **Kept, ours**: `ScToaster`'s API (`show` / `update` / `promise` / `dismiss`, `variant`, `duration`), the template written in the app, six positions, the hotkey, swipe.
- **Examples**: shadcn's Demo (the Usage), Types, Promise; ours kept: Position, Duration, Update, Stacked. Basic, Title, Action, Destructive and Variants dropped (the Usage and Types cover them). No RTL example: the toasts follow the page's direction, one stack for the app (a note on the page); tried in the blocks app instead (`/toast`, Arabic).
- **Left for a rewrite** (docs/todo.md): Base UI's names (`add`, `close`, `type`, `timeout`), `priority`, F6, an update by passing the id again, anchored toasts, focusable toasts.

## Toggle: restyled

Restyled 2026-11-10: shadcn's Toggle in each style, and its examples.

- **The `toggle` style key**: each style's `toggleVariants` cva, copied (`variant` default / outline, `size` sm / default / lg) — the corners (none in lyra and sera), text (`text-xs` in lyra and mira, sera's uppercase), heights (mira 7, sera 10, vega/maia/luma 9) differ by style.
- **`toggleVariants` gone**: its 31 users (the editor's buttons, the toolbar's toggle, the toggle group's items) read `injectStyle().toggle`, so they take each style's look too.
- **`disabled` a boolean attribute**; `data-state` kept (shadcn's classes and the toolbar style by it).
- **shadcn's examples**: Demo (the Usage: Bookmark, outline sm, the icon filled when pressed), Outline, With text, Sizes, Disabled, RTL — named by their text, not shadcn's `aria-label` beside it; ours kept: Toolbar. Basic dropped.

## Checkbox Group

Built 2026-11-10 (the user). shadcn has none; Base UI's CheckboxGroup (`@base-ui/react/docs/react/components/checkbox-group.md`).

- **Taken**: shared state for a series of checkboxes — the group's `value` is the ticked checkboxes' values, each checkbox its `value`; `allValues` and a `parent` checkbox (all / none, mixed when some); nested parents (a `parent` heading a group inside a group, the two joined by the consumer as Base UI's example); `disabled` / `data-disabled`.
- **Ours**: the group is the Signal Forms control (`FormValueControl<T[]>`: `[formField]` on the group, typed by it — values of any type, not only strings), `touch` when focus leaves it, invalid passed to its checkboxes. On a `div` inside the fieldset (shadcn's field style styles `data-slot="checkbox-group"`), not on the fieldset.
- **Left out**: `render`, `nativeButton` (React), `onValueChange`'s event details (Signal Forms and `[(value)]`).
- **Examples**: Base UI's Usage (Apples), Parent checkbox, Nested parent, Form; ours: Disabled, RTL.

## Toggle Group: rewritten

Rewritten 2026-11-10, in place (the user): shadcn's look, Base UI's API.

- **The `toggleGroup` style key** (`group`, `item`): each style's `toggle-group.tsx` classes as they are — corners (lg, md, 3xl, 2xl, none), the joined items' padding and shadow, `data-[state=on]`; the items' look stays the `toggle` key's.
- **Base UI's API**: `value` always an array, `multiple` (a boolean) for Radix's `type` — "single" gone; one pressed can be released (none). The group a Signal Forms control (`FormValueControl<T[]>`: `[formField]` on the group), values of any type; `touch` when focus leaves it. `spacing` defaults to 2, as shadcn's.
- **Keyboard**: one Tab stop, the arrows, Home / End, `loopFocus` — the CDK's `FocusKeyManager` (`role="group"`, as Base UI). Angular Aria's Toolbar was weighed: its `role="toolbar"` is the toolbar's; the consumer chooses between a toggle group and a toolbar (`scToolbarWidgetGroup`), each with one keyboard (the user).
- **Migrated**: `type="single"` dropped, `type="multiple"` → `multiple`, single string values → one-item arrays (`[value]="[x()]"`, `$event[0]`) in the demos (PDF viewer, editor, Gantt, charts, card, diff viewer, code editor, components list) and the PDF viewer's settings part.
- **shadcn's examples**: Demo (the Usage), Outline, Sizes, Spacing, Vertical, Disabled, Font weight selector, RTL; ours kept: Single, Multiple.

## Toolbar: rewritten

Rewritten 2026-11-10, in place. shadcn has none; Base UI's Toolbar for the features, Angular Aria's Toolbar for the keyboard and the names (the user: generic, a widget of any kind, mixed in a group).

- **Parts**: `scToolbar` (Aria `Toolbar`), `scToolbarWidget` (Aria `ToolbarWidget`, on any element), `scToolbarWidgetGroup` (Aria `ToolbarWidgetGroup`), `scToolbarSeparator`. A widget's look and state are the part beside it — `scButton`, `scToggle`, `scLink`, `scInput`, a trigger — Base UI's `render` done the Angular way.
- **Toggles in a widget group**: the group holds their pressed values (an array, `multiple`, `FormValueControl`), `scToggle` with a `value` reads it (the `SC_TOGGLE_VALUES` token). Gone: `ScToolbarToggle`, `ScToolbarToggleGroup`, the toolbar-level `values`.
- **Base UI's features kept**: `loopFocus` (Aria's `wrap`), disabled widgets still focusable (Aria's `softDisabled`, Base UI's `focusableWhenDisabled`), a group with `disabled`, the input last.
- **Fixed on the way**: `scLink` in a toolbar takes the widget's roving tabindex (its own binding made it a second Tab stop); the arrows mirrored in a `dir="rtl"` section (since 2026-11-13: CDK's `Dir` on the section, Aria reads its `Directionality`).
- **Look**: the style's `frame` (each style's card corners and ring), `p-1 gap-1`.
- **Examples**: Base UI's Usage (alignment toggles, $ and % buttons, a font Select, a link), With Menu, With Tooltip, With input; ours: Vertical, Disabled, RTL.

## OTP Input (was OTP Field): rewritten

Rewritten 2026-11-11: built beside the old one as OTP Field Next, switched in; renamed OTP Input on 2026-11-19 (in this library a Field is `scField`: a label, a control and its text — this is the control, shadcn's Input OTP; its inputs are `scOtpInputSlot`, shadcn's slots). Base UI's OTP Field (one real input per character) in shadcn's Input OTP look.

- **The `otpInput` style key** (`group`, `input`, `separator`), each style's `input-otp.tsx`: slot sizes 7 to 10, corners, sera's separate underlined boxes. shadcn's slot is a div with a fake caret; ours a real input — its `data-[active=true]:` is `:focus`.
- **Groups are chunks** (a joined box each, separators between), as shadcn's; the old one joined neighbouring inputs in one group.
- **The root is the row**, in a `scField` (its label, description and errors round it; the first input takes its id) — as Base UI's OTP Field in a Field. The old root was itself a field.
- **Base UI's options added**: `normalizeValue`, `mask`, `readOnly`, `complete()`, `data-complete` / `data-filled` / `data-focused`. Left out: `autoSubmit`, `form` / `name` (native forms).
- **The arrows** follow the input's own direction (a `dir="rtl"` section too).
- **Examples**: shadcn's Demo (the Usage), Digits only, Alphanumeric, Four digits, Separator, Invalid, Disabled, Controlled, Form, RTL; Base UI's Placeholder hints, Custom normalization, Masked entry; ours kept: Verification, Validation with a server call.

## Input Button: restyled

Restyled 2026-11-07. Our own component — shadcn has none; its docs site's search trigger is a secondary button.

- **The style's `input` look** (the user's choice over the outline button, 2026-11-07): it looks like the text fields beside it in every style — sera's underline, luma's and rhea's filled box — with muted text and a sized icon. No key of its own.
- **Examples**: Usage (a search with its shortcut), Full width, Icon only (a collapsed sidebar), RTL.

## Textarea: restyled

Restyled 2026-11-07: shadcn's Textarea in each style, and its 6 examples.

- **The `textarea` style key**, a string as `input`: corners, padding, background, ring and text size per style (sera's an underline only).
- **No Input Group classes in the part**: the group's style already styles its textarea (`[&>textarea[data-slot=control]]`), as it does an input.
- **shadcn's examples**: Demo (the Usage), Field, Disabled, Invalid (ours from Signal Forms, once touched — not a static `aria-invalid`), Button, RTL; ours kept: In a form, Max length, Rows.

## Field: restyled

Restyled 2026-11-07: shadcn's Field parts in each style, and its 13 examples.

- **The `field` style key**: `set`, `legend`, `group`, `field` (its base: the orientation layouts stay in the part, the same everywhere), `contentWrapper` (shadcn's FieldContent; was `body`), `title`, `description`, `separator`, `error` — the spacing (field `gap-2`/`3`, group `gap-4` to `10`, set, legend margin) and text (`text-xs` in lyra and mira, sera's uppercase legend and title). shadcn's `field-content` / `field-label` slots and `data-horizontal` become our `field-content-wrapper` / `label` and `data-[orientation=horizontal]`.
- **ScLabelText** reads the `title` (shadcn's FieldTitle).
- **One field for every control** (2026-11-14, the user: "use scField only"): the separate `scCheckboxField`, `scSwitchField` and `scRadioField` merged into `scField orientation="horizontal"`, as shadcn writes `<Field orientation="horizontal">` round a Checkbox or Switch. The three controls provide `SC_FIELD_CHOICE`; the field reads it (a direct content child) and picks its classes in `computed()` — a grid, the control at the start (written first, the field as wide as its content unless it has a content wrapper) or the end (written last), the description under the label — so a consumer's class still wins. A `label[scField]` takes the label style at normal weight, and dims with a disabled control. Checked against 61 demos, screenshots before and after: the differences are shadcn's Field look (an invalid field's text in red, a disabled one's dimmed).
- **Select in a field**: its label part (`scSelectLabel`) takes the `label` style, and the `field` classes in a field (shadcn's FieldLabel); the select root is `contents` there, so its label and trigger take the field's gap — in line with the field's other labels. (2026-11-27: `scSelectLabel` removed, the user: "label is only inside scField" — the field's `<label scLabel>` names the trigger, as every custom control's.)
- **shadcn's examples ported**: Demo (the Usage: a payment form), Input, Textarea, Select, Slider (one value: our slider has one thumb), Fieldset, Checkbox, Radio, Switch, Choice card, Field group, Responsive, RTL; ours kept: Errors (Signal Forms), Separator.

## Label: restyled

Restyled 2026-11-07: shadcn's Label and FieldLabel in each style, and its two examples (Demo, RTL).

- **The `label` style key**: `label` (Label: `text-sm font-medium leading-none` mostly; `text-xs` lyra, `text-xs/relaxed` mira, sera's uppercase — back to normal case beside a checkbox, radio or switch) and `field` (FieldLabel: the choice card's border, corners, padding, ring, checked tint). Before, our label had FieldLabel's classes only, and no text size of its own.
- **One part**: the field look is added in a field (its context injected) or around one (a content query) — shadcn's Label and FieldLabel are two.
- **Checked tint by `:checked`** (`has-checked:`, mapped from shadcn's `has-data-checked:`): our checkboxes and radios are native inputs.
- **A field inside a label is not a group**: `role="group"` hid the card's texts from its control's name (axe's `label` rule; Chrome named it). `ScField` drops the role inside a label.
- **ScLabelText** keeps its classes: they are shadcn's FieldTitle, for the Field restyle.

## Calendar: restyled

Restyled 2026-11-06 (the parts stay): shadcn's Calendar (react-day-picker) in each style, and its examples.

- **The `calendar` preset key**: the root — padding, `--cell-size` (6 to 8 spacing units) and `--cell-radius` (`radius-md`, `4xl` in maia and luma, `2xl` rhea, 0 sera, none in lyra) — from each style's `calendar.tsx`; the cells, the weekdays, the month and year views (as wide as a week) and the arrows (ghost, a cell square) take them. Today, hover and the range's middle in `muted`, as shadcn's.
- **No background in a card's content or a popover**: `data-slot="card-body"` and `data-slot="popover"` added for it (docs/principles/data-slot-pattern.md).
- **shadcn's examples added**: Demo (the Usage), Basic, Booked dates (`unavailable`), Custom days (a price, bigger cells), Presets and Time (composed in a Card), Week numbers, RTL. Its Caption (month and year dropdowns) is our heading's zoom instead — "Months and years", `startView="month"` (the user, 2026-11-06: dropdowns are hard to use). Its Hijri example is left for later (other calendar systems: docs/todo.md).

## Progress: restyled

Restyled 2026-11-06 (the parts are the 2026-10-29 rewrite's): shadcn's Progress in each style.

- **The `progress` style key**: the track (its height and corners change most: `h-0.5` sera, `h-1` nova, lyra, mira, `h-1.5` vega, `h-2` rhea, `h-3` maia, luma), the label and the value text, from each style's `progress.tsx`. The range is the same everywhere. The circle is ours alone (shadcn has none); its `arc` field gives its ends: square in lyra and sera, whose corners are square (the user, 2026-11-06), round elsewhere.
- **shadcn's examples added**: Demo (the Usage: a bar further along a moment after it appears) and Controlled (on our Slider); the page in the standard sections.

## Resizable

Panels resized by the handles between them (`div[scResizablePanelGroup]`; rewritten and switched 2026-11-06): shadcn's Resizable, on react-resizable-panels — Base UI has none. Its keyboard and screen-reader behaviour is WAI-ARIA's window splitter.

| Library                                                                                                | What to read                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Resizable (`shadcn-reference/presets/*/resizable.tsx`, `apps/v4/examples/base/resizable-*.tsx`) | The handle and its grip per style (only the grip's corners change); Demo, Handle, Vertical, RTL                                                   |
| react-resizable-panels (v4, its README in the reference app's `node_modules`)                          | Group (`orientation`, `defaultLayout`, `onLayoutChanged`), Panel (`defaultSize`, `minSize`, `maxSize`, `collapsible`, `collapsedSize`), Separator |
| WAI-ARIA APG: Window Splitter                                                                          | A focusable separator valued by its primary pane (`aria-valuenow`, `-min`, `-max`, `aria-controls`); arrows, Home, End, Enter                     |

**Taken** (the user's "ok", 2026-11-06):

- **Keyboard and screen readers, which the old one had none of**: a focusable separator named by you, valued by the panel before it; the arrows by 10% (mirrored right to left), Home and End to the limits, Enter shuts or opens a collapsible panel.
- **Sizes in % only**; `collapsible` (shut below half its minimum) and `collapsedSize`; `[(layout)]` in place of `defaultLayout` / `onLayoutChanged`.
- **The grip is a part you write** (`scResizableHandleGrip`), not `withHandle`; the `resizable` style key holds its look.
- **Plain classes for the handle's orientation** (the rule in .claude/CLAUDE.md), a logical hit area (`start-1/2`, `rtl:`).
- Not taken: react-resizable-panels' Grid, separator preview mode, `groupResizeBehavior`, `disabled`, px / rem / vh sizes.

## Separator

A line between sections (`div[scSeparator]`; restyled 2026-11-06): shadcn's Separator, Base UI's. A shadcn component, so no web research: shadcn's reference app and its 5 examples, Base UI's Separator docs.

| Library                                                                                                | What to read                                                            |
| ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| shadcn Separator (`shadcn-reference/presets/*/separator.tsx`, `apps/v4/examples/base/separator-*.tsx`) | The same in all 8 styles: no style key; Demo, List, Menu, Vertical, RTL |
| Base UI Separator (`@base-ui/react/docs`)                                                              | `orientation` only; always `role="separator"`                           |

**Taken:**

- **Base UI's semantics** (the user's "ok", 2026-11-06): always `role="separator"` and `aria-orientation`; the `decorative` input (Radix's, true by default here) is gone. A line that is only decoration gets `aria-hidden="true"` in your markup: the library's 32 uses were gone through — lines under headings, behind "Or continue with", and the docs header's were hidden; section breaks, toolbars and lists kept.

## Skeleton

A placeholder while content loads (`div[scSkeleton]`; restyled 2026-11-06): shadcn's Skeleton. A shadcn component, so no web research: shadcn's reference app and its 7 examples.

| Library                                                                                             | What to read                                                                             |
| --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| shadcn Skeleton (`shadcn-reference/presets/*/skeleton.tsx`, `apps/v4/examples/base/skeleton-*.tsx`) | The look per style (only the corners change); Demo, Avatar, Card, Text, Form, Table, RTL |

**Taken:**

- **The `skeleton` style key**, a string as `kbd`: `animate-pulse bg-muted` and each style's corners (`rounded-md`, `rounded-xl` in maia, `rounded-2xl` in luma and rhea, none in lyra and sera).
- **Still with reduced motion** (`motion-reduce:animate-none`; the user's "ok", 2026-11-06): shadcn's keeps pulsing.
- **`aria-busy` on the region, in the docs**: the skeleton stays empty and silent, as shadcn's.

## Spinner

Something loading (`svg[scSpinner]`; restyled 2026-11-05): shadcn's Spinner. A shadcn component, so no web research: shadcn's reference app, its docs page and 8 examples (2026-11-05).

| Library                                                                                          | What to read                                                                                                                         |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| shadcn Spinner (`shadcn-reference/presets/*/spinner.tsx`, `apps/v4/examples/base/spinner-*.tsx`) | Only the icon changes per style (ours is yours); `role="status"`, `aria-label`; Size, Button, Badge, Input Group, Empty, Custom, RTL |

**Taken:**

- **A named status, read out**: the spinner removes its icon's `aria-hidden` (it hid every spinner from screen readers until 2026-11-05). Named even beside words that say it, as shadcn's (the user's choice: one rule).
- **No style key**: `size-4 animate-spin` in every style.
- **The examples**; Input group's textarea stays enabled (a disabled group dims its words below 4.5:1 — docs/todo.md).

## Button: disabled yet reachable

A disabled button that keeps its focus and hover — so a tooltip can say why (2026-11-06, for Tooltip): `scButton`'s `softDisabled`, with `disabled`. Checked in each library's source or docs.

| Library          | Name                                                               | What it does                                                                                                                         |
| ---------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Angular Aria     | `softDisabled`                                                     | On its widgets (listbox, tabs, toolbar, accordion, tree, grid, menu): disabled items stay focusable; default `true`. No Button part. |
| Base UI          | `focusableWhenDisabled` (Button)                                   | No native `disabled`, `aria-disabled`, focusable, not pressed.                                                                       |
| Angular Material | `disabledInteractive` (MatButton; app-wide in `MAT_BUTTON_CONFIG`) | No native `disabled`, `aria-disabled`, focusable, takes events — its docs name tooltips; your own `aria-disabled` wins (an input).   |

**Taken:** Angular Aria's name (the user, 2026-11-06), default `false`; Base UI's behaviour — we stop the click (capture phase, before your handlers), so you don't have to as with Material. The style's `aria-disabled:pointer-events-none` is undone (`aria-disabled:pointer-events-auto aria-disabled:cursor-not-allowed`, replacing it) so the hover stays.

## Popover

Rich content beside its trigger (`div[scPopoverProvider]`; rewritten and switched 2026-11-06): shadcn's Popover, Base UI's parts and behaviour. A shadcn component, so no web research: Base UI's docs (`@base-ui/react/docs`), shadcn's reference app and its 5 examples.

| Library                                                                                          | What to read                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base UI Popover (`@base-ui/react/docs`)                                                          | Root (`open`, `modal`: `false` / `'trap-focus'` / `true`), Trigger (`openOnHover`, `delay` 300, `closeDelay`), Positioner (side, align, offsets), Popup (`initialFocus`, `finalFocus`), Title, Description, Close; Escape and an outside press close |
| shadcn Popover (`shadcn-reference/presets/*/popover.tsx`, `apps/v4/examples/base/popover-*.tsx`) | The popup (corners, padding, gap, shadow, text), the header, title and description per style; Basic, Demo (a form), Alignments, Form, RTL                                                                                                            |

**Taken:**

- **Each style's look** as the `popover` key (`popup`, `header`, `title`, `description`).
- **Base UI's `modal`, not modal by default** (the old one always trapped focus): focus moves in and back; Tab out of it closes it and goes on from the trigger; `'trap-focus'` and `true` (the page blocked) on demand — `ScFocusTrap` got an off switch for it.
- **A dialog named and described** (`aria-labelledby` its title, `aria-describedby` its description), the trigger's `aria-controls`.
- **`openOnHover`**: Base UI's infotip, a click still opening it.
- **Shared with Tooltip**, not copied: logical sides and the side placed (`utils/overlay-positions`), the hover timing (`ScOpenDelay`).
- **Kept** `origin` (an input group as anchor: the date pickers), `[(open)]`, side, align, offset — the 31 uses switched unchanged.
- **Not** detached triggers, handles, payloads, Viewport, Backdrop, an Arrow (shadcn draws none).

## Preview Card

A preview of a link's destination (`div[scPreviewCardProvider]`; rewritten and switched 2026-11-06): shadcn's Hover Card, Base UI's Preview Card. A shadcn component, so no web research: shadcn's reference app and its 3 examples, Base UI's Preview Card docs.

| Library                                                                                                   | What to read                                                                                                                           |
| --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Hover Card (`shadcn-reference/presets/*/hover-card.tsx`, `apps/v4/examples/base/hover-card-*.tsx`) | The card's look per style; Demo, Sides, RTL                                                                                            |
| Base UI Preview Card (`@base-ui/react/docs`)                                                              | Usage guidelines (a visual preview, not for the keyboard or a screen reader), `delay` / `closeDelay` on the trigger, `data-popup-open` |

**Taken:**

- **Base UI's name, Preview Card** (the user, 2026-11-06; shadcn's is Hover Card): it previews a link's destination, and opens on keyboard focus too — not only on hover.
- **Base UI's accessibility stance**: the link is the only thing to reach; the card has no role, no link to its trigger, takes no focus, and must only repeat what is at the link's destination.
- **The delays on the trigger** (`delay` 600, `closeDelay` 300), as Base UI's; hover after the delay, keyboard focus at once; Escape, blur and a press outside close it; a touch only follows the link.
- **The trigger on `a` or `button`** (the user's "ok", 2026-11-06): Base UI renders a link, shadcn's examples a link-styled button.
- **Left out**: detached triggers (`handle`, `payload`), Viewport, Arrow, Backdrop — shadcn uses none.
- **Shared with Tooltip and Popover**: the hover timing (`ScOpenDelay`) and the sides (`physicalSide`, `placedSide`, logical `inline-start` / `inline-end`).
- **Base UI's example as "In text"**: a link in a sentence, a picture and a summary in the card.

## Drawer

A panel at the edge of the screen that a swipe dismisses (`div[scDrawerProvider]`; rewritten and switched 2026-11-06): shadcn's Drawer, Base UI's Drawer. A shadcn component, so no web research: shadcn's reference app and its examples, Base UI's Drawer docs.

| Library                                                                                       | What to read                                                                                                                                                                              |
| --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Drawer (`shadcn-reference/presets/*/drawer.tsx`, `apps/v4/examples/base/drawer-*.tsx`) | The panel's look by swipe direction, the swipe handle's bar, header, footer, title, description per style; Demo, Sides, Swipe handle, Snap points, Nested, Non-modal, Dialog (responsive) |
| Base UI Drawer (`@base-ui/react/docs`)                                                        | `swipeDirection`, `snapPoints` / `snapPoint`, `modal` (`true`, `'trap-focus'`, `false`), `disablePointerDismissal`, nested drawers, `data-swipe-ignore`                                   |

**Taken:**

- **Base UI's API**: `swipeDirection` (physical, down by default) plus our `inline-start` / `inline-end`; `snapPoints` (fractions of the screen or pixels) and `[(snapPoint)]`; `modal`; `disablePointerDismissal`; `data-swipe-ignore`.
- **Mechanics in the part, look in the style**: the `drawer` style key keeps colours, corners and borders by `data-swipe-direction`, an inset and the handle's bar; the part sets the panel's transform while dragged — Base UI's CSS variables (`--drawer-swipe-movement-*`, `--stack-*`) aren't recreated.
- **Swiping** (the user's "ok", 2026-11-06): a mouse by the handle or the panel's edges (text stays selectable), a finger or a pen from anywhere but a field; it closes past half its size or on a flick, otherwise settles back or rests at the nearest snap point.
- **A simple stack** (the user's choice): the drawer behind scales to 95% and dims; Base UI's peek and height matching aren't copied.
- **The handle on a button** moves to the next snap point: snap points reachable from the keyboard.
- **Responsive as composition** (the user's choice): a Dialog on wide screens, a Drawer on phones, in the demo — no responsive mode in the library.
- **Angular's animations** (`animate.enter` / `animate.leave`, tw-animate's `slide-in-from-*` / `slide-out-to-*`); a swipe's leave starts where it was let go.

## Sheet

A dialog at the edge of the screen (`div[scSheetProvider]`; rewritten and switched 2026-11-06): shadcn's Sheet, Base UI's Dialog. A shadcn component, so no web research: shadcn's reference app and its 4 examples, Base UI's Dialog docs.

| Library                                                                                    | What to read                                                                                                                               |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| shadcn Sheet (`shadcn-reference/presets/*/sheet.tsx`, `apps/v4/examples/base/sheet-*.tsx`) | The panel by side, its ✕'s place, header, footer, title, description per style; the backdrop as Dialog's; Demo, Side, No close button, RTL |
| Base UI Dialog (`@base-ui/react/docs`)                                                     | Modal: focus trapped and returned, Escape, a press outside; named by its Title, described by its Description                               |

**Taken:**

- **Sheet keeps its own parts** (the user, 2026-11-06: not Dialog's parts with a sheet panel) and **its own `sheet` style key** per style; the backdrop is the shared `backdrop` key (the same as Dialog's in every style).
- **Angular's animations** (`animate.enter` / `animate.leave`, tw-animate): shadcn's starting and ending states become each side's `slide-in-from-*-10` / `slide-out-to-*-10` — the rule in .claude/CLAUDE.md (an `sc-leaving` class keeping shadcn's transitions was tried and dropped).
- **The ✕ is yours** (`scSheetClose`, the style's button), placed by the panel (`[&>[data-slot=sheet-close]]:…`); shadcn's content draws it (`showCloseButton`).
- **Logical sides** (`inline-start`, `inline-end`), the helpers shared with Tooltip and Popover; `dir` and `lang` carried from where it opened (as Dialog).
- **Title and description register their ids**: a sheet without a title (the Sidebar's on phones) isn't labelled by nothing.

## Tooltip

A short label on hover or keyboard focus (`div[scTooltipProvider]`; rewritten and switched 2026-11-06): shadcn's Tooltip, Base UI's parts and behaviour. A shadcn component, so no web research: Base UI's docs (`@base-ui/react/docs`), shadcn's reference app and its 5 examples, the APG tooltip pattern.

| Library                                                                                          | What to read                                                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base UI Tooltip (`@base-ui/react/docs`)                                                          | Provider (`delay`, `closeDelay`, `timeout`: a warm group), Root (`open`, `disabled`, `disableHoverablePopup`), Trigger (`delay` 600, `closeOnClick`), Positioner (side, align, offsets, flips), Popup, Arrow; not on touch; the trigger must be named |
| shadcn Tooltip (`shadcn-reference/presets/*/tooltip.tsx`, `apps/v4/examples/base/tooltip-*.tsx`) | The popup's corners per style, its arrow, room for a `kbd`; Sides, Keyboard, Disabled (a span round a disabled button), RTL                                                                                                                           |
| APG Tooltip pattern                                                                              | `role="tooltip"`, the trigger `aria-describedby` it while shown; Escape closes                                                                                                                                                                        |

**Taken:**

- **Base UI's parts** as directives on your markup (provider, trigger, portal, tooltip, arrow, group) — the content is yours (text, `kbd`); the old string Tooltip is gone (45 uses moved).
- **Its behaviour**: delay 600 (shadcn's provider: 0), focus opens at once, close on click and Escape, hoverable (WCAG 1.4.13), not on touch, a warm group that also closes the one before.
- **APG's description**: `aria-describedby` while open.
- **A disabled button explained**: `scButton`'s `softDisabled` (Button: disabled yet reachable, below), not shadcn's span (mouse only).
- **The arrow your part**; the `data-slot` is `tooltip` (Kbd's style reads it).
- **Not** `trackCursorAxis`, detached handles, payloads, multiple triggers. The sidebar keeps a text `tooltip` of its own (docs/todo.md).

## Control Group

An input or a select joined with its buttons (`div[scControlGroup]`): shadcn's Button Group, renamed for what it is for (the user, 2026-10-30: it is only useful when inputs or selects mix with buttons; buttons alone are on the Button page). A shadcn component, so no web research: Base UI and shadcn's reference app (2026-10-30).

| Library                                                                   | What to read                                                                                                                             |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn Button Group (`shadcn-reference/presets/*/button-group.tsx`, docs) | `div role="group"`, named by `aria-label`; Tab to each button; text (`render` as a label) and a separator (its Separator); eight looks   |
| Base UI (`@base-ui/react/docs`)                                           | No button group. Its Toolbar is the other model — one tab stop, arrow keys between items — and its Toggle Group, for buttons that toggle |

**Taken:**

- **shadcn's model**: a plain group, Tab to each button — not Base UI's Toolbar (arrow keys), which is a component of its own. The page says when to use a Toggle Group or a Toolbar instead, as shadcn's "ButtonGroup vs ToggleGroup".
- **Each style's look**, from its own `button-group.tsx`; the text on a `label` too, for shadcn's `render={<Label />}`.

## Tree Table

Tree rows in the Data Table (`ui/data-table`), the user's choice over a
component of its own: TanStack's expanding feature builds the tree, our parts
show it.

| Library                                                                             | What to read                                                                                         |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [WAI-ARIA treegrid](https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/)             | The keyboard and the row attributes (`aria-level`, `aria-posinset`, `aria-setsize`, `aria-expanded`) |
| [TanStack Table: expanding](https://tanstack.com/table/latest/docs/guide/expanding) | `getSubRows`, `filterFromLeafRows`, `paginateExpandedRows`; its examples' checkbox states            |
| AG Grid, MUI X Data Grid ("tree data")                                              | The same idea as ours: a mode of the grid, the first column grouping                                 |

**Taken:**

- **The name "Tree Table"** (the user's choice); parts keep the Data
  Table's prefix (`scDataTableTreeGrid`, `scDataTableExpand`…).
- **The full treegrid keyboard** (the user's choice): rows are one tab stop;
  ↑/↓, → open or go in, ← close or go up (mirrored in RTL), Home/End, Enter,
  Space selects.
- **A parent half-ticked** while only some of its children are selected,
  selected itself or not — as TanStack's examples.

**Open — to follow them later:**

- **Children loaded on opening**: a row's children fetched when it opens.
- **Cell focus** inside a row (the treegrid pattern's cell navigation): rows
  only, for now.

## Gantt

Researched 2026-10-29 (weekly npm downloads, Gantt-specific libraries;
Mermaid and Highcharts draw Gantts among many charts and are left aside).

| Library                                                           | Weekly | What to read                                                                                                                                      |
| ----------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Frappe Gantt](https://github.com/frappe/gantt)                   | 277k   | Task `{ id, name, start, end, progress, dependencies }`; view modes Day/Week/Month/Year; drag, resize and progress with `snap_at`; `readonly*`    |
| [SVAR Gantt](https://docs.svar.dev/react/gantt/overview)          | 126k   | Task, summary and milestone; four link types; the task grid beside the chart (tree, sorting); zoom by scales; weekends and holidays; hotkeys      |
| [gantt-task-react](https://github.com/MaTeMaTuK/gantt-task-react) | 67k    | `task` / `milestone` / `project` (collapsible); `onDateChange` / `onProgressChange` that can refuse the change; RTL                               |
| dhtmlx-gantt                                                      | 52k    | The classic feature set (the free edition is GPL)                                                                                                 |
| [Kibo UI Gantt](https://www.kibo-ui.com/components/gantt)         | —      | shadcn-style parts: provider, sidebar, timeline, feature rows, markers, today; `range` daily/monthly/quarterly + `zoom`; no keyboard for its bars |
| @worktile/gantt                                                   | 8k     | The Angular one: day to year views, groups, children, links, drag                                                                                 |

None documents an accessible Gantt: no ARIA pattern exists for one, and
none gives the bars a keyboard (Kibo's drag is mouse only).

**Taken** (built 2026-10-29, `@semantic-components/ui/gantt`; removed 2026-11-25 — the user didn't like it; this research is for a new one):

- **A timeline column for the Data Table**, its own entry (the user's
  choice): the task list is the tree grid, as SVAR's grid beside the chart.
- **Frappe's task** (`start`, `end`, `progress`, `dependencies`) and
  snapping a day at a time; **SVAR's** task, summary and milestone;
  **gantt-task-react's** changes the app may refuse (here: proposals,
  `dateChange` / `progressChange`).
- **Kibo's** parts and markers; its `range` became `scale` (day, week, month).
- **Ours**: Alt+arrows on a row, dates read out and announced.

**Open — to follow them later:** link types other than finish-to-start,
moving the followers, drawing links or tasks by drag.

## Media Player

Rewritten 2026-11-22 from the Video Player: the name, `<audio>` too, loop and the speed keys after Dice UI's Media Player; the layout after Vidstack and Media Chrome.

| Library                                      | What to read                                                                                                                                                                                                                                                                                                                                                   |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Vidstack](https://vidstack.io)              | The default layout ([docs](https://vidstack.io/docs/player/components/layouts/default-layout/), [source](https://github.com/vidstack/player/blob/main/packages/vidstack/src/elements/define/layouts/default/video-layout.ts)); when the controls show and hide ([source](https://github.com/vidstack/player/blob/main/packages/vidstack/src/core/controls.ts)) |
| [Media Chrome](https://www.media-chrome.org) | [Responsive controls](https://www.media-chrome.org/docs/en/responsive-controls); [autohide](https://www.media-chrome.org/docs/en/components/media-controller)                                                                                                                                                                                                  |

**Taken:**

- **A small layout below 576px of the player's width** (Vidstack's breakpoint; Tailwind's `@xl` container size): play in the middle (a `scMediaPlayerPlay` outside the controls), time, captions and fullscreen in the bar, the seek bar at the bottom edge. Out of it: the skips, mute, the volume slider, picture-in-picture. The parts do it themselves, with no layout parts (Top, Center, Bar, Progress were the Video Player's).
- **A medium step** (Media Chrome's medium layout): below 672px the speeds and loop go first.
- **Dice UI's** loop (`R`), speed keys (`<` / `>`), picture-in-picture key (`P`), `<audio>` in the same player.
- **Before the first play** (Vidstack's start duration): the poster, play and the length only (the length is your markup: `@if (!player.started())`); the controls from the first play on.
- **The controls hide only while playing,** after a rest; paused, they stay (both).
- **On a touch screen, a tap on the playing video shows or hides the controls** — it doesn't pause (Vidstack, and the phones' own players).
- **Ended: Replay** in place of Play.

**Open — to follow them later:**

- **A settings menu** (Vidstack's, top bar of the small layout): the speeds — and captions, quality — in a menu, so a small player keeps them.
- **Volume as a pop-up** on the mute button (Vidstack), instead of a slider in the bar.
- **The hide delay: 2 s** (both); ours is 2.5 s.
- **Keep the controls while the pointer rests on them** (Media Chrome: not hidden while hovered); ours hide unless one has focus.
- **Hide when the pointer leaves the player** — an option in Vidstack (`hideOnMouseLeave`, off by default).
