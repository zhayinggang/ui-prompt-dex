import { categories } from '../core/categories';
import { demoKey } from '../core/types';
import type { DemoKey, LibraryDemo } from '../core/types';
import { activeControlKey, button, element, restoreControlFocus, setButtonLabel } from './dom';
import { icon } from './icons';

interface SidebarActions {
  browseAll(): void;
  browseFavorites(): void;
  selectDemo(key: DemoKey): void;
  addCustomDemo(): void;
}

interface SidebarState {
  readonly demos: readonly LibraryDemo[];
  readonly total: number;
  readonly favoriteCount: number;
  readonly activeDemo: DemoKey | null;
  readonly activeShortcut: 'all' | 'favorites' | null;
  readonly searching: boolean;
}

export function createSidebarTree(actions: SidebarActions) {
  const root = element('nav', 'sidebar-tree');
  root.setAttribute('aria-label', '词条目录');
  const shortcuts = element('div', 'sidebar-shortcuts');
  const all = button('全部词条', 'sidebar-link', 'grid');
  const favorites = button('我的收藏', 'sidebar-link', 'star');
  const total = element('span', 'sidebar-count');
  const favoriteCount = element('span', 'sidebar-count');
  total.setAttribute('aria-hidden', 'true');
  favoriteCount.setAttribute('aria-hidden', 'true');
  all.append(total);
  favorites.append(favoriteCount);
  all.addEventListener('click', actions.browseAll);
  favorites.addEventListener('click', actions.browseFavorites);
  shortcuts.append(all, favorites);

  const catalog = element('div', 'sidebar-categories');
  const label = element('div', 'sidebar-section-label');
  const fold = button('折叠全部分类', 'icon-button', 'collapse', true);
  label.append(element('span', '', '分类目录'), fold);
  const tree = element('ul', 'category-tree');
  catalog.append(label, tree);
  const footer = element('div', 'sidebar-footer');
  const add = button('新建词条', 'button button-secondary w-full', 'plus');
  add.addEventListener('click', actions.addCustomDemo);
  footer.append(add);
  root.append(shortcuts, catalog, footer);

  const expanded = new Set<string>();
  let state: SidebarState | undefined;

  function renderTree(): void {
    if (!state) return;
    const focusKey = activeControlKey(tree);
    const demosByCategory = new Map<string, LibraryDemo[]>();
    for (const demo of state.demos) {
      const entries = demosByCategory.get(demo.categoryId) ?? [];
      entries.push(demo);
      demosByCategory.set(demo.categoryId, entries);
    }
    const available = categories.filter(({ id }) => !state?.searching || demosByCategory.has(id));
    fold.disabled = !available.length;
    const hasExpanded = available.some(({ id }) => expanded.has(id));
    setButtonLabel(fold, hasExpanded ? '折叠全部分类' : '展开全部分类', hasExpanded ? 'collapse' : 'expand', true);

    const groups = available.map((category) => {
      const entries = demosByCategory.get(category.id) ?? [];
      const open = expanded.has(category.id);
      const item = element('li');
      const group = element('ul', 'category-entries');
      group.id = `category-entries-${category.id}`;
      group.hidden = !open;
      const section = button(category.name, 'sidebar-link category-toggle', category.icon);
      section.dataset.focusKey = category.id;
      section.setAttribute('aria-expanded', String(open));
      section.setAttribute('aria-controls', group.id);
      section.append(element('span', 'sidebar-count', String(entries.length)), icon('right'));
      section.classList.toggle('contains-active', state?.activeDemo?.startsWith(`${category.id}/`) ?? false);
      section.addEventListener('click', () => {
        if (open) expanded.delete(category.id);
        else expanded.add(category.id);
        renderTree();
      });

      if (!entries.length) group.append(element('li', 'category-empty', '暂无词条'));
      for (const demo of entries) {
        const key = demoKey(demo);
        const entry = element('li');
        const control = button(demo.name, 'sidebar-entry');
        control.dataset.focusKey = key;
        if (key === state?.activeDemo) control.setAttribute('aria-current', 'page');
        control.addEventListener('click', () => actions.selectDemo(key));
        entry.append(control);
        group.append(entry);
      }
      item.append(section, group);
      return item;
    });
    tree.replaceChildren(...groups);
    if (!groups.length) tree.append(element('li', 'category-empty', '没有匹配的词条'));
    restoreControlFocus(tree, focusKey);
  }

  fold.addEventListener('click', () => {
    const available = categories.filter(({ id }) => !state?.searching || state.demos.some((demo) => demo.categoryId === id));
    const hasExpanded = available.some(({ id }) => expanded.has(id));
    for (const { id } of available) {
      if (hasExpanded) expanded.delete(id);
      else expanded.add(id);
    }
    renderTree();
  });

  function update(next: SidebarState): void {
    if (next.activeDemo && next.activeDemo !== state?.activeDemo) {
      const category = next.demos.find((demo) => demoKey(demo) === next.activeDemo)?.categoryId;
      if (category) expanded.add(category);
    }
    if (next.searching && (!state?.searching || next.demos !== state.demos)) {
      for (const demo of next.demos) expanded.add(demo.categoryId);
    }
    const treeChanged = !state || state.demos !== next.demos || state.activeDemo !== next.activeDemo ||
      state.searching !== next.searching;
    state = next;
    total.textContent = String(next.total);
    favoriteCount.textContent = String(next.favoriteCount);
    all.setAttribute('aria-current', next.activeShortcut === 'all' ? 'page' : 'false');
    favorites.setAttribute('aria-current', next.activeShortcut === 'favorites' ? 'page' : 'false');
    if (treeChanged) renderTree();
  }

  return { root, update };
}
