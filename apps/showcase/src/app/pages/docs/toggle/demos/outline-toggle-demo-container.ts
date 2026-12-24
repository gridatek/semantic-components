import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { OutlineToggleDemo } from './outline-toggle-demo';

@Component({
  selector: 'app-outline-toggle-demo-container',
  imports: [DemoContainer, OutlineToggleDemo],
  template: `
    <app-demo-container
      title="Outline Variant"
      demoUrl="/demos/toggle/outline-toggle-demo"
      [code]="code"
    >
      <app-outline-toggle-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class OutlineToggleDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, signal } from '@angular/core';
import { ScToggle } from '@semantic-components/ui';
import { SiItalicIcon, SiLetterBIcon } from '@semantic-icons/lucide-icons';

/** variant="outline": a border round it. */
@Component({
  selector: 'app-outline-toggle-demo',
  imports: [ScToggle, SiLetterBIcon, SiItalicIcon],
  template: \`
    <div class="flex flex-wrap items-center gap-2">
      <button scToggle variant="outline" [(pressed)]="italic">
        <svg siItalicIcon></svg>
        Italic
      </button>
      <button scToggle variant="outline" [(pressed)]="bold">
        <svg siLetterBIcon></svg>
        Bold
      </button>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class OutlineToggleDemo {
  private readonly italic = signal(false);
  private readonly bold = signal(false);
}`;
}
