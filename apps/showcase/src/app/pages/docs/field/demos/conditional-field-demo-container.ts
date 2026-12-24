import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { ConditionalFieldDemo } from './conditional-field-demo';

@Component({
  selector: 'app-conditional-field-demo-container',
  imports: [DemoContainer, ConditionalFieldDemo],
  template: `
    <app-demo-container
      title="Conditional control"
      [code]="code"
      demoUrl="/demos/field/conditional-field-demo"
    >
      <app-conditional-field-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class ConditionalFieldDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import {
  ScField,
  ScFieldErrors,
  ScFieldGroup,
  ScInput,
  ScLabel,
  ScNativeSelect,
  ScNativeSelectContainer,
  ScNativeSelectIcon,
  ScNativeSelectOption,
} from '@semantic-components/ui';
import { SiChevronDownIcon } from '@semantic-icons/lucide-icons';

/** A control that depends on another: a select for the States, an input elsewhere, in one field with its label and errors. */
@Component({
  selector: 'app-conditional-field-demo',
  imports: [
    FormField,
    ScField,
    ScFieldErrors,
    ScFieldGroup,
    ScInput,
    ScLabel,
    ScNativeSelect,
    ScNativeSelectContainer,
    ScNativeSelectIcon,
    ScNativeSelectOption,
    SiChevronDownIcon,
  ],
  template: \`
    <div scFieldGroup class="w-full max-w-sm">
      <div scField>
        <label scLabel>Country</label>
        <div scNativeSelectContainer class="w-full">
          <select
            scNativeSelect
            [formField]="address.country"
            (change)="address.state().reset('')"
          >
            <option scNativeSelectOption value="US">United States</option>
            <option scNativeSelectOption value="CA">Canada</option>
            <option scNativeSelectOption value="MA">Morocco</option>
          </select>
          <svg siChevronDownIcon scNativeSelectIcon></svg>
        </div>
      </div>
      <div scField>
        <label scLabel>State or region</label>
        @if (address.country().value() === 'US') {
          <div scNativeSelectContainer class="w-full">
            <select scNativeSelect [formField]="address.state">
              <option scNativeSelectOption value="">Select a state</option>
              @for (state of states; track state) {
                <option scNativeSelectOption [value]="state">
                  {{ state }}
                </option>
              }
            </select>
            <svg siChevronDownIcon scNativeSelectIcon></svg>
          </div>
        } @else {
          <input scInput [formField]="address.state" />
        }
        <p scFieldErrors></p>
      </div>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class ConditionalFieldDemo {
  private readonly states = ['California', 'New York', 'Texas', 'Washington'];

  private readonly address = form(
    signal({ country: 'US', state: '' }),
    (path) => {
      required(path.state, { message: 'Enter your state or region.' });
    },
  );
}`;
}
