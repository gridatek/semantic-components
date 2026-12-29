import { _IdGenerator } from '@angular/cdk/a11y';
import { DestroyRef, Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { ScDrawerProvider } from './drawer-provider';

/** The drawer's title: it names the drawer. */
@Directive({
  selector: 'h2[scDrawerTitle]',
  host: {
    '[id]': 'id',
    '[class]': 'class()',
  },
})
export class ScDrawerTitle {
  private readonly styles = injectStyle().drawer;
  readonly classInput = input<string>('', { alias: 'class' });
  private readonly id = inject(_IdGenerator).getId('sc-drawer-title-');

  private readonly class = computed(() =>
    cn(this.styles.title, this.classInput()),
  );

  constructor() {
    const drawer = inject(ScDrawerProvider);
    drawer.ɵtitleId.set(this.id);
    inject(DestroyRef).onDestroy(() => drawer.ɵtitleId.set(null));
  }
}
