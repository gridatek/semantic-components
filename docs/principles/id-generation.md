# ID Generation

This document explains how field components auto-generate IDs and provide them to children, so consumers can compose without manually wiring `id` and `for` attributes.

## The Problem

Connecting a `<label>` to its control requires matching `id` and `for` attributes:

```html
<div scField orientation="horizontal">
  <input scCheckbox id="terms" />
  <label scLabel for="terms">Accept terms</label>
</div>
```

This is tedious, error-prone, and creates maintenance overhead — especially when multiple fields exist on the same page.

## The Solution

Field components auto-generate an ID and share it with their children via the `SC_FIELD` token. Labels read this token automatically. No manual `id` or `for` needed:

```html
<div scField orientation="horizontal">
  <input scCheckbox />
  <label scLabel>Accept terms</label>
</div>
```

The generated DOM:

```html
<div scField orientation="horizontal">
  <input type="checkbox" id="sc-field-0" />
  <label for="sc-field-0">Accept terms</label>
</div>
```

## How It Works

### 1. Field Generates an ID

Each field component generates a unique ID using Angular CDK's `_IdGenerator` and provides it via the `SC_FIELD` token:

```typescript
// field.ts
@Component({
  providers: [{ provide: SC_FIELD, useExisting: ScField }],
})
export class ScField {
  readonly id = input(inject(_IdGenerator).getId('sc-field-'));
}
```

The `id` is an `input()` — it defaults to an auto-generated value but consumers can override it.

### 2. Control Reads the Field's ID

The control (e.g. `ScCheckbox`) injects the field context optionally and uses the field's ID as its default:

```typescript
// checkbox.ts
export class ScCheckbox {
  private readonly field = inject(SC_FIELD, { optional: true });
  private readonly fallbackId = inject(_IdGenerator).getId('sc-checkbox-');

  readonly idInput = input('', { alias: 'id' });

  // Priority: explicit id > field's id > own fallback id
  readonly id = computed(() => this.idInput() || this.field?.id() || this.fallbackId);
}
```

### 3. Label Reads the Field's ID

`ScLabel` injects `SC_FIELD` and automatically sets its `for` attribute:

```typescript
// label.ts
export class ScLabel {
  private readonly field = inject(SC_FIELD, { optional: true });

  readonly forInput = input<string>('', { alias: 'for' });

  private readonly for = computed(() => {
    const forValue = this.forInput() || this.field?.id();
    return forValue || null;
  });
}
```

### The Full Chain

```
ScField
  │
  ├─ generates id: "sc-field-0"
  └─ provides SC_FIELD ─┬─► ScLabel reads SC_FIELD
                        │     └─ sets for="sc-field-0"
                        └─► ScCheckbox reads SC_FIELD
                              └─ sets id="sc-field-0"
```

Both the `<input>` and the `<label>` point to the same ID without any manual wiring.

## ID Resolution Priority

### Control (e.g. ScCheckbox)

| Priority         | Source                             | Example         |
| ---------------- | ---------------------------------- | --------------- |
| 1. Explicit `id` | Consumer sets `id="terms"`         | `terms`         |
| 2. Field's ID    | From parent field component        | `sc-field-0`    |
| 3. Fallback      | Own auto-generated ID (standalone) | `sc-checkbox-1` |

### Label (ScLabel)

| Priority          | Source                      | Example      |
| ----------------- | --------------------------- | ------------ |
| 1. Explicit `for` | Consumer sets `for="terms"` | `terms`      |
| 2. Field's ID     | From `SC_FIELD` token       | `sc-field-0` |

Its own `id`, which names a control that isn't a native element (`aria-labelledby`), is yours — or, in a field, one of its own (`sc-label-0`).

## Consumer Override

Consumers can override the auto-generated ID at the field level:

```html
<div scField orientation="horizontal" id="accept-terms">
  <input scCheckbox />
  <label scLabel>Accept terms</label>
</div>
```

Both the input and label will use `accept-terms`.

Or override at the control level for full manual control:

```html
<div scField orientation="horizontal">
  <input scCheckbox id="my-checkbox" />
  <label scLabel for="my-checkbox">Accept terms</label>
</div>
```

## The SC_FIELD Token

```typescript
// field-context.ts
export interface ScFieldContext {
  id: () => string;
  descriptionIds: WritableSignal<string[]>;
  customControl: WritableSignal<ScFieldCustomControl | null>;
  // …
}

export const SC_FIELD = new InjectionToken<ScFieldContext>('SC_FIELD');
```

`ScField` provides this context to its controls and labels. Apps can also provide `SC_FIELD` with their own implementation of `ScFieldContext`. The library tracks labels for each context, so a custom provider needs no label registry.

A control with parts of its own has a token for them (e.g. `SC_NUMBER_GROUP`).

Every control reads it, so it has a file of its own. Bundlers split code by file: beside `ScField`, a control in an app's first load would bring the field there, and signal forms with it, once a lazy page uses one. The field's index exports whole files (`export *`) for the same reason: an index that names an export stays in the bundle with all it exports. `npx nx check-first-load ui` checks it, in CI too.

## In a New Control

A native control (an `input`, a `select`, a `textarea`) takes the field's ID by default, as `ScCheckbox` above: the label's `for` names it.

Any other (a group, a listbox, a trigger) registers itself with the field, and is named by the field's labels:

```typescript
@Directive({
  selector: 'div[scMyControl]',
  host: { '[attr.id]': 'id()', '[attr.aria-labelledby]': 'labelledBy()' },
})
export class ScMyControl {
  private readonly field = ɵregisterFieldControl({ id: () => this.id() });

  readonly idInput = input('', { alias: 'id' });
  readonly labelledByInput = input('', { alias: 'aria-labelledby' });

  private readonly id = computed(() => this.idInput() || this.field?.id() || null);
  private readonly labelledBy = computed(() => this.labelledByInput() || ɵfieldLabelledBy(this.field));
}
```

`labelFor` gives the ID of a native element in it for the label's `for`, if it has one (a trigger's button, a date's first part).
