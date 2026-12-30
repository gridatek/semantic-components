import { Component, Directive, ViewEncapsulation, signal } from '@angular/core';
import {
  SC_FIELD,
  ScColorPicker,
  ScColorPickerInput,
  ScCombobox,
  ScComboboxList,
  ScComboboxPopup,
  ScComboboxPortal,
  ScComboboxTrigger,
  ScComboboxValue,
  ScDateInput,
  ScDateRangeInput,
  ScField,
  type ScFieldContext,
  ScFileInput,
  ScFileInputTrigger,
  ScInput,
  ScLabel,
  ScListbox,
  ScListboxItem,
  ScOtpInput,
  ScOtpInputSlot,
  ScRangeSlider,
  ScRangeSliderThumb,
  ScSegmentedControl,
  ScSegmentedControlItem,
  ScSelect,
  ScSelectList,
  ScSelectPopup,
  ScSelectPortal,
  ScSelectTrigger,
  ScTokenInput,
  ScTokenInputEditor,
} from '@semantic-components/ui';

@Component({
  selector: 'app-range-start',
  imports: [ScDateInput],
  template: `<div scDateInput part="start" aria-label="From"></div>`,
  encapsulation: ViewEncapsulation.None,
})
class RangeStart {}

/** An app providing the field context from before labels registered themselves. */
@Directive({
  selector: '[appCustomField]',
  providers: [{ provide: SC_FIELD, useExisting: CustomField }],
})
class CustomField implements ScFieldContext {
  readonly id = signal('custom-date');
  readonly descriptionIds = signal<string[]>([]);
  readonly formField = signal(undefined);
  readonly control = signal<unknown>(null);
  readonly customControl: ScFieldContext['customControl'] = signal(null);
}

/**
 * For the tests only (not on the docs page): a label's `for` written by hand,
 * though the field ties them by itself — at the field's `id`, then, for the
 * controls that take one, at an `id` of their own.
 */
@Component({
  selector: 'app-own-for-label-demo',
  imports: [
    CustomField,
    RangeStart,
    ScColorPicker,
    ScColorPickerInput,
    ScCombobox,
    ScComboboxList,
    ScComboboxPopup,
    ScComboboxPortal,
    ScComboboxTrigger,
    ScComboboxValue,
    ScDateInput,
    ScDateRangeInput,
    ScField,
    ScFileInput,
    ScFileInputTrigger,
    ScInput,
    ScLabel,
    ScListbox,
    ScListboxItem,
    ScOtpInput,
    ScOtpInputSlot,
    ScRangeSlider,
    ScRangeSliderThumb,
    ScSegmentedControl,
    ScSegmentedControlItem,
    ScSelect,
    ScSelectList,
    ScSelectPopup,
    ScSelectPortal,
    ScSelectTrigger,
    ScTokenInput,
    ScTokenInputEditor,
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
    <div scField id="proof">
      <label scLabel for="proof">Proof</label>
      <div scFileInput><button scFileInputTrigger>Browse</button></div>
    </div>
    <div scField id="code">
      <label scLabel for="code">Code</label>
      <div scOtpInput slotLabel="Character {index} of {length}">
        <input scOtpInputSlot />
        <input scOtpInputSlot />
      </div>
    </div>
    <div scField id="price">
      <label scLabel for="price">Price</label>
      <div scRangeSlider>
        <input scRangeSliderThumb aria-label="Minimum" />
        <input scRangeSliderThumb aria-label="Maximum" />
      </div>
    </div>
    <div scField id="birthday">
      <label scLabel for="birthday">Birthday</label>
      <div scDateInput></div>
    </div>
    <div scField id="stay">
      <label scLabel for="stay">Stay</label>
      <div scDateRangeInput>
        <div scDateInput part="start" aria-label="From"></div>
        <div scDateInput part="end" aria-label="To"></div>
      </div>
    </div>
    <div scField id="size">
      <div scLabel for="size">Size</div>
      <div scListbox><div scListboxItem value="s">Small</div></div>
    </div>
    <div scField id="plan">
      <div scLabel for="plan">Plan</div>
      <div scSegmentedControl>
        <button scSegmentedControlItem value="pro">Pro</button>
      </div>
    </div>
    <div scField id="tags">
      <div scLabel for="tags">Tags</div>
      <div scTokenInput><div scTokenInputEditor></div></div>
    </div>
    <div scField id="brand">
      <div scLabel for="brand">Brand</div>
      <div scColorPicker><input scColorPickerInput aria-label="Hex" /></div>
    </div>

    <div scField>
      <label scLabel for="own-date">Birthday</label>
      <div scDateInput id="own-date"></div>
    </div>
    <div scField>
      <label scLabel for="own-range">Stay</label>
      <div scDateRangeInput id="own-range">
        <div scDateInput part="start" aria-label="From"></div>
        <div scDateInput part="end" aria-label="To"></div>
      </div>
    </div>
    <div scField>
      <div scLabel for="own-listbox">Size</div>
      <div scListbox id="own-listbox">
        <div scListboxItem value="s">Small</div>
      </div>
    </div>
    <div scField>
      <div scLabel for="own-segmented">Plan</div>
      <div scSegmentedControl id="own-segmented">
        <button scSegmentedControlItem value="pro">Pro</button>
      </div>
    </div>
    <div scField>
      <div scLabel for="own-token">Tags</div>
      <div scTokenInput><div scTokenInputEditor id="own-token"></div></div>
    </div>
    <div scField>
      <label scLabel for="start-first">Booking</label>
      <label scLabel>Dates</label>
      <div scDateRangeInput id="booking">
        <div scDateInput part="start" id="start" aria-label="From"></div>
        <div scDateInput part="end" aria-label="To"></div>
      </div>
    </div>
    <div scField>
      <label scLabel>Trip</label>
      <div scDateRangeInput id="trip">
        <app-range-start />
        <div scDateInput part="end" aria-label="To"></div>
      </div>
    </div>
    <div appCustomField>
      <label scLabel>Renewal</label>
      <div scDateInput></div>
    </div>
  `,
  host: { class: 'grid w-full max-w-xs gap-6' },
  encapsulation: ViewEncapsulation.None,
})
export class OwnForLabelDemo {}
