import { _IdGenerator } from '@angular/cdk/a11y';
import {
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { ScAlertDialogProvider } from './alert-dialog-provider';

/** The alert dialog's panel: animates in when shown and out when it goes (`animate.enter` / `animate.leave`). */
@Component({
  selector: 'div[scAlertDialog]',
  template: ` <ng-content /> `,
  host: {
    role: 'alertdialog',
    'aria-modal': 'true',
    '[attr.aria-labelledby]': 'labelledByInput() || titleId',
    '[attr.aria-describedby]': 'descriptionId',
    '[attr.data-size]': 'size()',
    '[attr.dir]': 'direction',
    '[attr.lang]': 'lang',
    '[class]': 'class()',
    '[tabindex]': '-1',
    'animate.enter': 'animate-in fade-in-0 zoom-in-95',
    'animate.leave': 'animate-out fade-out-0 zoom-out-95',
  },
  encapsulation: ViewEncapsulation.None,
})
export class ScAlertDialog {
  private readonly styles = injectStyle().alertDialog;

  private readonly alertDialogProvider = inject(ScAlertDialogProvider);
  // Created as it opens: its provider's direction and language then.
  private readonly direction = this.alertDialogProvider.direction();
  private readonly lang = this.alertDialogProvider.lang();
  readonly classInput = input<string>('', { alias: 'class' });
  readonly labelledByInput = input('', { alias: 'aria-labelledby' });
  readonly size = input<'default' | 'sm'>('default');

  private readonly dialogId = inject(_IdGenerator).getId('sc-alert-dialog-');

  readonly ɵtitleId = `${this.dialogId}-title`;
  private readonly titleId = this.ɵtitleId;
  readonly ɵdescriptionId = `${this.dialogId}-description`;
  private readonly descriptionId = this.ɵdescriptionId;

  private readonly class = computed(() =>
    cn(
      'relative max-w-[calc(100%-2rem)] text-sm',
      this.styles.content,
      // Its full width, capped by the style's max-w (by size) — as shadcn's,
      // whose w-full fills a fixed, screen-wide box. The CDK's pane is only as
      // wide as its content: short text left it narrow.
      'w-screen',
      this.classInput(),
    ),
  );
}
