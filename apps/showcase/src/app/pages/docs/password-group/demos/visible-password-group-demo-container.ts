import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { VisiblePasswordGroupDemo } from './visible-password-group-demo';

@Component({
  selector: 'app-visible-password-group-demo-container',
  imports: [DemoContainer, VisiblePasswordGroupDemo],
  template: `
    <app-demo-container
      title="Shown"
      demoUrl="/demos/password-group/visible-password-group-demo"
      [code]="code"
    >
      <app-visible-password-group-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class VisiblePasswordGroupDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import {
  ScLabel,
  ScPasswordGroup,
  ScPasswordInput,
  ScPasswordToggle,
} from '@semantic-components/ui';
import { SiEyeIcon, SiEyeOffIcon } from '@semantic-icons/lucide-icons';

@Component({
  selector: 'app-visible-password-group-demo',
  imports: [
    FormField,
    ScLabel,
    ScPasswordGroup,
    ScPasswordInput,
    ScPasswordToggle,
    SiEyeIcon,
    SiEyeOffIcon,
  ],
  template: \`
    <div class="grid w-full max-w-sm gap-2">
      <label scLabel for="api-key">API key</label>
      <div scPasswordGroup #password="scPasswordGroup" [(visible)]="visible">
        <input
          scPasswordInput
          id="api-key"
          ignorePasswordManagers
          [formField]="settings.key"
        />
        <button scPasswordToggle>
          @if (password.visible()) {
            <svg siEyeOffIcon></svg>
            <span class="sr-only">Hide key</span>
          } @else {
            <svg siEyeIcon></svg>
            <span class="sr-only">Show key</span>
          }
        </button>
      </div>
    </div>
    <p class="text-muted-foreground text-sm">Shown: {{ visible() }}</p>
  \`,
  host: { class: 'flex w-full flex-col items-center gap-4' },
  encapsulation: ViewEncapsulation.None,
})
export class VisiblePasswordGroupDemo {
  private readonly visible = signal(true);
  private readonly settings = form(signal({ key: 'sk-4f9c2e7a1b8d' }));
}`;
}
