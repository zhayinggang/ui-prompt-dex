import { getCategory } from './categories';
import { isDemoKey } from './types';
import type { DemoKey } from './types';

export interface CatalogRoute {
  readonly view: 'catalog';
  readonly category: string;
  readonly favoritesOnly: boolean;
  readonly query: string;
}

export interface WorkbenchRoute {
  readonly view: 'workbench';
  readonly demo: DemoKey | null;
}

export type Route = CatalogRoute | WorkbenchRoute;

export const allDemosRoute: CatalogRoute = { view: 'catalog', category: '', favoritesOnly: false, query: '' };

export function readRoute(hash: string): Route {
  const parameters = new URLSearchParams(hash.slice(1));
  if (parameters.get('view') === 'catalog') {
    const category = parameters.get('category') ?? '';
    return {
      view: 'catalog',
      category: getCategory(category) ? category : '',
      favoritesOnly: parameters.get('favorites') === '1',
      query: parameters.get('q') ?? '',
    };
  }
  const demo = parameters.get('demo');
  return { view: 'workbench', demo: demo && isDemoKey(demo) ? demo : null };
}

export function routeHash(route: Route): string {
  const parameters = new URLSearchParams();
  if (route.view === 'catalog') {
    parameters.set('view', 'catalog');
    if (route.category) parameters.set('category', route.category);
    if (route.favoritesOnly) parameters.set('favorites', '1');
    if (route.query) parameters.set('q', route.query);
  } else if (route.demo) {
    parameters.set('demo', route.demo);
  }
  return `#${parameters}`;
}
