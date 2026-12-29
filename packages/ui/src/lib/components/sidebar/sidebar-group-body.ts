import { Directive, computed, input } from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';

/** A group's menu. */
@Directive({
  selector: 'div[scSidebarGroupBody]',
  host: {
    'data-slot': 'sidebar-group-body',
    '[class]': 'class()',
  },
})
export class ScSidebarGroupBody {
  private readonly styles = injectStyle().sidebar;
  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn(this.styles.groupBody, this.classInput()),
  );
}
