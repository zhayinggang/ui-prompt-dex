import { categories } from '../core/categories';
import { demoKey } from '../core/types';
import type { DemoKey, LibraryDemo } from '../core/types';
import { activeControlKey, button, element, restoreControlFocus, setButtonLabel } from './dom';
import { icon } from './icons';

interface SidebarActions {
  selectDemo(key: DemoKey): void;
  addCustomDemo(): void;
}

interface SidebarState {
  readonly demos: readonly LibraryDemo[];
  readonly total: number;
  readonly activeDemo: DemoKey | null;
  readonly searching: boolean;
}

export function createSidebarTree(actions: SidebarActions) {
  const root = element('nav', 'sidebar-tree');
  root.setAttribute('aria-label', '词条目录');
  const label = element('div', 'sidebar-section-label');
  const matches = element('span', 'sidebar-matches');
  const fold = button('全部折叠', 'button button-quiet sidebar-fold');
  label.append(matches, fold);
  const catalog = element('div', 'sidebar-categories');
  const tree = element('ul', 'category-tree');
  catalog.append(tree);
  const footer = element('div', 'sidebar-footer');
  const keys = element('span', 'sidebar-keys', '↑ ↓ 切项 · / 搜索');
  const add = button('新建词条', 'button button-quiet sidebar-add', 'plus');
  add.addEventListener('click', actions.addCustomDemo);
  footer.append(keys, add);
  root.append(label, catalog, footer);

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
    setButtonLabel(fold, hasExpanded ? '全部折叠' : '全部展开');

    const groups = available.map((category) => {
      const entries = demosByCategory.get(category.id) ?? [];
      const open = expanded.has(category.id);
      const item = element('li');
      const group = element('ul', 'category-entries');
      group.id = `category-entries-${category.id}`;
      group.hidden = !open;
      const section = button(category.name, 'sidebar-link category-toggle', category.icon);
      const chevron = icon('right');
      chevron.classList.add('category-chevron');
      section.prepend(chevron);
      section.dataset.focusKey = category.id;
      section.setAttribute('aria-expanded', String(open));
      section.setAttribute('aria-controls', group.id);
      section.append(element('span', 'sidebar-count', String(entries.length)));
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
        if (demo.nameEn) {
          const term = element('span', 'sidebar-term', demo.nameEn);
          term.lang = 'en';
          control.append(term);
        }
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

  function revealActive(): void {
    const active = tree.querySelector<HTMLElement>('[aria-current="page"]');
    if (!active?.getClientRects().length || !catalog.clientHeight) return;
    const entry = active.getBoundingClientRect();
    const viewport = catalog.getBoundingClientRect();
    if (entry.top < viewport.top) catalog.scrollTop += entry.top - viewport.top;
    else if (entry.bottom > viewport.bottom) catalog.scrollTop += entry.bottom - viewport.bottom;
  }

  function update(next: SidebarState): void {
    const activeChanged = next.activeDemo !== state?.activeDemo;
    if (next.activeDemo && activeChanged) {
      const category = next.demos.find((demo) => demoKey(demo) === next.activeDemo)?.categoryId;
      if (category) expanded.add(category);
    }
    if (next.searching && (!state?.searching || next.demos !== state.demos)) {
      for (const demo of next.demos) expanded.add(demo.categoryId);
    }
    const treeChanged = !state || state.demos !== next.demos || activeChanged || state.searching !== next.searching;
    state = next;
    matches.textContent = `匹配 ${next.demos.length} / ${next.total} 项`;
    if (treeChanged) renderTree();
    if (activeChanged) revealActive();
  }

  return { root, update, revealActive };
}
