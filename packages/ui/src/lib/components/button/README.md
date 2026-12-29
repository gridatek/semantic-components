# Button

A native button for an action: submit, open, delete. Six variants and eight sizes, in the look of the app's style, with room for icons and a spinner. In a form it submits only when told to; to go somewhere, use a Link.

## Usage

```html
<button scButton>Click me</button>
```

## API

### ScButton — `button[scButton]`

Its classes are the app's style's (`provideSemanticComponents({ preset: { style } })`, from `@semantic-components/styles`; nova by default). Each of the eight styles (nova, vega, maia, lyra, mira, luma, sera, rhea) is shadcn's button in that style, class for class.

| Input          | Type                              | Default     | Description                                    |
| -------------- | --------------------------------- | ----------- | ---------------------------------------------- |
| `variant`      | `ScButtonVariant`                 | `'default'` | Its look                                       |
| `size`         | `ScButtonSize`                    | `'default'` | Its size                                       |
| `type`         | `'button' \| 'submit' \| 'reset'` | `'button'`  | `button` by default: it doesn't submit a form  |
| `disabled`     | `boolean`                         | `false`     | Disabled: not pressed, not in the tab order    |
| `softDisabled` | `boolean`                         | `false`     | With `disabled`: still focusable and hoverable |
| `class`        | `string`                          | `''`        | Additional CSS classes                         |

**Variants:** `default`, `outline`, `secondary`, `ghost`, `destructive`, `link`.

**Sizes:** `xs`, `sm`, `default`, `lg` (24, 28, 32 and 36 px high), and their square icon-only sizes `icon-xs`, `icon-sm`, `icon`, `icon-lg`.

`ScButtonVariants` (`{ variant, size }`) is the type the parts that look like buttons take (`scLink`, `scPaginationLast`…).

## Cursor

Buttons keep the default cursor, as native buttons and Tailwind do: a pointer is for links. To show one on buttons anyway, add to your global styles:

```css
button:not(:disabled) {
  cursor: pointer;
}
```

## Examples

### Size

```html
<button scButton variant="outline" size="sm">Small</button>
<button scButton variant="outline" size="icon-sm">
  <svg siArrowUpRightIcon></svg>
  <span class="sr-only">Submit</span>
</button>
```

### Variants

```html
<button scButton>Button</button>
<button scButton variant="outline">Outline</button>
<button scButton variant="secondary">Secondary</button>
<button scButton variant="ghost">Ghost</button>
<button scButton variant="destructive">Destructive</button>
<button scButton variant="link">Link</button>
```

### Icon

An icon-only button is named by its hidden text (`sr-only`), not `aria-label`:

```html
<button scButton variant="outline" size="icon">
  <svg siCircleFadingArrowUpIcon></svg>
  <span class="sr-only">Upgrade</span>
</button>
```

### With Icon

Mark the icon's side with `data-icon` — `inline-start` or `inline-end` — and the button tightens its padding there. Icons are bare: the button sizes them.

```html
<button scButton variant="outline" size="sm">
  <svg siGitBranchIcon data-icon="inline-start"></svg>
  New Branch
</button>
<button scButton variant="outline" size="sm">
  Fork
  <svg siGitForkIcon data-icon="inline-end"></svg>
</button>
```

### Rounded

```html
<button scButton variant="outline" size="icon" class="rounded-full">
  <svg siArrowUpIcon></svg>
  <span class="sr-only">Scroll to top</span>
</button>
```

### Spinner

A busy button: disabled, with a spinner (`svg[scSpinner]`, named).

```html
<button scButton variant="outline" disabled>
  <svg scSpinner siLoaderCircleIcon data-icon="inline-start" aria-label="Loading"></svg>
  Generating
</button>
```

### Group

Buttons joined with a Control Group (`scControlGroup`, shadcn's Button Group): their inner corners square, one border between.

```html
<div scControlGroup aria-label="Message actions">
  <button scButton variant="outline">Archive</button>
  <button scButton variant="outline">Report</button>
  <button scButton variant="outline">Snooze</button>
</div>
```

- **Vertical Group** — `orientation="vertical"`: stacked.
- **Group Sizes** — the buttons' own `size`, the same for all.
- **Group Separator** — `<div scSeparator orientation="vertical"></div>` between two borderless (secondary) buttons.
- **Split Button** — an action and an icon button, a separator between.
- **Group with Menu**, **Group with Popover** — the second button a menu's or a popover's trigger.

Buttons that toggle a state are a Toggle Group.

### As Link

A link is a link: `a[scLink]` — a link in text by default, a button's look with `variant` and `size`, inherited from the Button (`link` the Button's link variant, `button` the primary one, `outline`, `secondary`, `ghost`, `destructive`). Never a button made to navigate.

```html
<a scLink variant="button" href="/docs/components/link">Go to the Link docs</a>
```

### Disabled

```html
<button scButton disabled>Disabled</button>
```

### Form submit

`type` is `button` by default, so a button in a form doesn't submit it. Say `submit` for the one that does:

```html
<form>
  <button scButton variant="outline">Cancel</button>
  <button scButton type="submit">Save</button>
</form>
```

### RTL

Logical spacing, so `data-icon="inline-start"` is the right side in right to left. Mirror the icons that point along the line yourself (`class="rtl:-scale-x-100"`): only you know which do.

```html
<div dir="rtl" lang="ar">
  <button scButton variant="outline">
    <svg siArrowLeftIcon data-icon="inline-start" class="rtl:-scale-x-100"></svg>
    السابق
  </button>
</div>
```

## Accessibility

- A native `button`: Enter and Space press it, it is in the tab order.
- `disabled` sets the native attribute and `aria-disabled`; a disabled button is skipped by Tab.
- `disabled` with `softDisabled`: no native attribute — `aria-disabled` only. The button stays in the tab order and keeps its hover (a tooltip can say why it is disabled), looks disabled, and nothing presses it (a click, Enter or Space is stopped before your handlers). The same as Angular Aria's `softDisabled` (on its widgets' items), Base UI's `focusableWhenDisabled` and Angular Material's `disabledInteractive`.
- The focus ring shows on keyboard focus (`focus-visible`).
- Icon-only buttons are named by hidden text; every variant meets AA contrast, in light and dark.
