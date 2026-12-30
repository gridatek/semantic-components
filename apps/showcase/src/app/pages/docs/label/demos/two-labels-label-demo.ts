import { Component, ViewEncapsulation } from '@angular/core';
import {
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

/**
 * For the tests only (not on the docs page): each control named by its
 * field's label, with two labels — one with an id of its own.
 */
@Component({
  selector: 'app-two-labels-label-demo',
  imports: [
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
    <div scField>
      <label scLabel id="select-mine">First</label>
      <label scLabel>Second</label>
      <div scSelect>
        <button scSelectTrigger>Pick</button>
        <ng-template scSelectPortal>
          <div scSelectPopup><div scSelectList></div></div>
        </ng-template>
      </div>
    </div>
    <div scField>
      <label scLabel id="combobox-mine">First</label>
      <label scLabel>Second</label>
      <div scCombobox>
        <button scComboboxTrigger>
          <span scComboboxValue placeholder="Pick"></span>
        </button>
        <ng-template scComboboxPortal>
          <div scComboboxPopup><div scComboboxList></div></div>
        </ng-template>
      </div>
    </div>
    <div scField>
      <label scLabel id="file-mine">First</label>
      <label scLabel>Second</label>
      <div scFileInput><button scFileInputTrigger>Browse</button></div>
    </div>
    <div scField>
      <label scLabel id="date-mine">First</label>
      <label scLabel>Second</label>
      <div scDateInput></div>
    </div>
    <div scField>
      <label scLabel id="range-mine">First</label>
      <label scLabel>Second</label>
      <div scDateRangeInput>
        <div scDateInput part="start" aria-label="From"></div>
        <div scDateInput part="end" aria-label="To"></div>
      </div>
    </div>
    <div scField>
      <label scLabel id="otp-mine">First</label>
      <label scLabel>Second</label>
      <div scOtpInput slotLabel="Character {index} of {length}">
        <input scOtpInputSlot />
        <input scOtpInputSlot />
      </div>
    </div>
    <div scField>
      <div scLabel id="slider-mine">First</div>
      <div scLabel>Second</div>
      <div scRangeSlider>
        <input scRangeSliderThumb aria-label="Minimum" />
        <input scRangeSliderThumb aria-label="Maximum" />
      </div>
    </div>
    <div scField>
      <div scLabel id="listbox-mine">First</div>
      <div scLabel>Second</div>
      <div scListbox><div scListboxItem value="a">A</div></div>
    </div>
    <div scField>
      <div scLabel id="segmented-mine">First</div>
      <div scLabel>Second</div>
      <div scSegmentedControl>
        <button scSegmentedControlItem value="a">A</button>
      </div>
    </div>
    <div scField>
      <div scLabel id="token-mine">First</div>
      <div scLabel>Second</div>
      <div scTokenInput><div scTokenInputEditor></div></div>
    </div>
    <div scField>
      <div scLabel id="color-mine">First</div>
      <div scLabel>Second</div>
      <div scColorPicker><input scColorPickerInput aria-label="Hex" /></div>
    </div>
  `,
  host: { class: 'grid w-full max-w-xs gap-6' },
  encapsulation: ViewEncapsulation.None,
})
export class TwoLabelsLabelDemo {}
