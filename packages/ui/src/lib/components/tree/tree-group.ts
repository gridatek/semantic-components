import { Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { ɵinjectPanelAnimation } from '../../utils/panel-animation';
import { ScTreeItem } from './tree-item';

/**
 * A branch's children, as a list (`role="group"`): it opens and closes with
 * the Collapsible's animation, and is hidden closed. Its children go in a
 * `scTreeGroupContent` template inside it.
 */
@Directive({
  selector: 'ul[scTreeGroup]',
  host: {
    role: 'group',
    '[attr.hidden]': 'animation.closed() ? "" : null',
    '[class]': 'class()',
    '(animationend)': 'animation.end($event)',
  },
})
export class ScTreeGroup {
  private readonly item = inject(ScTreeItem);

  readonly classInput = input<string>('', { alias: 'class' });

  private readonly animation = ɵinjectPanelAnimation(this.item.expanded);

  private readonly class = computed(() =>
    cn(
      // Indented: each level a step further in.
      'flex flex-col gap-px ps-4',
      this.animation.class(),
      this.classInput(),
    ),
  );
}
