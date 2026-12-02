import { categories, getCategory } from '../core/categories';
import { composePrompt } from '../core/composer';
import { routeHash } from '../core/navigation';
import type { CatalogRoute } from '../core/navigation';
import { demoKey } from '../core/types';
import type { DemoKey, LibraryDemo, PlatformDefinition } from '../core/types';
import { copyControl } from './clipboard';
import { activeControlKey, button, element, restoreControlFocus, setButtonLabel } from './dom';
import { icon } from './icons';

interface CatalogActions {
  changeCategory(id: string): void;
  clearFilters(): void;
  selectDemo(key: DemoKey): void;
  toggleFavorite(key: DemoKey): void;
  toggleSelected(key: DemoKey): void;
  announce(message: string): void;
}

interface CatalogState {
  readonly demos: readonly LibraryDemo[];
  readonly matches: readonly LibraryDemo[];
  readonly route: CatalogRoute;
  readonly favorites: ReadonlySet<DemoKey>;
  readonly selection: ReadonlySet<DemoKey>;
  readonly platform: PlatformDefinition;
}

export function createCatalogGrid(actions: CatalogActions) {
  const root = element('div', 'catalog');
  const heading = element('h1', 'page-title');
  heading.tabIndex = -1;
  const count = element('p', 'catalog-count');
  count.setAttribute('aria-live', 'polite');
  const title = element('div', 'catalog-title');
  title.append(heading, count);

  const categoryFilters = element('div', 'category-filters');
  categoryFilters.setAttribute('role', 'group');
  categoryFilters.setAttribute('aria-label', '按分类筛选');
  const categoryButtons = [{ id: '', name: '全部' }, ...categories].map((category) => {
    const filter = button(category.name, 'filter-button');
    filter.addEventListener('click', () => actions.changeCategory(category.id));
    categoryFilters.append(filter);
    return { ...category, filter };
  });
  const filters = element('div', 'catalog-filters');
  filters.append(title, categoryFilters);

  const grid = element('div', 'catalog-grid');
  const empty = element('div', 'empty-panel');
  const emptyTitle = element('h2', 'panel-title');
  const emptyDescription = element('p');
  const clear = button('查看全部词条', 'button button-secondary');
  clear.addEventListener('click', actions.clearFilters);
  empty.append(emptyTitle, emptyDescription, clear);
  root.append(filters, grid, empty);

  function makeCard(demo: LibraryDemo, state: CatalogState): HTMLElement {
    const key = demoKey(demo);
    const category = getCategory(demo.categoryId);
    const card = element('article', 'catalog-card');
    const meta = element('div', 'catalog-card-meta');
    const badge = element('span', 'catalog-category');
    if (category) badge.append(icon(category.icon));
    badge.append(element('span', '', category?.name ?? demo.categoryId));
    meta.append(badge);
    if (demo.nameEn) {
      const englishName = element('span', 'catalog-term', demo.nameEn);
      englishName.lang = 'en';
      meta.append(englishName);
    }
    const details = element('div', 'catalog-card-details');
    const summary = element('p', 'catalog-summary');
    summary.append(element('strong', '', '大白话'), document.createTextNode(demo.explanation));
    details.append(meta, element('h2', 'catalog-card-title', demo.name), summary);

    const footer = element('div', 'catalog-card-footer');
    const link = element('a', 'button button-primary catalog-card-link', '体验演示');
    link.href = routeHash({ view: 'workbench', demo: key });
    link.setAttribute('aria-label', `体验演示：${demo.name}`);
    link.dataset.focusKey = `open:${key}`;
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      actions.selectDemo(key);
    });
    const copy = copyControl({
      label: '复制',
      classes: 'button-quiet catalog-copy',
      readText: () => composePrompt({ demos: [demo], platform: state.platform }),
      announce: actions.announce,
    });
    copy.control.dataset.focusKey = `copy:${key}`;
    copy.control.title = `复制 ${demo.name} 的 Prompt`;
    const favorited = state.favorites.has(key);
    const selected = state.selection.has(key);
    const star = button(favorited ? `取消收藏 ${demo.name}` : `收藏 ${demo.name}`,
      'icon-button button-secondary favorite-button', 'star', true);
    const add = button(selected ? `移出拼装 ${demo.name}` : `加入拼装 ${demo.name}`,
      'icon-button button-secondary add-card-button', selected ? 'check' : 'plus', true);
    star.dataset.focusKey = `favorite:${key}`;
    add.dataset.focusKey = `select:${key}`;
    star.setAttribute('aria-pressed', String(favorited));
    add.setAttribute('aria-pressed', String(selected));
    star.addEventListener('click', () => actions.toggleFavorite(key));
    add.addEventListener('click', () => actions.toggleSelected(key));
    footer.append(link, copy.control, star, add);
    card.append(details, footer);
    return card;
  }

  function update(state: CatalogState): void {
    const { demos, matches, route } = state;
    const focusKey = activeControlKey(grid);
    heading.textContent = route.favoritesOnly ? '我的收藏' : '速查网格';
    count.textContent = `${demos.length} 个词条`;
    const counts = new Map<string, number>();
    for (const { categoryId } of matches) counts.set(categoryId, (counts.get(categoryId) ?? 0) + 1);
    for (const { id, name, filter } of categoryButtons) {
      const categoryCount = id ? counts.get(id) ?? 0 : matches.length;
      const label = `${name} (${categoryCount})`;
      if (filter.textContent !== label) setButtonLabel(filter, label);
      filter.setAttribute('aria-pressed', String(id === route.category));
    }
    grid.hidden = !demos.length;
    empty.hidden = !!demos.length;
    emptyTitle.textContent = route.query || route.category ? '没有找到匹配的词条' : '这里还没有词条';
    emptyDescription.textContent = route.favoritesOnly && !route.query && !route.category
      ? '点击词条上的星标即可收藏。'
      : '清除筛选条件即可查看全部词条。';
    grid.replaceChildren(...demos.map((demo) => makeCard(demo, state)));
    if (focusKey && ![...grid.querySelectorAll<HTMLElement>('[data-focus-key]')].some((node) => node.dataset.focusKey === focusKey)) {
      heading.focus({ preventScroll: true });
    } else {
      restoreControlFocus(grid, focusKey);
    }
  }

  return { root, heading, update };
}
