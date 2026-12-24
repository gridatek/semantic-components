# Field

A flexible field composition system for building accessible forms with labels, descriptions, errors, and various layout orientations.

In the look of the app's style (`field` key: each part's spacing and text, shadcn's in each of the eight styles — lyra and mira smaller, sera's legends and titles uppercase). The orientation layouts are the same in every style and stay in `scField`.

## Components

- `ScField` - Main field wrapper with orientation support
- `ScFieldset` - Fieldset container for grouping related fields
- `ScLegend` - Legend element for fieldsets
- `ScFieldGroup` - Container for multiple fields
- `ScFieldContentWrapper` - The title and description beside a control, grouped (shadcn's FieldContent)
- `ScFieldLabel` - Label element
- `ScFieldTitle` - Alternative title element (non-label)
- `ScFieldDescription` - Description/help text
- `ScFieldSeparator` - Visual separator with optional content
- `ScFieldErrors` - Auto-renders validation errors from `FormField` state

## Features

- **Three orientation modes**: vertical, horizontal, and responsive
- **Flexible composition**: Mix and match components as needed
- **Error handling**: Display single or multiple validation errors
- **Disabled state**: Automatically propagates to child components
- **Invalid state**: Visual feedback for validation errors
- **Container queries**: Responsive layout using `@container` queries
- **Separator with content**: Optional text in separators

## Usage

### Basic Vertical Field

```typescript
import { Component } from '@angular/core';
import { ScField, ScFieldLabel, ScFieldDescription } from '@semantic-components/ui';

@Component({
  template: `
    <div scField>
      <label scFieldLabel for="email">Email</label>
      <input id="email" type="email" />
      <p scFieldDescription>We'll never share your email.</p>
    </div>
  `,
})
```

### Horizontal Layout

```typescript
@Component({
  template: `
    <div scField [orientation]="'horizontal'">
      <label scFieldLabel for="username">Username</label>
      <input id="username" type="text" />
    </div>
  `,
})
```

### Responsive Layout

```typescript
@Component({
  template: `
    <div scField [orientation]="'responsive'">
      <label scFieldLabel for="name">Name</label>
      <div scFieldContentWrapper>
        <input id="name" type="text" />
        <p scFieldDescription>Enter your full name.</p>
      </div>
    </div>
  `,
})
```

### With Validation Errors

`ScFieldErrors` automatically reads errors from the parent `ScField`'s `FormField` directive. It renders when the field is touched and invalid.

```typescript
import { Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { ScField, ScFieldErrors, ScLabel } from '@semantic-components/ui';
import { ScInput } from '@semantic-components/ui';

@Component({
  imports: [FormField, ScField, ScFieldErrors, ScInput, ScLabel],
  template: `
    <div scField>
      <label scLabel>Password</label>
      <input scInput type="password" [formField]="passwordForm.password" placeholder="Enter password" />
      <div scFieldErrors></div>
    </div>
  `,
})
export class MyComponent {
  readonly formModel = signal({ password: '' });
  readonly passwordForm = form(this.formModel, (s) => {
    required(s.password, { message: 'Password is required' });
  });
}
```

- **Single error**: renders as plain text
- **Multiple errors**: renders as a `<ul>` list with `list-disc` styling
- **No errors**: hidden via `[hidden]`

### Field Groups

```typescript
@Component({
  template: `
    <div scFieldGroup>
      <div scField>
        <label scFieldLabel for="firstName">First Name</label>
        <input id="firstName" type="text" />
      </div>

      <div scField>
        <label scFieldLabel for="lastName">Last Name</label>
        <input id="lastName" type="text" />
      </div>
    </div>
  `,
})
```

### FieldSet with Legend

```typescript
@Component({
  template: `
    <fieldset scFieldset>
      <legend scLegend>Personal Information</legend>

      <div scFieldGroup>
        <div scField>
          <label scFieldLabel for="name">Name</label>
          <input id="name" type="text" />
        </div>

        <div scField>
          <label scFieldLabel for="email">Email</label>
          <input id="email" type="email" />
        </div>
      </div>
    </fieldset>
  `,
})
```

### Field Separator

```typescript
@Component({
  template: `
    <div scFieldGroup>
      <div scField>
        <label scFieldLabel for="email">Email</label>
        <input id="email" type="email" />
      </div>

      <div scFieldSeparator>or</div>

      <div scField>
        <label scFieldLabel for="phone">Phone</label>
        <input id="phone" type="tel" />
      </div>
    </div>
  `,
})
```

### Disabled State

```typescript
@Component({
  template: `
    <div scField [disabled]="true">
      <label scFieldLabel for="readonly">Read-only Field</label>
      <input id="readonly" type="text" disabled />
      <p scFieldDescription>This field is disabled.</p>
    </div>
  `,
})
```

## Inputs & Outputs

### ScField

| Input         | Type                                         | Default      | Description               |
| ------------- | -------------------------------------------- | ------------ | ------------------------- |
| `orientation` | `'vertical' \| 'horizontal' \| 'responsive'` | `'vertical'` | Layout orientation        |
| `invalid`     | `boolean`                                    | `false`      | Whether field has errors  |
| `disabled`    | `boolean`                                    | `false`      | Whether field is disabled |
| `class`       | `string`                                     | `''`         | Additional CSS classes    |

### ScLegend

| Input     | Type                  | Default    | Description            |
| --------- | --------------------- | ---------- | ---------------------- |
| `variant` | `'legend' \| 'label'` | `'legend'` | Visual variant         |
| `class`   | `string`              | `''`       | Additional CSS classes |

### ScFieldErrors

Automatically reads errors from the parent `ScField`'s `FormField`. No inputs required for error data.

| Input         | Type     | Default    | Description              |
| ------------- | -------- | ---------- | ------------------------ |
| `class`       | `string` | `''`       | Additional CSS classes   |
| `id`          | `string` | `''`       | Override generated ID    |
| `aria-live`   | `string` | `'polite'` | Live region announcement |
| `aria-atomic` | `string` | `'true'`   | Announce region as whole |

### Other Components

All other components (`ScFieldset`, `ScFieldGroup`, `ScFieldContentWrapper`, `ScFieldLabel`, `ScFieldTitle`, `ScFieldDescription`, `ScFieldSeparator`) accept a `class` input for additional styling.

## Layout Orientations

### Vertical (Default)

Fields stack vertically with labels above inputs:

```
[Label]
[Input]
[Description]
```

### Horizontal

Labels and inputs on the same line:

```
[Label] [Input]
```

A field holds a control and its text: a checkbox with no text (a table row's) needs none — it stands alone, named by `aria-label` (a `label` field with no text is an empty form label). Around a checkbox, a radio or a switch (they tell the field, `SC_FIELD_CHOICE`), a grid: the control first, it is at the start; last, at the end. The description goes under the label, no wrapper needed. A `label` holding its control and text is a field too — the whole line clicks, its text in the label's look, dimmed with a disabled control:

```html
<label scField orientation="horizontal">
  <input scCheckbox [formField]="form.terms" />
  Accept terms and conditions
</label>

<div scField orientation="horizontal">
  <input scCheckbox id="terms" [formField]="form.terms" />
  <label scLabel for="terms">Accept terms and conditions</label>
  <p scFieldDescription>You agree to our terms of service.</p>
</div>

<label scField orientation="horizontal">
  <p scLabelText>Marketing emails</p>
  <p scFieldDescription>Receive emails about new products.</p>
  <input scSwitch [(checked)]="marketing" />
</label>
```

```
[x] Label            Label          [switch]
    Description      Description
```

Inside a `label[scLabel]`, a field is a choice card: the label is its parent, the whole card picks, bordered and tinted when checked (the label style's `field` key). The field then has no `role="group"` — it is the label's control and texts:

```html
<label scLabel>
  <div scField orientation="horizontal">
    <div scFieldContentWrapper>
      <div scFieldTitle>Enable notifications</div>
      <p scFieldDescription>You can enable or disable notifications at any time.</p>
    </div>
    <input scCheckbox />
  </div>
</label>
```

This replaces the separate checkbox, radio and switch fields (merged 2026-11-14).

### Responsive

Vertical on mobile, horizontal on larger screens using container queries:

```
Mobile:     Desktop:
[Label]     [Label] [Input]
[Input]
```

## Error Display

The `ScFieldErrors` component automatically handles:

- **No errors**: Component is hidden
- **Single error**: Displays the error message directly
- **Multiple errors**: Displays as a `<ul>` list with disc markers

Errors are automatically read from the parent `ScField`'s `FormField` directive when the field is touched and invalid. The control can stand in a block (`@if`, `@switch`…) and give its place to another: a select for one country, an input for the others, with the same label and errors.

## Accessibility

- Uses `role="group"` for field wrapper — not inside a label (a choice card), where the field is the label's control and its texts name it
- Uses `role="alert"` for error messages
- Supports proper label associations via `for` attribute
- Disabled state uses `data-disabled` attribute
- Invalid state uses `data-invalid` attribute
- Pending state (an async validator — a server call — is running) uses `data-pending` attribute
- Error messages are announced to screen readers

## Styling

Some field components use `data-slot` for CSS-based layout detection by parent/sibling components. `data-slot` is not mandatory — it is only present when another component references it in its styles. See [data-slot-pattern.md](../../../../../../docs/principles/data-slot-pattern.md) for details.

Active data-slots in field components:

- `data-slot="field"` — used by `label.ts`, `checkbox-field.ts`, `radio-field.ts`, `switch-field.ts` for layout detection
- `data-slot="field-group"` — used by `field-group.ts` for nested group gap
- `data-slot="field-content-wrapper"` — used by `field.ts` to adjust alignment
- `data-slot="field-description"` — used by `checkbox-field.ts`, `radio-field.ts`, `switch-field.ts` for bold label and grid positioning
