import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { SettingsRowSelectDemo } from './settings-row-select-demo';

@Component({
  selector: 'app-settings-row-select-demo-container',
  imports: [DemoContainer, SettingsRowSelectDemo],
  template: `
    <app-demo-container
      title="In a settings row"
      demoUrl="/demos/select/settings-row-select-demo"
      [code]="code"
    >
      <app-settings-row-select-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class SettingsRowSelectDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, signal } from '@angular/core';
import {
  ScItem,
  ScItemActions,
  ScItemBody,
  ScItemDescription,
  ScItemTitle,
  ScSelect,
  ScSelectIcon,
  ScSelectItem,
  ScSelectItemIndicator,
  ScSelectItemText,
  ScSelectList,
  ScSelectPopup,
  ScSelectPortal,
  ScSelectTrigger,
  ScSelectValue,
} from '@semantic-components/ui';
import { SiCheckIcon, SiChevronDownIcon } from '@semantic-icons/lucide-icons';

@Component({
  selector: 'app-settings-row-select-demo',
  imports: [
    ScItem,
    ScItemActions,
    ScItemBody,
    ScItemDescription,
    ScItemTitle,
    ScSelect,
    ScSelectIcon,
    ScSelectItem,
    ScSelectItemIndicator,
    ScSelectItemText,
    ScSelectList,
    ScSelectPopup,
    ScSelectPortal,
    ScSelectTrigger,
    ScSelectValue,
    SiCheckIcon,
    SiChevronDownIcon,
  ],
  template: \`
    <div scItem variant="outline" class="max-w-md">
      <div scItemBody>
        <div scItemTitle id="settings-time-zone">Time zone</div>
        <p scItemDescription id="settings-time-zone-help">
          For dates and reminders.
        </p>
      </div>
      <div scItemActions>
        <div scSelect [(value)]="zone" [items]="zones" class="w-32">
          <button
            scSelectTrigger
            aria-labelledby="settings-time-zone"
            aria-describedby="settings-time-zone-help"
          >
            <span scSelectValue></span>
            <svg scSelectIcon siChevronDownIcon></svg>
          </button>
          <ng-template scSelectPortal>
            <div scSelectPopup>
              <div scSelectList>
                @for (item of zones; track item.value) {
                  <div scSelectItem [value]="item.value">
                    <span scSelectItemText>{{ item.label }}</span>
                    <span scSelectItemIndicator>
                      <svg siCheckIcon></svg>
                    </span>
                  </div>
                }
              </div>
            </div>
          </ng-template>
        </div>
      </div>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class SettingsRowSelectDemo {
  private readonly zones = [
    { value: 'Europe/London', label: 'London' },
    { value: 'America/New_York', label: 'New York' },
    { value: 'Asia/Tokyo', label: 'Tokyo' },
  ];
  private readonly zone = signal('Europe/London');
}`;
}
