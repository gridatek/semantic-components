import { Route } from '@angular/router';
import { StackedLayout } from './components/stacked-layout/stacked-layout';
import { aiElementsRoutes } from './routes/ai-elements-routes';
import { chartsRoutes } from './routes/charts-routes';
import { componentsRoutes } from './routes/components-routes';
import { demosRoutes } from './routes/demos-routes';
import { guidesRoutes } from './routes/guides-routes';
import { overviewRoutes } from './routes/overview-routes';
import { packagesRoutes } from './routes/packages-routes';
import { recipesRoutes } from './routes/recipes-routes';
import { utilitiesRoutes } from './routes/utilities-routes';

/** `data: { preload: true }`: a page the header links to (MarkedPagesPreloading). */
export const appRoutes: Route[] = [
  ...demosRoutes,
  ...overviewRoutes,
  ...packagesRoutes,
  ...recipesRoutes,
  ...guidesRoutes,
  ...componentsRoutes,
  ...chartsRoutes,
  ...utilitiesRoutes,
  ...aiElementsRoutes,
  {
    path: '',
    component: StackedLayout,
    children: [
      {
        path: '',
        title: 'Semantic Components',
        loadComponent: () => import('./pages/home/home'),
      },
      {
        path: 'customize',
        title: 'Customize - Semantic Components',
        data: { preload: true },
        loadComponent: () => import('./pages/customize/customize'),
      },
      {
        path: 'components',
        title: 'Components - Semantic Components',
        data: { preload: true },
        loadComponent: () => import('./pages/components/components'),
      },
      {
        path: 'ai-elements',
        title: 'AI Elements - Semantic Components',
        data: { preload: true },
        loadComponent: () => import('./pages/ai-elements/ai-elements'),
      },
      {
        path: 'charts',
        title: 'Charts - Semantic Components',
        data: { preload: true },
        loadComponent: () => import('./pages/charts/charts'),
      },
      {
        path: 'typeset',
        title: 'Typeset - Semantic Components',
        data: { preload: true },
        loadComponent: () => import('./pages/typeset/typeset'),
      },
      // No page at the address. `404`: the address it's prerendered at
      // (404.html, Cloudflare's "not found" page); `**`: every other one.
      ...['404', '**'].map((path) => ({
        path,
        title: 'Page not found - Semantic Components',
        data: { robots: 'noindex' },
        loadComponent: () => import('./pages/not-found/not-found'),
      })),
    ],
  },
];
