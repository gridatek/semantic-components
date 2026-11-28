import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { TooltipKbdDemo } from './tooltip-kbd-demo';

@Component({
  selector: 'app-tooltip-kbd-demo-container',
  imports: [DemoContainer, TooltipKbdDemo],
  template: `
    <app-demo-container
      title="Tooltip"
      demoUrl="/demos/kbd/tooltip-kbd-demo"
      [code]="code"
    >
      <app-tooltip-kbd-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class TooltipKbdDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import {
  ScButton,
  ScControlGroup,
  ScKbd,
  ScTooltip,
  ScTooltipPortal,
  ScTooltipProvider,
  ScTooltipTrigger,
} from '@semantic-components/ui';

/** A key in a tooltip, after its words; each button says its shortcut with aria-keyshortcuts. */
@Component({
  selector: 'app-tooltip-kbd-demo',
  imports: [
    ScButton,
    ScControlGroup,
    ScKbd,
    ScTooltip,
    ScTooltipPortal,
    ScTooltipProvider,
    ScTooltipTrigger,
  ],
  template: \`
    <div scControlGroup aria-label="Document">
      <div scTooltipProvider>
        <button
          scButton
          scTooltipTrigger
          variant="outline"
          size="sm"
          aria-keyshortcuts="S"
        >
          Save
        </button>
        <ng-template scTooltipPortal>
          <div scTooltip>Save Changes <kbd scKbd>S</kbd></div>
        </ng-template>
      </div>
      <div scTooltipProvider>
        <button
          scButton
          scTooltipTrigger
          variant="outline"
          size="sm"
          aria-keyshortcuts="Control+P"
        >
          Print
        </button>
        <ng-template scTooltipPortal>
          <div scTooltip>Print Document <kbd scKbd>Ctrl + P</kbd></div>
        </ng-template>
      </div>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class TooltipKbdDemo {}`;
}
