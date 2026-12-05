import {
  DestroyRef,
  Directive,
  afterNextRender,
  inject,
  output,
} from '@angular/core';

/**
 * Tells when what it ends has been drawn — in a later task, so that the
 * browser paints and answers in between (on an `ng-container`: no element).
 */
@Directive({ selector: '[appDrawn]' })
export class AppDrawn {
  readonly appDrawn = output<void>();

  constructor() {
    let timer: ReturnType<typeof setTimeout> | undefined;
    afterNextRender(() => {
      timer = setTimeout(() => this.appDrawn.emit());
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(timer));
  }
}
