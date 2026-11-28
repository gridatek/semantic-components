import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { ButtonKbdDemo } from './button-kbd-demo';

@Component({
  selector: 'app-button-kbd-demo-container',
  imports: [DemoContainer, ButtonKbdDemo],
  template: `
    <app-demo-container
      title="In a button"
      demoUrl="/demos/kbd/button-kbd-demo"
      [code]="code"
    >
      <app-button-kbd-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class ButtonKbdDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import { ScButton, ScKbd } from '@semantic-components/ui';

/** A key at a button’s end (data-icon="inline-end": the button’s padding follows). */
@Component({
  selector: 'app-button-kbd-demo',
  imports: [ScButton, ScKbd],
  template: \`
    <button scButton variant="outline">
      Accept
      <kbd scKbd data-icon="inline-end" class="translate-x-0.5">
        ⏎<span class="sr-only"> Enter</span>
      </kbd>
    </button>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class ButtonKbdDemo {}`;
}
