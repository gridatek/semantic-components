import { isPlatformBrowser } from '@angular/common';
import { ApplicationRef, PLATFORM_ID, Service, inject } from '@angular/core';
import { PreloadingStrategy, Route } from '@angular/router';
import { EMPTY, Observable, from, switchMap } from 'rxjs';

/**
 * Loads the code of the pages marked `data: { preload: true }` — those the
 * header links to — once the page the visitor came for is up, so a first
 * visit to one of them doesn't wait. Only those: the site has thousands of
 * lazy files (a page per component, a route per demo). In the browser only,
 * and not where the visitor asked it to save data.
 */
@Service()
export class MarkedPagesPreloading implements PreloadingStrategy {
  private readonly app = inject(ApplicationRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  preload(route: Route, load: () => Observable<unknown>): Observable<unknown> {
    if (!this.isBrowser || !route.data?.['preload'] || savesData()) {
      return EMPTY;
    }
    return from(this.app.whenStable()).pipe(switchMap(load));
  }
}

/** The browser's data saver (Chromium only: false elsewhere). */
function savesData(): boolean {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  return connection?.saveData ?? false;
}
