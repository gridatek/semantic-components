import { isPlatformBrowser } from '@angular/common';
import { ApplicationRef, PLATFORM_ID, Service, inject } from '@angular/core';
import { PreloadingStrategy, Route } from '@angular/router';
import { EMPTY, Observable, from, switchMap } from 'rxjs';

/**
 * Loads the code of the pages marked `data: { preload: true }` — those the
 * header links to — once the page the visitor came for is up, so a first
 * visit to one of them doesn't wait. Only those: the site has thousands of
 * lazy files (a page per component, a route per demo). In the browser only.
 */
@Service()
export class MarkedPagesPreloading implements PreloadingStrategy {
  private readonly app = inject(ApplicationRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  preload(route: Route, load: () => Observable<unknown>): Observable<unknown> {
    if (!this.isBrowser || !route.data?.['preload']) return EMPTY;
    return from(this.app.whenStable()).pipe(switchMap(load));
  }
}
