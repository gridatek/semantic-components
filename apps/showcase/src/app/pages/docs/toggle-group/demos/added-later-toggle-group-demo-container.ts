import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { AddedLaterToggleGroupDemo } from './added-later-toggle-group-demo';

@Component({
  selector: 'app-added-later-toggle-group-demo-container',
  imports: [DemoContainer, AddedLaterToggleGroupDemo],
  template: `
    <app-demo-container
      title="Items added later"
      demoUrl="/demos/toggle-group/added-later-toggle-group-demo"
      [code]="code"
    >
      <app-added-later-toggle-group-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class AddedLaterToggleGroupDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, signal } from '@angular/core';
import {
  ScButton,
  ScToggleGroup,
  ScToggleGroupItem,
} from '@semantic-components/ui';

/** Items that come later, anywhere in the group: the keys follow the page's order. */
@Component({
  selector: 'app-added-later-toggle-group-demo',
  imports: [ScButton, ScToggleGroup, ScToggleGroupItem],
  template: \`
    <div class="flex flex-col items-center gap-4">
      <div
        scToggleGroup
        variant="outline"
        multiple
        aria-label="Text formatting"
        [(value)]="formatting"
      >
        @for (format of formats(); track format) {
          <button scToggleGroupItem [value]="format">{{ format }}</button>
        }
      </div>
      <button
        scButton
        variant="secondary"
        size="sm"
        [disabled]="formats().includes('Bold')"
        (click)="addBold()"
      >
        Add Bold
      </button>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class AddedLaterToggleGroupDemo {
  private readonly formats = signal(['Italic', 'Underline']);
  private readonly formatting = signal<string[]>([]);

  /** Bold, before the others. */
  private addBold(): void {
    this.formats.update((formats) => ['Bold', ...formats]);
  }
}`;
}
