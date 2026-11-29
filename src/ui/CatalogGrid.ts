import { categories, getCategory } from '../core/categories';
import { routeHash } from '../core/navigation';
import type { CatalogRoute } from '../core/navigation';
import { demoKey } from '../core/types';
import type { DemoKey, LibraryDemo } from '../core/types';
import { activeControlKey, button, element, restoreControlFocus } from './dom';
import { icon } from './icons';

interface CatalogActions {
  changeCategory(id: string): void;
  toggleFavorites(): void;
  clearFilters(): void;
  selectDemo(key: DemoKey): void;
  toggleFavorite(key: DemoKey): void;
  toggleSelected(key: DemoKey): void;
}

interface CatalogState {
  readonly demos: readonly LibraryDemo[];
  readonly route: CatalogRoute;
  readonly favorites: ReadonlySet<DemoKey>;
  readonly selection: ReadonlySet<DemoKey>;
}

export function createCatalogGrid(actions: CatalogActions) {
  const root = element('div', 'catalog');
  const heading = element('h1', 'page-title');
  heading.tabIndex = -1;
  const count = element('p', 'page-subtitle');
  count.setAttribute('aria-live', 'polite');
  const title = element('div', 'catalog-title');
  title.append(heading, count);

  const filters = element('div', 'catalog-filters');
  const categoryFilters = element('div', 'category-filters');
  categoryFilters.setAttribute('role', 'group');
  categoryFilters.setAttribute('aria-label', '按分类筛选');
  const categoryButtons = new Map<string, HTMLButtonElement>();
  for (const { id, name } of [{ id: '', name: '全部' }, ...categories]) {
    const filter = button(name, 'filter-button');
    filter.addEventListener('click', () => actions.changeCategory(id));
    categoryButtons.set(id, filter);
    categoryFilters.append(filter);
  }
  const favoriteFilter = button('仅看收藏', 'button button-secondary favorite-button', 'star');
  favoriteFilter.addEventListener('click', actions.toggleFavorites);
  filters.append(categoryFilters, favoriteFilter);

  const grid = element('div', 'catalog-grid');
  const empty = element('div', 'empty-panel');
  const emptyTitle = element('h2', 'panel-title');
  const emptyDescription = element('p');
  const clear = button('查看全部词条', 'button button-secondary');
  clear.addEventListener('click', actions.clearFilters);
  empty.append(emptyTitle, emptyDescription, clear);
  root.append(title, filters, grid, empty);

  function makeCard(demo: LibraryDemo, state: CatalogState): HTMLElement {
    const key = demoKey(demo);
    const category = getCategory(demo.categoryId);
    const card = element('article', 'catalog-card');
    const link = element('a', 'catalog-card-link');
    link.href = routeHash({ view: 'workbench', demo: key });
    link.dataset.focusKey = `open:${key}`;
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      actions.selectDemo(key);
    });

    const cover = element('div', 'catalog-cover');
    cover.dataset.category = demo.categoryId;
    cover.setAttribute('aria-hidden', 'true');
    if (demo.coverImage) {
      const image = element('img');
      image.src = demo.coverImage;
      image.alt = '';
      image.width = 960;
      image.height = 640;
      image.loading = 'lazy';
      cover.append(image);
    } else {
      const glyph = element('span', 'catalog-glyph');
      glyph.append(icon(category?.icon ?? 'component'));
      cover.append(glyph);
    }
    const details = element('div', 'catalog-card-details');
    details.append(element('h2', 'catalog-card-title', demo.name), element('p', 'catalog-summary', demo.summary));
    link.append(cover, details);

    const footer = element('div', 'catalog-card-footer');
    const group = element('div', 'catalog-card-actions');
    const favorited = state.favorites.has(key);
    const selected = state.selection.has(key);
    const star = button(favorited ? `取消收藏 ${demo.name}` : `收藏 ${demo.name}`, 'icon-button favorite-button', 'star', true);
    const add = button(selected ? `移出拼装 ${demo.name}` : `加入拼装 ${demo.name}`,
      'icon-button add-card-button', selected ? 'check' : 'plus', true);
    star.dataset.focusKey = `favorite:${key}`;
    add.dataset.focusKey = `select:${key}`;
    star.setAttribute('aria-pressed', String(favorited));
    add.setAttribute('aria-pressed', String(selected));
    star.addEventListener('click', () => actions.toggleFavorite(key));
    add.addEventListener('click', () => actions.toggleSelected(key));
    group.append(star, add);
    footer.append(element('p', 'catalog-category', category?.name ?? demo.categoryId), group);
    card.append(link, footer);
    return card;
  }

  function update(state: CatalogState): void {
    const { demos, route } = state;
    const focusKey = activeControlKey(grid);
    heading.textContent = route.favoritesOnly ? '我的收藏' : '速查网格';
    count.textContent = `${demos.length} 个词条`;
    for (const [id, filter] of categoryButtons) filter.setAttribute('aria-pressed', String(id === route.category));
    favoriteFilter.setAttribute('aria-pressed', String(route.favoritesOnly));
    grid.hidden = !demos.length;
    empty.hidden = !!demos.length;
    emptyTitle.textContent = route.query || route.category ? '没有找到匹配的词条' : '这里还没有词条';
    emptyDescription.textContent = route.favoritesOnly && !route.query && !route.category
      ? '在工作台或速查网格点击星标，即可在这里找到它。'
      : '可以清除筛选条件，继续浏览目录。';
    grid.replaceChildren(...demos.map((demo) => makeCard(demo, state)));
    if (focusKey && ![...grid.querySelectorAll<HTMLElement>('[data-focus-key]')].some((node) => node.dataset.focusKey === focusKey)) {
      favoriteFilter.focus({ preventScroll: true });
    } else {
      restoreControlFocus(grid, focusKey);
    }
  }

  return { root, heading, update };
}
