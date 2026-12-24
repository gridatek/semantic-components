import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { VerticalToolbarDemo } from './vertical-toolbar-demo';

@Component({
  selector: 'app-vertical-toolbar-demo-container',
  imports: [DemoContainer, VerticalToolbarDemo],
  template: `
    <app-demo-container
      title="Vertical"
      demoUrl="/demos/toolbar/vertical-toolbar-demo"
      [code]="code"
    >
      <app-vertical-toolbar-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class VerticalToolbarDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, signal } from '@angular/core';
import {
  ScToggle,
  ScToolbar,
  ScToolbarWidget,
  ScToolbarWidgetGroup,
} from '@semantic-components/ui';
import {
  SiItalicIcon,
  SiLetterBIcon,
  SiUnderlineIcon,
} from '@semantic-icons/lucide-icons';

/** orientation="vertical": stacked; Up and Down move between the widgets. */
@Component({
  selector: 'app-vertical-toolbar-demo',
  imports: [
    ScToggle,
    ScToolbar,
    ScToolbarWidget,
    ScToolbarWidgetGroup,
    SiLetterBIcon,
    SiItalicIcon,
    SiUnderlineIcon,
  ],
  template: \`
    <div scToolbar orientation="vertical" aria-label="Text formatting">
      <div
        scToolbarWidgetGroup
        multiple
        aria-label="Marks"
        class="flex-col"
        [(value)]="marks"
      >
        <button scToolbarWidget scToggle size="sm" value="bold">
          <svg siLetterBIcon></svg>
          <span class="sr-only">Bold</span>
        </button>
        <button scToolbarWidget scToggle size="sm" value="italic">
          <svg siItalicIcon></svg>
          <span class="sr-only">Italic</span>
        </button>
        <button scToolbarWidget scToggle size="sm" value="underline">
          <svg siUnderlineIcon></svg>
          <span class="sr-only">Underline</span>
        </button>
      </div>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class VerticalToolbarDemo {
  private readonly marks = signal(['bold']);
}`;
}
