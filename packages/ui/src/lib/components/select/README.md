# Select

A choice among a short list of options — a trigger showing the value, the options in a popup below it. In the look of the app's style, with Signal Forms. For a long list to filter, use a Combobox; for several values, a Multiselect.

## Usage

```html
<div scField class="w-48">
  <label scLabel>Theme</label>
  <div scSelect [formField]="form.theme" [items]="themes">
    <button scSelectTrigger>
      <span scSelectValue placeholder="Select a theme"></span>
      <svg scSelectIcon siChevronDownIcon></svg>
    </button>
    <ng-template scSelectPortal>
      <div scSelectPopup>
        <div scSelectList>
          <div scSelectGroup>
            @for (item of themes; track item.value) {
            <div scSelectItem [value]="item.value">
              <span scSelectItemText>{{ item.label }}</span>
              <span scSelectItemIndicator><svg siCheckIcon></svg></span>
            </div>
            }
          </div>
        </div>
      </div>
    </ng-template>
  </div>
</div>
```

## Anatomy

Base UI's parts, each a directive on your element:

```html
<div scSelect>
  <button scSelectTrigger>
    <span scSelectValue></span>
    <svg scSelectIcon></svg>
  </button>
  <ng-template scSelectPortal>
    <div scSelectPopup>
      <div scSelectScrollUpButton><svg></svg></div>
      <div scSelectList>
        <div scSelectGroup>
          <div scSelectGroupLabel></div>
          <div scSelectItem>
            <span scSelectItemText></span>
            <span scSelectItemIndicator><svg></svg></span>
          </div>
        </div>
        <div scSelectSeparator></div>
      </div>
      <div scSelectScrollDownButton><svg></svg></div>
    </div>
  </ng-template>
</div>
```

The root sets the width — its content's by default, or yours (`class="w-48"`); the trigger fills it and the list matches the trigger. In a field it is `display: contents`: the field sets the width, and its label sits above the trigger. It needs a name: its field's label (`<label scLabel>`, before it in the `scField`), or, outside a field, `aria-labelledby` on the trigger with the id of a text on the page (a settings row's title), or `aria-label` where no text names it. Both name the list too; in a field, `aria-labelledby` replaces its label's name. An `aria-describedby` on the trigger describes it (that row's help text); in a field, it replaces the field's description and errors. The trigger is a native `<button>`: the label ties to it by `for` (the trigger takes the field's id) and names the trigger and the list (`aria-labelledby`); a click on it focuses the trigger without opening the list.

## Positioning

The popup opens below the trigger, which stays in sight — above it when there is no room below — and is as wide as the trigger. In right to left it lines up with the trigger's right edge. The list is as wide as the trigger; for another width, a class on the popup (`<div scSelectPopup class="min-w-36">`: at least 144px, wider than a narrow trigger).

## Keyboard

Focus stays on the trigger (APG select-only combobox). Enter, Space or the arrow keys open the list; the arrows, Home and End move through it; Enter or Space selects; Escape closes. A letter, open or closed, goes to the first option starting with it (an option's `label`, or its text).

## Signal Forms

`[formField]` on the root: `required` (`aria-required`), invalid once touched (`aria-invalid`), `disabled`, `readonly`. Touched when focus leaves the trigger; choosing in the list doesn't move it. Without a form, `invalid` needs `touched` too. In a `scField`, the label names the trigger and the errors are read with it.

## API reference

| Part                                                 | Selector                      | Inputs                                                                                                                                                                                                                            |
| ---------------------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ScSelect`                                           | `div[scSelect]`               | `value` (`[formField]` or `[(value)]`; any type — a string, a number, an object; `''` or `null`: none), `items` (`{ value, label }[]`: labels before it opens), `disabled`, `readonly`, `required`, `invalid`, `touched`, `class` |
| `ScSelectTrigger`                                    | `button[scSelectTrigger]`     | `size` (`'default'` 32px, `'sm'` 28px), `id`, `aria-labelledby`, `aria-describedby`, `class`. A native button (`type="button"`). In a field it takes the field's id, label, description and errors.                               |
| `ScSelectValue`                                      | `span[scSelectValue]`         | `placeholder`, `class` — its content, if any, shows the value your way                                                                                                                                                            |
| `ScSelectIcon`                                       | `svg[scSelectIcon]`           | `class` — flips while the list is open                                                                                                                                                                                            |
| `ScSelectPortal`                                     | `ng-template[scSelectPortal]` | —                                                                                                                                                                                                                                 |
| `ScSelectPopup`                                      | `div[scSelectPopup]`          | `class` — the scroll container                                                                                                                                                                                                    |
| `ScSelectScrollUpButton`, `ScSelectScrollDownButton` | `div[…]`                      | `class` — shown while there is more; hovering scrolls; `aria-hidden`                                                                                                                                                              |
| `ScSelectList`                                       | `div[scSelectList]`           | `class` — the listbox                                                                                                                                                                                                             |
| `ScSelectGroup`, `ScSelectGroupLabel`                | `div[…]`                      | `class` — a `group` named by its label                                                                                                                                                                                            |
| `ScSelectItem`                                       | `div[scSelectItem]`           | `value`, `label`, `disabled`, `class`                                                                                                                                                                                             |
| `ScSelectItemText`, `ScSelectItemIndicator`          | `span[…]`                     | `class` — the indicator shows on the selected option only                                                                                                                                                                         |
| `ScSelectSeparator`                                  | `div[scSelectSeparator]`      | `class`                                                                                                                                                                                                                           |

Every part's classes are the style's (`injectStyle().select`): shadcn's Select on Radix, in each style. Its parts and behaviour follow Base UI.

`data-slot`: `select` (root) and `select-trigger`, read by the control group and the input group; `select-value`, read by the trigger.

## Left out

- Several values: the Multiselect.
- Base UI's Backdrop and Arrow: shadcn uses neither.

## Known issue

`@angular/aria` forwards keys from the trigger to the list once per render: keys arriving within the same frame are coalesced. Normal typing is unaffected; scripted input or barcode scanners can lose keystrokes.
