import { getCategory } from '../core/categories';
import { composePrompt } from '../core/composer';
import { getPlatformReference, platforms } from '../core/platforms';
import { demoKey } from '../core/types';
import type { CustomDemoDefinition, DemoKey, LibraryDemo, PlatformDefinition, PreviewController } from '../core/types';
import { copyControl } from './clipboard';
import { button, element, setButtonLabel } from './dom';
import { icon } from './icons';
import previewStyles from './preview.css?inline';

interface WorkbenchActions {
  browseCategory(id: string): void;
  selectDemo(key: DemoKey): void;
  toggleFavorite(key: DemoKey): void;
  toggleSelected(key: DemoKey): void;
  editCustomDemo(demo: CustomDemoDefinition): void;
  announce(message: string): void;
}

interface WorkbenchState {
  readonly demo: LibraryDemo | undefined;
  readonly previous: LibraryDemo | undefined;
  readonly next: LibraryDemo | undefined;
  readonly position: number;
  readonly total: number;
  readonly favorite: boolean;
  readonly selected: boolean;
  readonly platform: PlatformDefinition;
}

export function createWorkbenchView(actions: WorkbenchActions) {
  const root = element('div', 'workbench');
  const position = element('div', 'demo-position');
  const breadcrumb = element('nav', 'breadcrumbs');
  breadcrumb.setAttribute('aria-label', '当前位置');
  const categoryLink = button('', 'category-breadcrumb');
  const categoryPosition = element('span', 'demo-index');
  breadcrumb.append(categoryLink, element('span', 'breadcrumb-divider', '/'), categoryPosition);
  const steps = element('div', 'demo-steps');
  const previous = button('上一项', 'button button-secondary step-button', 'left');
  const next = button('下一项', 'button button-secondary step-button', 'right');
  steps.append(previous, next);
  position.append(breadcrumb, steps);

  const card = element('article', 'detail-card');
  const header = element('header', 'detail-header');
  const titleRow = element('div', 'workbench-title-row');
  const titleGroup = element('div', 'workbench-title-group');
  const heading = element('h1', 'page-title');
  heading.tabIndex = -1;
  const englishName = element('span', 'term-label');
  englishName.lang = 'en';
  titleGroup.append(heading, englishName);
  const buttons = element('div', 'workbench-actions');
  const edit = button('编辑词条', 'button button-secondary', 'edit');
  const favorite = button('收藏', 'button button-secondary favorite-button', 'star');
  const add = button('加入拼装台', 'button button-primary add-button', 'plus');
  buttons.append(edit, favorite, add);
  titleRow.append(titleGroup, buttons);
  const plainText = element('span');
  const plain = element('p', 'plain-language');
  plain.append(element('strong', '', '大白话'), plainText);
  header.append(titleRow, plain);

  const preview = element('section', 'preview-panel');
  const previewHeader = element('div', 'preview-header');
  const previewTitle = element('h2', 'panel-title');
  const liveDot = element('span', 'preview-live-dot');
  liveDot.setAttribute('aria-hidden', 'true');
  previewTitle.append(liveDot, element('span', '', '实时演示'));
  const previewTools = element('div', 'preview-tools');
  const replay = button('重播', 'button button-quiet replay-button', 'replay');
  const expand = button('放大', 'button button-quiet replay-button', 'expand');
  expand.setAttribute('aria-pressed', 'false');
  previewTools.append(replay, expand);
  previewHeader.append(previewTitle, previewTools);
  const screen = element('div', 'preview-screen');
  const shadow = screen.attachShadow({ mode: 'open' });
  const hint = element('p', 'preview-hint');
  preview.append(previewHeader, screen, hint);

  const explanation = element('section', 'explanation-panel');
  const explanationTitle = element('h2', 'panel-title', '核心原理');
  const summary = element('p');
  explanation.append(explanationTitle, summary);
  const left = element('div', 'workbench-column');
  left.append(preview, explanation);

  const references = element('section', 'references-panel');
  const referencesList = element('dl', 'references-list');
  references.append(element('h2', 'panel-title', '多端实现关键词'), referencesList);

  const promptPanel = element('section', 'prompt-panel');
  const promptHeader = element('h2', 'prompt-heading');
  const platformName = element('span');
  promptHeader.append(element('span', '', 'AI PROMPT'), element('span', 'prompt-divider', '·'), platformName);
  const prompt = element('textarea', 'prompt-output workbench-output');
  prompt.readOnly = true;
  prompt.spellcheck = false;
  prompt.setAttribute('aria-label', '词条提示词');
  const copy = copyControl({
    label: '一键复制此提示词',
    classes: 'button-on-dark',
    readText: () => prompt.value,
    field: prompt,
    announce: actions.announce,
  });
  const termCopy = copyControl({
    label: '仅复制术语名',
    classes: 'button-dark-secondary term-copy',
    readText: () => state?.demo?.nameEn || state?.demo?.name || '',
    announce: actions.announce,
  });
  const promptActions = element('div', 'prompt-actions');
  promptActions.append(copy.control, termCopy.control);
  promptPanel.append(promptHeader, prompt, promptActions);
  const right = element('div', 'workbench-column workbench-prompt-column');
  right.append(references, promptPanel);

  const columns = element('div', 'workbench-columns');
  columns.append(left, right);
  const empty = element('p', 'workbench-empty', '可以从目录下方新建一条词条。');
  card.append(header, columns, empty);
  root.append(position, card);

  let state: WorkbenchState | undefined;
  let mountedDemo: LibraryDemo | undefined;
  let player: PreviewController | undefined;

  function move(direction: 'previous' | 'next'): boolean {
    const demo = state?.[direction];
    if (!demo) return false;
    actions.selectDemo(demoKey(demo));
    return true;
  }

  categoryLink.addEventListener('click', () => {
    if (state?.demo) actions.browseCategory(state.demo.categoryId);
  });
  previous.addEventListener('click', () => move('previous'));
  next.addEventListener('click', () => move('next'));
  edit.addEventListener('click', () => {
    if (state?.demo && !state.demo.preview) actions.editCustomDemo(state.demo);
  });
  favorite.addEventListener('click', () => {
    if (state?.demo) actions.toggleFavorite(demoKey(state.demo));
  });
  add.addEventListener('click', () => {
    if (state?.demo) actions.toggleSelected(demoKey(state.demo));
  });
  let expanded = false;
  function setExpanded(next: boolean): void {
    expanded = next;
    preview.dataset.expanded = String(expanded);
    expand.setAttribute('aria-pressed', String(expanded));
    setButtonLabel(expand, expanded ? '还原' : '放大', expanded ? 'collapse' : 'expand');
  }
  expand.addEventListener('click', () => setExpanded(!expanded));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && expanded) setExpanded(false);
  });
  replay.addEventListener('click', () => player?.replay());

  function deactivate(): void {
    if (expanded) setExpanded(false);
    if (!mountedDemo) return;
    player?.destroy?.();
    shadow.replaceChildren();
    player = undefined;
    mountedDemo = undefined;
  }

  function mountDemo(demo: LibraryDemo): void {
    deactivate();
    mountedDemo = demo;
    if (!demo.preview) return;
    const style = element('style', '', [previewStyles, demo.preview.styles].join('\n'));
    const scene = element('div', 'scene');
    shadow.append(style, scene);
    player = demo.preview.mount(scene);
    hint.textContent = demo.preview.hint;
  }

  function renderReferences(demo: LibraryDemo, platform: PlatformDefinition): void {
    const rows: HTMLElement[] = [];
    for (const stack of platforms) {
      const reference = getPlatformReference(demo, stack);
      if (!reference) continue;
      const row = element('div', 'reference-row');
      row.append(element('dt', 'reference-platform', stack.name));
      row.classList.toggle('reference-active', stack.id === platform.id);
      const details = element('dd');
      const keyword = element('code', '', reference.keyword);
      if (reference.url) {
        const link = element('a', 'reference-link');
        link.href = reference.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.setAttribute('aria-label', `${stack.name} 官方参考：${reference.keyword}`);
        link.append(keyword, icon('arrow-up-right'));
        details.append(link);
      } else {
        details.append(keyword);
      }
      row.append(details);
      rows.push(row);
    }
    referencesList.replaceChildren(...rows);
    references.hidden = !rows.length;
  }

  function update(newState: WorkbenchState): void {
    const { demo, platform } = newState;
    const demoChanged = state?.demo !== demo;
    const referencesChanged = demoChanged || state?.platform !== platform;
    state = newState;
    empty.hidden = !!demo;
    columns.hidden = !demo;
    buttons.hidden = !demo;
    position.hidden = !demo;
    plain.hidden = !demo;
    heading.textContent = demo?.name ?? '工作台';
    englishName.textContent = demo?.nameEn ?? '';
    englishName.hidden = !demo?.nameEn;
    previous.disabled = !newState.previous;
    next.disabled = !newState.next;
    if (!demo) {
      deactivate();
      return;
    }

    const category = getCategory(demo.categoryId);
    setButtonLabel(categoryLink, category?.name ?? demo.categoryId, category?.icon);
    categoryPosition.textContent = `${newState.position} / ${newState.total}`;
    edit.hidden = !!demo.preview;
    preview.hidden = !demo.preview;
    plainText.textContent = demo.explanation;
    summary.textContent = demo.summary;
    if (demo !== mountedDemo) mountDemo(demo);
    if (referencesChanged) renderReferences(demo, platform);
    if (demoChanged) termCopy.reset();
    favorite.setAttribute('aria-pressed', String(newState.favorite));
    add.setAttribute('aria-pressed', String(newState.selected));
    setButtonLabel(favorite, newState.favorite ? '已收藏' : '收藏', 'star');
    setButtonLabel(add, newState.selected ? '已加入拼装台' : '加入拼装台', newState.selected ? 'check' : 'plus');
    platformName.textContent = platform.name;
    const value = composePrompt({ demos: [demo], platform });
    if (prompt.value !== value) {
      prompt.value = value;
      prompt.scrollTop = 0;
      copy.reset();
    }
  }

  return { root, heading, move, update, deactivate };
}
