import { Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { type ScButtonVariants } from '../button';
import { ScSidebarState } from './sidebar-state';

/**
 * Opens and closes the sidebar (the sheet on phones): `aria-expanded`,
 * `aria-controls`. Your icon and its name (`sr-only`), e.g. "Sidebar".
 */
@Directive({
  selector: 'button[scSidebarTrigger]',
  host: {
    'data-slot': 'sidebar-trigger',
    type: 'button',
    '[attr.aria-expanded]': 'state.expanded()',
    '[attr.aria-controls]': 'state.sidebarId()',
    '[class]': 'class()',
    '(click)': 'state.toggle()',
  },
})
export class ScSidebarTrigger {
  private readonly buttonStyles = injectStyle().button;
  private readonly state = inject(ScSidebarState);

  readonly classInput = input<string>('', { alias: 'class' });
  readonly variant = input<ScButtonVariants['variant']>('ghost');
  readonly size = input<ScButtonVariants['size']>('icon-sm');

  private readonly class = computed(() => {
    const variant = this.variant();
    const button = this.buttonStyles({ variant, size: this.size() });
    // The sidebar can stay open all day. Keep the ghost button's hover
    // styles without the expanded look used by popup triggers.
    return cn(
      variant === 'ghost'
        ? button.split(/\s+/).filter((cls) => !cls.startsWith('aria-expanded:'))
        : button,
      'rtl:[&_svg]:rotate-180',
      this.classInput(),
    );
  });
}
