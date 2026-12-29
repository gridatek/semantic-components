import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { GhostToolbarDemo } from './ghost-toolbar-demo';

@Component({
  selector: 'app-ghost-toolbar-demo-container',
  imports: [DemoContainer, GhostToolbarDemo],
  template: `
    <app-demo-container
      title="In a box"
      demoUrl="/demos/toolbar/ghost-toolbar-demo"
      [code]="code"
    >
      <app-ghost-toolbar-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class GhostToolbarDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, signal } from '@angular/core';
import {
  ScFrame,
  ScTextarea,
  ScToggle,
  ScToolbar,
  ScToolbarWidget,
  ScToolbarWidgetGroup,
} from '@semantic-components/ui';
import { SiItalicIcon, SiLetterBIcon } from '@semantic-icons/lucide-icons';

/** variant="ghost": no frame of its own, in a box that has one. */
@Component({
  selector: 'app-ghost-toolbar-demo',
  imports: [
    ScFrame,
    ScTextarea,
    ScToggle,
    ScToolbar,
    ScToolbarWidget,
    ScToolbarWidgetGroup,
    SiItalicIcon,
    SiLetterBIcon,
  ],
  template: \`
    <div scFrame class="bg-background w-full max-w-md overflow-hidden">
      <div
        scToolbar
        variant="ghost"
        aria-label="Text formatting"
        class="w-full border-b"
      >
        <div scToolbarWidgetGroup multiple aria-label="Marks" [(value)]="marks">
          <button scToolbarWidget scToggle size="sm" value="bold">
            <svg siLetterBIcon></svg>
            <span class="sr-only">Bold</span>
          </button>
          <button scToolbarWidget scToggle size="sm" value="italic">
            <svg siItalicIcon></svg>
            <span class="sr-only">Italic</span>
          </button>
        </div>
      </div>
      <div class="p-3">
        <textarea
          scTextarea
          aria-label="Note"
          placeholder="Write a note…"
        ></textarea>
      </div>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class GhostToolbarDemo {
  private readonly marks = signal<string[]>([]);
}`;
}
