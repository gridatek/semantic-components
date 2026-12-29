import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { SizesSwitchDemo } from './sizes-switch-demo';

@Component({
  selector: 'app-sizes-switch-demo-container',
  imports: [DemoContainer, SizesSwitchDemo],
  template: `
    <app-demo-container
      title="Sizes"
      demoUrl="/demos/switch/sizes-switch-demo"
      [code]="code"
    >
      <app-sizes-switch-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class SizesSwitchDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import {
  ScField,
  ScFieldGroup,
  ScLabel,
  ScSwitch,
} from '@semantic-components/ui';

/** size: default, or sm. */
@Component({
  selector: 'app-sizes-switch-demo',
  imports: [ScFieldGroup, ScLabel, ScSwitch, ScField],
  template: \`
    <div scFieldGroup class="w-full max-w-40">
      <div scField orientation="horizontal">
        <input scSwitch controlSize="sm" />
        <label scLabel>Small</label>
      </div>
      <div scField orientation="horizontal">
        <input scSwitch controlSize="default" />
        <label scLabel>Default</label>
      </div>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class SizesSwitchDemo {}`;
}
