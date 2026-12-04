import { ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import {
  bootstrapApplication,
  provideClientHydration,
  withEventReplay,
} from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';

/**
 * A prerendered page (the deployed site, docs/seo.md) is kept as it is — the
 * app takes it over (hydration) instead of emptying it and drawing it again —
 * when it was drawn as this visitor would see it: they have saved no choice
 * (style, theme, mode, sidebar… `sc-` cookies, copied to `localStorage`),
 * since the prerender knows none. Otherwise, and in development or on the
 * client-rendered demo pages (nothing prerendered), the app draws the page.
 */
function keepsPrerenderedPage(): boolean {
  if (!document.querySelector('app-root[ng-server-context]')) return false;
  if (/(?:^|;\s*)sc-/.test(document.cookie)) return false;
  try {
    for (let i = 0; i < localStorage.length; i++)
      if (localStorage.key(i)?.startsWith('sc-')) return false;
  } catch {
    // No storage: the cookies alone.
  }
  return true;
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
