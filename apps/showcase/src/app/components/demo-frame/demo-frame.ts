import {
  Directive,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

/**
 * A demo on its own route, in an iframe. Its address is set in the browser
 * only: in the server's page the demo would start to load, then again as
 * Angular hydrates it and sets the address a second time.
 */
@Directive({
  selector: 'iframe[appDemoFrame]',
  host: { '[attr.src]': 'src()' },
})
export class DemoFrame {
  /** The demo's route. */
  readonly url = input.required<string>({ alias: 'appDemoFrame' });

  private readonly sanitizer = inject(DomSanitizer);
  private readonly rendered = signal(false);
  private readonly src = computed(() =>
    // Same-origin route of this showcase, never user input.
    this.rendered()
      ? this.sanitizer.bypassSecurityTrustResourceUrl(this.url())
      : null,
  );

  constructor() {
    afterNextRender(() => this.rendered.set(true));
  }
}
