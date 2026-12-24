import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { VerticalToggleGroupDemo } from './vertical-toggle-group-demo';

@Component({
  selector: 'app-vertical-toggle-group-demo-container',
  imports: [DemoContainer, VerticalToggleGroupDemo],
  template: `
    <app-demo-container
      title="Vertical"
      demoUrl="/demos/toggle-group/vertical-toggle-group-demo"
      [code]="code"
    >
      <app-vertical-toggle-group-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class VerticalToggleGroupDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, signal } from '@angular/core';
import { ScToggleGroup, ScToggleGroupItem } from '@semantic-components/ui';
import {
  SiItalicIcon,
  SiLetterBIcon,
  SiUnderlineIcon,
} from '@semantic-icons/lucide-icons';

/** orientation="vertical": stacked; Up and Down move between the items. */
@Component({
  selector: 'app-vertical-toggle-group-demo',
  imports: [
    ScToggleGroup,
    ScToggleGroupItem,
    SiLetterBIcon,
    SiItalicIcon,
    SiUnderlineIcon,
  ],
  template: \`
    <div
      scToggleGroup
      multiple
      orientation="vertical"
      [spacing]="1"
      aria-label="Text formatting"
      [(value)]="formatting"
    >
      <button scToggleGroupItem value="bold">
        <svg siLetterBIcon></svg>
        <span class="sr-only">Bold</span>
      </button>
      <button scToggleGroupItem value="italic">
        <svg siItalicIcon></svg>
        <span class="sr-only">Italic</span>
      </button>
      <button scToggleGroupItem value="underline">
        <svg siUnderlineIcon></svg>
        <span class="sr-only">Underline</span>
      </button>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class VerticalToggleGroupDemo {
  private readonly formatting = signal(['bold', 'italic']);
}`;
}
