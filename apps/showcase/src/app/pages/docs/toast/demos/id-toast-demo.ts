import { Component, ViewEncapsulation, inject } from '@angular/core';
import { ScButton, ScToaster } from '@semantic-components/ui';

/** Added again with the id of a toast that shows: that toast changes, and its time starts again. */
@Component({
  selector: 'app-id-toast-demo',
  imports: [ScButton],
  template: `
    <button scButton variant="outline" (click)="add()">Add to cart</button>
  `,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class IdToastDemo {
  private readonly toaster = inject(ScToaster);
  private items = 0;

  private add(): void {
    this.items++;
    this.toaster.add({
      id: 'cart',
      type: 'success',
      description: `${this.items} ${this.items === 1 ? 'item' : 'items'} in your cart`,
    });
  }
}
