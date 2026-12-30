import { DOCUMENT } from '@angular/common';
import {
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import type { ScStyleName } from '@semantic-components/styles';
import {
  ScButton,
  ScDialog,
  ScDialogClose,
  ScDialogDescription,
  ScDialogHeader,
  ScDialogPortal,
  ScDialogProvider,
  ScDialogTitle,
  ScDialogTrigger,
  ScPresetManager,
} from '@semantic-components/ui';
import { SiXIcon } from '@semantic-icons/lucide-icons';
import { DocCode } from '../../components/doc-code/doc-code';
import { lookOf } from './look';
import { configCode, stylesCode } from './look-code';

/** Get Code: the look picked, as an app writes it — its config, and the variables that change. */
@Component({
  selector: 'app-customize-get-code',
  imports: [
    DocCode,
    ScButton,
    ScDialog,
    ScDialogClose,
    ScDialogDescription,
    ScDialogHeader,
    ScDialogPortal,
    ScDialogProvider,
    ScDialogTitle,
    ScDialogTrigger,
    SiXIcon,
  ],
  template: `
    <div scDialogProvider>
      <button scButton scDialogTrigger class="w-full">Get Code</button>
      <ng-template scDialogPortal>
        <div scDialog class="max-h-[85svh] overflow-y-auto sm:max-w-2xl">
          <button scDialogClose>
            <svg siXIcon></svg>
            <span class="sr-only">Close</span>
          </button>
          <div scDialogHeader>
            <h2 scDialogTitle>Get Code</h2>
            <p scDialogDescription>
              This look, in an app that has gone through Get started.
            </p>
          </div>
          <div class="grid grid-cols-1 gap-4">
            <section class="grid grid-cols-1 gap-2">
              <h3 class="text-sm font-medium">app.config.ts</h3>
              <app-doc-code [code]="config()" />
            </section>
            @if (styles(); as styles) {
              <section class="grid grid-cols-1 gap-2">
                <h3 class="text-sm font-medium">
                  styles.css: imports at the top, the rest after the
                  theme&apos;s variables
                </h3>
                <app-doc-code [code]="styles" language="css" />
              </section>
            }
          </div>
        </div>
      </ng-template>
    </div>
  `,
  host: { class: 'block' },
  encapsulation: ViewEncapsulation.None,
})
export class CustomizeGetCode {
  private readonly document = inject(DOCUMENT);
  private readonly preset = inject(ScPresetManager);

  readonly styleName = input.required<ScStyleName>();

  private readonly config = computed(() =>
    configCode(this.styleName(), this.preset.mode()),
  );
  // Read once the dialog is open: in the browser, its stylesheets loaded.
  private readonly styles = computed(() => {
    const theme = this.preset.theme();
    return stylesCode(this.document, theme, lookOf(theme));
  });
}
