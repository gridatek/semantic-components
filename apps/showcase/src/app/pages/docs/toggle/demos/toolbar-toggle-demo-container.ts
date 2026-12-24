import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { ToolbarToggleDemo } from './toolbar-toggle-demo';

@Component({
  selector: 'app-toolbar-toggle-demo-container',
  imports: [DemoContainer, ToolbarToggleDemo],
  template: `
    <app-demo-container
      title="Text Formatting Toolbar"
      demoUrl="/demos/toggle/toolbar-toggle-demo"
      [code]="code"
    >
      <app-toolbar-toggle-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class ToolbarToggleDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, signal } from '@angular/core';
import { ScFrame, ScToggle } from '@semantic-components/ui';
import {
  SiItalicIcon,
  SiLetterBIcon,
  SiStrikethroughIcon,
  SiUnderlineIcon,
} from '@semantic-icons/lucide-icons';

@Component({
  selector: 'app-toolbar-toggle-demo',
  imports: [
    ScFrame,
    ScToggle,
    SiLetterBIcon,
    SiItalicIcon,
    SiUnderlineIcon,
    SiStrikethroughIcon,
  ],
  template: \`
    <div scFrame class="flex items-center gap-1 p-1">
      <button scToggle [(pressed)]="bold">
        <svg siLetterBIcon></svg>
        <span class="sr-only">Toggle bold</span>
      </button>
      <button scToggle [(pressed)]="italic">
        <svg siItalicIcon></svg>
        <span class="sr-only">Toggle italic</span>
      </button>
      <button scToggle [(pressed)]="underline">
        <svg siUnderlineIcon></svg>
        <span class="sr-only">Toggle underline</span>
      </button>
      <button scToggle [(pressed)]="strike">
        <svg siStrikethroughIcon></svg>
        <span class="sr-only">Toggle strikethrough</span>
      </button>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class ToolbarToggleDemo {
  private readonly bold = signal(true);
  private readonly italic = signal(false);
  private readonly underline = signal(false);
  private readonly strike = signal(false);
}`;
}
