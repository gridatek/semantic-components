import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { IdToastDemo } from './id-toast-demo';

@Component({
  selector: 'app-id-toast-demo-container',
  imports: [DemoContainer, IdToastDemo],
  template: `
    <app-demo-container
      title="Same toast again"
      [code]="code"
      demoUrl="/demos/toast/id-toast-demo"
    >
      <app-id-toast-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class IdToastDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, inject } from '@angular/core';
import { ScButton, ScToaster } from '@semantic-components/ui';

/** Added again with the id of a toast that shows: that toast changes, and its time starts again. */
@Component({
  selector: 'app-id-toast-demo',
  imports: [ScButton],
  template: \`
    <button scButton variant="outline" (click)="add()">Add to cart</button>
  \`,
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
      description: \`\${this.items} \${this.items === 1 ? 'item' : 'items'} in your cart\`,
    });
  }
}`;
}
