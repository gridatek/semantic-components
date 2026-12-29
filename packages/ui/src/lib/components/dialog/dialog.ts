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
import { ScDialogProvider } from './dialog-provider';

/**
 * The dialog's panel: animates in when shown and out when it goes
 * (`animate.enter` / `animate.leave`). A close straight in it (the ✕) goes
 * in its corner, from the style.
 */
@Component({
  selector: 'div[scDialog]',
  template: ` <ng-content /> `,
  host: {
    role: 'dialog',
    'aria-modal': 'true',
    '[attr.aria-labelledby]': 'labelledByInput() || titleId',
    '[attr.aria-describedby]': 'descriptionId',
    '[class]': 'class()',
    '[attr.dir]': 'direction',
    '[attr.lang]': 'lang',
    '[tabindex]': '-1',
    'animate.enter': 'animate-in fade-in-0 zoom-in-95',
    'animate.leave': 'animate-out fade-out-0 zoom-out-95',
  },
  encapsulation: ViewEncapsulation.None,
})
export class ScDialog {
  private readonly styles = injectStyle().dialog;
  private readonly dialogProvider = inject(ScDialogProvider);
  // Created as it opens: its provider's direction and language then.
  private readonly direction = this.dialogProvider.direction();
  private readonly lang = this.dialogProvider.lang();
  readonly classInput = input<string>('', { alias: 'class' });
  readonly labelledByInput = input('', { alias: 'aria-labelledby' });

  private readonly dialogId = inject(_IdGenerator).getId('sc-dialog-');

  readonly ɵtitleId = `${this.dialogId}-title`;
  private readonly titleId = this.ɵtitleId;
  readonly ɵdescriptionId = `${this.dialogId}-description`;
  private readonly descriptionId = this.ɵdescriptionId;

  private readonly class = computed(() =>
    cn(
      'relative mx-auto',
      this.styles.content,
      // Its full width, capped by the style's max-w — as shadcn's, whose
      // w-full fills a fixed, screen-wide box. The CDK's pane is only as wide
      // as its content, so w-full had nothing to fill: short content left the
      // dialog narrow, and it collapsed while zooming in.
      'w-screen',
      // The ✕: a close straight in the panel, in its corner.
      this.styles.close,
      this.classInput(),
    ),
  );
}
