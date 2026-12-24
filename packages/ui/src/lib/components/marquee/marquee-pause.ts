import { Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { ɵwarnIfUnnamed } from '../../utils/accessible-name/accessible-name';
import { type ScButtonVariants } from '../button/button';
import { ScMarquee } from './marquee';

/**
 * Stops and starts the marquee — the way to pause moving content (WCAG
 * 2.2.2). Put it in the marquee; write its icon and its name from
 * `marquee.paused()` ("Pause" / "Play"). Not there for reduced motion: the
 * marquee does not move.
 */
@Directive({
  selector: 'button[scMarqueePause]',
  host: {
    type: 'button',
    'data-slot': 'marquee-pause',
    '[class]': 'class()',
    '(click)': 'marquee.paused.set(!marquee.paused())',
  },
})
export class ScMarqueePause {
  private readonly buttonStyles = injectStyle().button;

  private readonly marquee = inject(ScMarquee);

  readonly classInput = input<string>('', { alias: 'class' });
  readonly variant = input<ScButtonVariants['variant']>('outline');
  readonly size = input<ScButtonVariants['size']>('icon-sm');

  private readonly class = computed(() =>
    cn(
      this.buttonStyles({ variant: this.variant(), size: this.size() }),
      // The marquee stands still: nothing to pause.
      'motion-reduce:hidden',
      this.classInput(),
    ),
  );

  constructor() {
    ɵwarnIfUnnamed('scMarqueePause');
  }
}
