import { ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import {
  bootstrapApplication,
  provideClientHydration,
  withEventReplay,
} from '@angular/platform-browser';
import { readStorage } from '@semantic-components/ui';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { styleFrom } from './app/styles';

/**
 * A prerendered page (the deployed site, docs/seo.md) is kept as it is — the
 * app takes it over (hydration) instead of emptying it and drawing it again —
 * when this visitor's choices leave its classes as they are: hydration keeps
 * the page's classes, and updates its attributes and texts (the sidebar, the
 * preferences; the mode and the theme are on `<html>` before the first
 * paint). Two choices change classes: a style other than the page's
 * (`data-sc-style` on `<html>`), and the week's first day (a calendar's
 * days move under the marks of others). With those, and in development or on
 * the client-rendered demo pages (nothing prerendered), the app draws the page.
 */
function keepsPrerenderedPage(): boolean {
  return (
    !!document.querySelector('app-root[ng-server-context]') &&
    document.documentElement.getAttribute('data-sc-style') ===
      styleFrom({ get: readStorage }) &&
    readStorage('sc-first-day-of-week') === null
  );
}

const hydrates = keepsPrerenderedPage();
const config: ApplicationConfig = hydrates
  ? mergeApplicationConfig(appConfig, {
      providers: [provideClientHydration(withEventReplay())],
    })
  : appConfig;

bootstrapApplication(App, config)
  // Hydrated and stable: a mark on <html> (the e2e tests wait for it).
  .then((app) => (hydrates ? app.whenStable() : null))
  .then(() => {
    if (hydrates) document.documentElement.setAttribute('data-hydrated', '');
  })
  .catch((err) => console.error(err));
