import { Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { ScSheetProvider } from './sheet-provider';

/**
 * The sheet's panel, in the style's look: a modal dialog at its side's
 * edge, named by its title and described by its description. It slides in
 * and out from its side (animate.enter / animate.leave; the style's side
 * classes set the direction); a close straight in it goes in its corner.
 */
@Directive({
  selector: 'div[scSheet]',
  host: {
    role: 'dialog',
    'aria-modal': 'true',
    '[id]': 'sheet.id',
    '[attr.aria-labelledby]': 'labelledByInput() || titleId()',
    '[attr.aria-describedby]': 'descriptionId()',
    '[attr.data-side]': 'sheet.physicalSide()',
    '[attr.dir]': 'direction',
    '[attr.lang]': 'lang',
    '[tabindex]': '-1',
    '[class]': 'class()',
    'animate.enter': 'animate-in fade-in-0',
    'animate.leave': 'animate-out fade-out-0',
  },
})
export class ScSheet {
  private readonly styles = injectStyle().sheet;
  private readonly sheet = inject(ScSheetProvider);
  private readonly titleId = this.sheet.ɵtitleId.asReadonly();
  private readonly descriptionId = this.sheet.ɵdescriptionId.asReadonly();
  // Created as it opens: its provider's direction and language then.
  private readonly direction = this.sheet.direction();
  private readonly lang = this.sheet.lang();
  readonly classInput = input<string>('', { alias: 'class' });
  readonly labelledByInput = input('', { alias: 'aria-labelledby' });

  private readonly class = computed(() =>
    cn(this.styles.content, this.styles.close, this.classInput()),
  );
}
