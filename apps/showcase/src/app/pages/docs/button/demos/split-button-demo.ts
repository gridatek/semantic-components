import { Component, ViewEncapsulation } from '@angular/core';
import { ScButton, ScControlGroup, ScSeparator } from '@semantic-components/ui';
import { SiPlusIcon } from '@semantic-icons/lucide-icons';

@Component({
  selector: 'app-split-button-demo',
  imports: [ScButton, ScControlGroup, ScSeparator, SiPlusIcon],
  template: `
    <div scControlGroup aria-label="Split button">
      <button scButton variant="secondary">Button</button>
      <div scSeparator orientation="vertical"></div>
      <button scButton variant="secondary" size="icon">
        <svg siPlusIcon></svg>
        <span class="sr-only">Add</span>
      </button>
    </div>
  `,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class SplitButtonDemo {}
