import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { TypesToastDemo } from './types-toast-demo';

@Component({
  selector: 'app-types-toast-demo-container',
  imports: [DemoContainer, TypesToastDemo],
  template: `
    <app-demo-container
      title="Types"
      [code]="code"
      demoUrl="/demos/toast/types-toast-demo"
    >
      <app-types-toast-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class TypesToastDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, inject } from '@angular/core';
import {
  ScButton,
  type ScToastConfig,
  ScToaster,
} from '@semantic-components/ui';

/** A type for each kind of message: your template gives each its icon. An error can't wait: it is said at once. */
@Component({
  selector: 'app-types-toast-demo',
  imports: [ScButton],
  template: \`
    <div class="flex flex-wrap justify-center gap-2">
      @for (type of types; track type.label) {
        <button scButton variant="outline" (click)="show(type.toast)">
          {{ type.label }}
        </button>
      }
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class TypesToastDemo {
  private readonly toaster = inject(ScToaster);

  private readonly types: { label: string; toast: ScToastConfig }[] = [
    { label: 'Default', toast: { description: 'Event has been created.' } },
    {
      label: 'Success',
      toast: { type: 'success', description: 'Event has been created.' },
    },
    {
      label: 'Info',
      toast: {
        type: 'info',
        description: 'Arrive 10 minutes before the event.',
      },
    },
    {
      label: 'Warning',
      toast: {
        type: 'warning',
        description: 'The event cannot start before 8:00 AM.',
      },
    },
    {
      label: 'Error',
      toast: {
        type: 'error',
        priority: 'high',
        description: 'The event could not be created.',
      },
    },
  ];

  private show(toast: ScToastConfig): void {
    this.toaster.add(toast);
  }
}`;
}
