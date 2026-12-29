import { Component, ViewEncapsulation, inject } from '@angular/core';
import { ScButton, ScToaster } from '@semantic-components/ui';
import { SiCopyIcon } from '@semantic-icons/lucide-icons';

/** anchor: beside an element, out of the stack. One id: clicked again, the same toast. */
@Component({
  selector: 'app-anchored-toast-demo',
  imports: [ScButton, SiCopyIcon],
  template: `
    <button scButton variant="outline" #button (click)="copy(button)">
      <svg siCopyIcon data-icon="inline-start"></svg>
      Copy
    </button>
  `,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class AnchoredToastDemo {
  private readonly toaster = inject(ScToaster);

  private copy(anchor: HTMLElement): void {
    this.toaster.add({
      id: 'copied',
      anchor,
      description: 'Copied',
      timeout: 1500,
    });
  }
}
