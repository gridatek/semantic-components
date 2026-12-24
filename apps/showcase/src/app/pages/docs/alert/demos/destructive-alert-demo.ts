import { Component, ViewEncapsulation } from '@angular/core';
import {
  ScAlert,
  ScAlertDescription,
  ScAlertTitle,
} from '@semantic-components/ui';
import { SiCircleExclamationPointIcon } from '@semantic-icons/lucide-icons';

@Component({
  selector: 'app-destructive-alert-demo',
  imports: [
    ScAlert,
    ScAlertDescription,
    ScAlertTitle,
    SiCircleExclamationPointIcon,
  ],
  template: `
    <div scAlert variant="destructive" class="max-w-md">
      <svg siCircleExclamationPointIcon></svg>
      <div scAlertTitle>Payment failed</div>
      <div scAlertDescription>
        Your payment could not be processed. Please check your payment method
        and try again.
      </div>
    </div>
  `,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class DestructiveAlertDemo {}
