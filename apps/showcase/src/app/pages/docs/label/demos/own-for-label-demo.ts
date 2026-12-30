import { Component, ViewEncapsulation } from '@angular/core';
import {
  ScCombobox,
  ScComboboxList,
  ScComboboxPopup,
  ScComboboxPortal,
  ScComboboxTrigger,
  ScComboboxValue,
  ScField,
  ScInput,
  ScLabel,
  ScSelect,
  ScSelectList,
  ScSelectPopup,
  ScSelectPortal,
  ScSelectTrigger,
} from '@semantic-components/ui';

/**
 * For the tests only (not on the docs page): a field's `id` and its label's
 * `for` written by hand, though the field ties them by itself.
 */
@Component({
  selector: 'app-own-for-label-demo',
  imports: [
    ScCombobox,
    ScComboboxList,
    ScComboboxPopup,
    ScComboboxPortal,
    ScComboboxTrigger,
    ScComboboxValue,
    ScField,
    ScInput,
    ScLabel,
    ScSelect,
    ScSelectList,
    ScSelectPopup,
    ScSelectPortal,
    ScSelectTrigger,
  ],
  template: `
    <div scField id="email">
      <label scLabel for="email">Email</label>
      <input scInput type="email" />
    </div>
    <div scField id="fruit">
      <label scLabel for="fruit">Fruit</label>
      <div scSelect>
        <button scSelectTrigger>Pick</button>
        <ng-template scSelectPortal>
          <div scSelectPopup><div scSelectList></div></div>
        </ng-template>
      </div>
    </div>
    <div scField id="city">
      <label scLabel for="city">City</label>
      <div scCombobox>
        <button scComboboxTrigger>
          <span scComboboxValue placeholder="Pick"></span>
        </button>
        <ng-template scComboboxPortal>
          <div scComboboxPopup><div scComboboxList></div></div>
        </ng-template>
      </div>
    </div>
  `,
  host: { class: 'grid w-full max-w-xs gap-6' },
  encapsulation: ViewEncapsulation.None,
})
export class OwnForLabelDemo {}
