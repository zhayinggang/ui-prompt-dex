import './style.css';
import { getCategory } from './core/categories';
import { allDemosRoute, readRoute, routeHash } from './core/navigation';
import type { Route } from './core/navigation';
import { defaultPlatform, getPlatform } from './core/platforms';
import { builtInDemos, searchDemos } from './core/registry';
import { loadCustomDemos, loadFavorites, saveCustomDemos, saveFavorites } from './core/storage';
import { demoKey } from './core/types';
import type { CustomDemoDefinition, DemoKey, LibraryDemo } from './core/types';
import { createCatalogGrid } from './ui/CatalogGrid';
import { createComposerModal } from './ui/ComposerModal';
import { createCustomDemoModal } from './ui/CustomDemoModal';
import { createSidebarTree } from './ui/SidebarTree';
import { createWorkbenchView } from './ui/WorkbenchView';
import { button, element, openableDialog } from './ui/dom';
import { icon } from './ui/icons';

const app = document.getElementById('app');
if (!app) throw new Error('应用挂载节点不存在。');

const builtInKeys = new Set(builtInDemos.map(demoKey));
const favorites = loadFavorites();
let selection = new Set<DemoKey>();
let customDemos = loadCustomDemos().filter((demo) => !builtInKeys.has(demoKey(demo)));
let demos: readonly LibraryDemo[] = [];
let route = readRoute(window.location.hash);
let lastDemo: DemoKey | null = null;
let lastCatalog = allDemosRoute;
let platform = defaultPlatform;
let noticeTimer: number | undefined;

const skip = element('a', 'skip-link', '跳到内容');
skip.href = '#main-content';
const header = element('header', 'app-header');
const headerInner = element('div', 'header-inner');
const brandGroup = element('div', 'brand-group');
const drawerToggle = button('打开目录', 'icon-button drawer-toggle', 'menu', true);
drawerToggle.setAttribute('aria-haspopup', 'dialog');
drawerToggle.setAttribute('aria-expanded', 'false');
const brand = element('a', 'brand');
brand.href = '#';
const mark = element('span', 'brand-mark');
mark.append(icon('layers'));
const brandText = element('span', 'brand-text');
brandText.append(element('strong', '', 'UI Prompt Dex'), element('span', '', '交互词典'));
brand.append(mark, brandText);
brandGroup.append(drawerToggle, brand);

const searchBox = element('div', 'global-search');
const search = element('input');
search.type = 'search';
search.name = 'search';
search.setAttribute('aria-label', '搜索词条');
search.autocomplete = 'off';
search.placeholder = '搜索词条、关键词…';
const hotkey = element('kbd', 'search-key', '/');
hotkey.setAttribute('aria-hidden', 'true');
const clearSearch = button('清除搜索', 'icon-button search-clear', 'close', true);
searchBox.append(icon('search'), search, hotkey, clearSearch);

const views = element('nav', 'view-switch');
views.setAttribute('aria-label', '视图');
const workbenchLink = button('工作台', 'view-button', 'workbench');
const catalogLink = button('速查网格', 'view-button', 'grid');
views.append(workbenchLink, catalogLink);
headerInner.append(brandGroup, searchBox, views);
header.append(headerInner);

const layout = element('div', 'app-layout');
const sidebarSlot = element('aside', 'sidebar-slot');
const main = element('main', 'main-content');
main.id = 'main-content';
main.tabIndex = -1;
layout.append(sidebarSlot, main);
const { dialog: drawer } = openableDialog('mobile-drawer', '词条目录', 'drawer-title');
drawer.id = 'mobile-directory';
drawerToggle.setAttribute('aria-controls', drawer.id);

const live = element('p', 'sr-only');
live.setAttribute('role', 'status');
const notice = element('p', 'notice');
notice.setAttribute('role', 'status');
notice.hidden = true;

function announce(message: string): void {
  live.textContent = message;
}

function showNotice(message: string): void {
  notice.textContent = message;
  notice.hidden = false;
  window.clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => { notice.hidden = true; }, 5500);
}

const browseAll = () => navigate(allDemosRoute, { focus: true });
const browseFavorites = () => navigate({ ...allDemosRoute, favoritesOnly: true }, { focus: true });
const selectDemo = (key: DemoKey) => navigate({ view: 'workbench', demo: key }, { focus: true });
const changeCategory = (category: string) => navigate({ ...lastCatalog, category });
const browseCategory = (category: string) => navigate({ ...allDemosRoute, category }, { focus: true });

const sidebar = createSidebarTree({
  browseAll,
  browseFavorites,
  selectDemo,
  addCustomDemo: () => {
    closeDrawer();
    const currentCategory = route.view === 'catalog'
      ? route.category
      : demos.find((demo) => demoKey(demo) === lastDemo)?.categoryId;
    editor.open(currentCategory ?? '');
  },
});
const workbench = createWorkbenchView({
  browseAll,
  browseCategory,
  selectDemo,
  toggleFavorite,
  toggleSelected,
  changePlatform,
  editCustomDemo: (demo) => editor.open(demo.categoryId, demo),
  announce,
});
const catalog = createCatalogGrid({
  changeCategory,
  toggleFavorites: () => navigate({ ...lastCatalog, favoritesOnly: !lastCatalog.favoritesOnly }),
  clearFilters: browseAll,
  selectDemo,
  toggleFavorite,
  toggleSelected,
});
const composer = createComposerModal({
  removeDemo: (key) => {
    selection.delete(key);
    refreshComposer();
  },
  clearSelection: () => {
    selection.clear();
    refreshComposer();
  },
  changePlatform,
});
const editor = createCustomDemoModal({ save: storeCustomDemo, remove: removeCustomDemo });
main.append(workbench.root, catalog.root);
app.append(skip, header, layout, composer.dock, live, notice, drawer, composer.dialog, editor.dialog);

function rebuildLibrary(): void {
  demos = [...builtInDemos, ...customDemos].sort((first, second) => {
    const firstOrder = getCategory(first.categoryId)?.order ?? 0;
    const secondOrder = getCategory(second.categoryId)?.order ?? 0;
    return firstOrder - secondOrder || (first.order ?? Infinity) - (second.order ?? Infinity);
  });
}

function refreshComposer(): void {
  const byKey = new Map(demos.map((demo) => [demoKey(demo), demo]));
  const selected: LibraryDemo[] = [];
  for (const key of selection) {
    const demo = byKey.get(key);
    if (demo) selected.push(demo);
  }
  composer.update({ demos: selected, platform });
  render();
}

function render(): void {
  const current = route;
  const inCatalog = current.view === 'catalog';
  workbench.root.hidden = inCatalog;
  catalog.root.hidden = !inCatalog;
  workbenchLink.setAttribute('aria-current', inCatalog ? 'false' : 'page');
  catalogLink.setAttribute('aria-current', inCatalog ? 'page' : 'false');
  const query = inCatalog ? current.query : '';
  if (search.value !== query) search.value = query;
  clearSearch.hidden = !query;
  hotkey.hidden = !!query;

  const matches = searchDemos(demos, query);
  let activeDemo: DemoKey | null = null;
  if (inCatalog) {
    lastCatalog = current;
    const results = matches.filter((demo) => (
      (!lastCatalog.category || demo.categoryId === lastCatalog.category) &&
      (!lastCatalog.favoritesOnly || favorites.has(demoKey(demo)))
    ));
    catalog.update({ demos: results, route: current, favorites, selection });
    workbench.deactivate();
  } else {
    const found = demos.findIndex((demo) => demoKey(demo) === current.demo);
    const index = found < 0 ? 0 : found;
    const demo = demos[index];
    activeDemo = demo ? demoKey(demo) : null;
    lastDemo = activeDemo;
    workbench.update({
      demo,
      previous: demos[index - 1],
      next: demos[index + 1],
      favorite: !!activeDemo && favorites.has(activeDemo),
      selected: !!activeDemo && selection.has(activeDemo),
      platform,
    });
  }

  sidebar.update({
    demos: matches,
    total: demos.length,
    favoriteCount: demos.filter((demo) => favorites.has(demoKey(demo))).length,
    activeDemo,
    activeShortcut: inCatalog ? (current.favoritesOnly ? 'favorites' : current.category || query ? null : 'all') : null,
    searching: !!query.trim(),
  });
}

function navigate(next: Route, { replace = false, focus = false } = {}): void {
  closeDrawer();
  const hash = routeHash(next);
  if (hash !== routeHash(route)) {
    try {
      if (replace) window.history.replaceState(null, '', hash);
      else window.history.pushState(null, '', hash);
    } catch {
      window.location.hash = hash.slice(1);
    }
    route = next;
    render();
  }
  if (focus) {
    window.scrollTo(0, 0);
    (next.view === 'catalog' ? catalog.heading : workbench.heading).focus({ preventScroll: true });
  }
}

function toggleFavorite(key: DemoKey): void {
  if (favorites.has(key)) favorites.delete(key);
  else favorites.add(key);
  if (!saveFavorites(favorites)) showNotice('当前浏览器无法保存收藏，刷新前仍可查看。');
  render();
}

function toggleSelected(key: DemoKey): void {
  if (selection.has(key)) selection.delete(key);
  else selection.add(key);
  refreshComposer();
}

function changePlatform(id: string): void {
  platform = getPlatform(id);
  refreshComposer();
}

function storeCustomDemo(demo: CustomDemoDefinition, previousKey: DemoKey | undefined): void {
  customDemos = customDemos.filter((entry) => demoKey(entry) !== previousKey);
  customDemos.push(demo);
  const key = demoKey(demo);
  if (previousKey && previousKey !== key) {
    if (favorites.delete(previousKey)) {
      favorites.add(key);
      saveFavorites(favorites);
    }
    selection = new Set([...selection].map((entry) => entry === previousKey ? key : entry));
  }
  if (!saveCustomDemos(customDemos)) showNotice('当前浏览器无法保存词条，刷新前仍可使用。');
  rebuildLibrary();
  selectDemo(key);
  refreshComposer();
}

function removeCustomDemo(key: DemoKey): void {
  customDemos = customDemos.filter((demo) => demoKey(demo) !== key);
  if (favorites.delete(key)) saveFavorites(favorites);
  selection.delete(key);
  if (!saveCustomDemos(customDemos)) showNotice('当前浏览器无法保存此次删除，刷新后可能恢复。');
  rebuildLibrary();
  browseAll();
  refreshComposer();
}

const narrow = window.matchMedia('(max-width: 60rem)');
function closeDrawer(): void {
  if (!drawer.open) return;
  drawerToggle.setAttribute('aria-expanded', 'false');
  drawer.close();
}

function positionSidebar(): void {
  if (narrow.matches) drawer.append(sidebar.root);
  else {
    closeDrawer();
    sidebarSlot.append(sidebar.root);
  }
}
narrow.addEventListener('change', positionSidebar);
drawerToggle.addEventListener('click', () => {
  drawer.showModal();
  drawerToggle.setAttribute('aria-expanded', 'true');
});
drawer.addEventListener('close', () => drawerToggle.setAttribute('aria-expanded', 'false'));

skip.addEventListener('click', (event) => {
  event.preventDefault();
  main.focus();
});
brand.addEventListener('click', (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate({ view: 'workbench', demo: null }, { focus: true });
});
workbenchLink.addEventListener('click', () => navigate({ view: 'workbench', demo: lastDemo }, { focus: true }));
catalogLink.addEventListener('click', () => navigate(lastCatalog, { focus: true }));

function updateSearch(): void {
  const basis = route.view === 'catalog' ? route : allDemosRoute;
  navigate({ ...basis, query: search.value }, { replace: route.view === 'catalog' });
}
search.addEventListener('input', (event) => {
  if (!(event instanceof InputEvent) || !event.isComposing) updateSearch();
});
search.addEventListener('compositionend', updateSearch);
clearSearch.addEventListener('click', () => {
  search.value = '';
  updateSearch();
  search.focus();
});
document.addEventListener('keydown', (event) => {
  const target = event.target;
  const editing = target instanceof HTMLElement &&
    (target.isContentEditable || target.matches('input, textarea, select'));
  const shortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
  if (!document.querySelector('dialog[open]') && (shortcut || (event.key === '/' && !editing))) {
    event.preventDefault();
    search.focus();
    search.select();
  }
});

window.addEventListener('hashchange', () => {
  const next = readRoute(window.location.hash);
  if (routeHash(next) === routeHash(route)) return;
  route = next;
  render();
});

positionSidebar();
rebuildLibrary();
refreshComposer();
