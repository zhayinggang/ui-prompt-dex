import { getCategory } from '../core/categories';
import { composePrompt } from '../core/composer';
import { demoKey } from '../core/types';
import type { CustomDemoDefinition, DemoKey, LibraryDemo, PlatformDefinition, PreviewController } from '../core/types';
import { copyControl } from './clipboard';
import { button, element, platformField, setButtonLabel } from './dom';
import { icon } from './icons';
import previewStyles from './preview.css?inline';

interface WorkbenchActions {
  browseAll(): void;
  browseCategory(id: string): void;
  selectDemo(key: DemoKey): void;
  toggleFavorite(key: DemoKey): void;
  toggleSelected(key: DemoKey): void;
  changePlatform(id: string): void;
  editCustomDemo(demo: CustomDemoDefinition): void;
  announce(message: string): void;
}

interface WorkbenchState {
  readonly demo: LibraryDemo | undefined;
  readonly previous: LibraryDemo | undefined;
  readonly next: LibraryDemo | undefined;
  readonly favorite: boolean;
  readonly selected: boolean;
  readonly platform: PlatformDefinition;
}

export function createWorkbenchView(actions: WorkbenchActions) {
  const root = element('div', 'workbench');
  const heading = element('h1', 'page-title');
  heading.tabIndex = -1;
  const breadcrumb = element('nav', 'breadcrumbs');
  breadcrumb.setAttribute('aria-label', '当前位置');
  const library = button('词条库', 'breadcrumb-link');
  library.addEventListener('click', actions.browseAll);
  const categoryLink = button('', 'breadcrumb-link');
  breadcrumb.append(library, icon('right'), categoryLink);
  const previous = button('上一个词条', 'icon-button button-secondary', 'left', true);
  const next = button('下一个词条', 'icon-button button-secondary', 'right', true);
  const position = element('div', 'demo-position');
  position.append(breadcrumb, previous, next);

  const titleGroup = element('div', 'min-w-0');
  const englishName = element('p', 'page-subtitle');
  englishName.lang = 'en';
  titleGroup.append(heading, englishName);
  const titleRow = element('div', 'workbench-title-row');
  const buttons = element('div', 'workbench-actions');
  const edit = button('编辑词条', 'button button-secondary', 'edit');
  const favorite = button('收藏', 'button button-secondary favorite-button', 'star');
  const add = button('加入拼装', 'button button-primary add-button', 'plus');
  buttons.append(edit, favorite, add);
  titleRow.append(titleGroup, buttons);

  const preview = element('section', 'panel preview-panel');
  const previewHeader = element('header', 'panel-header');
  const previewTitle = element('h2', 'panel-title');
  const liveDot = element('span', 'preview-live-dot');
  liveDot.setAttribute('aria-hidden', 'true');
  previewTitle.append(liveDot, element('span', '', '交互预览'));
  const replay = button('重播', 'button button-quiet replay-button', 'replay');
  previewHeader.append(previewTitle, replay);
  const screen = element('div', 'preview-screen');
  const shadow = screen.attachShadow({ mode: 'open' });
  const hint = element('p', 'preview-hint');
  preview.append(previewHeader, screen, hint);

  const explanation = element('section', 'panel explanation-panel');
  const explanationTitle = element('h2', 'panel-title');
  explanationTitle.append(icon('book'), element('span', '', '大白话对照'));
  const definitions = element('dl', 'explanations');
  const summary = element('dd');
  const analogy = element('dd');
  definitions.append(element('dt', '', '效果'), summary, element('dt', '', '可以这样理解'), analogy);
  explanation.append(explanationTitle, definitions);
  const left = element('div', 'workbench-reference');
  left.append(preview, explanation);

  const promptPanel = element('section', 'panel prompt-panel');
  const promptHeader = element('header', 'panel-header');
  const promptTitle = element('h2', 'panel-title');
  promptTitle.append(icon('code'), element('span', '', 'AI Prompt'));
  const prompt = element('textarea', 'prompt-output');
  prompt.readOnly = true;
  prompt.spellcheck = false;
  prompt.setAttribute('aria-label', '词条提示词');
  const copy = copyControl(prompt, actions.announce);
  const { field, select } = platformField('workbench-platform', actions.changePlatform);
  const promptBody = element('div', 'prompt-body');
  promptHeader.append(promptTitle, copy.control);
  promptBody.append(field, prompt);
  promptPanel.append(promptHeader, promptBody);

  const columns = element('div', 'workbench-columns');
  columns.append(left, promptPanel);
  const empty = element('p', 'empty-panel', '还没有词条。可以从目录下方新建一条。');
  root.append(position, titleRow, columns, empty);

  let state: WorkbenchState | undefined;
  let mountedDemo: LibraryDemo | undefined;
  let player: PreviewController | undefined;

  categoryLink.addEventListener('click', () => {
    if (state?.demo) actions.browseCategory(state.demo.categoryId);
  });
  previous.addEventListener('click', () => {
    if (state?.previous) actions.selectDemo(demoKey(state.previous));
  });
  next.addEventListener('click', () => {
    if (state?.next) actions.selectDemo(demoKey(state.next));
  });
  edit.addEventListener('click', () => {
    if (state?.demo && !state.demo.preview) actions.editCustomDemo(state.demo);
  });
  favorite.addEventListener('click', () => {
    if (state?.demo) actions.toggleFavorite(demoKey(state.demo));
  });
  add.addEventListener('click', () => {
    if (state?.demo) actions.toggleSelected(demoKey(state.demo));
  });
  replay.addEventListener('click', () => player?.replay());

  function deactivate(): void {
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

  function update(newState: WorkbenchState): void {
    const { demo } = newState;
    state = newState;
    empty.hidden = !!demo;
    columns.hidden = !demo;
    buttons.hidden = !demo;
    heading.textContent = demo?.name ?? '工作台';
    englishName.textContent = demo?.nameEn ?? '';
    englishName.hidden = !demo?.nameEn;
    categoryLink.hidden = !demo;
    previous.disabled = !newState.previous;
    next.disabled = !newState.next;
    if (!demo) {
      deactivate();
      return;
    }

    categoryLink.textContent = getCategory(demo.categoryId)?.name ?? demo.categoryId;
    edit.hidden = !!demo.preview;
    preview.hidden = !demo.preview;
    summary.textContent = demo.summary;
    analogy.textContent = demo.explanation;
    if (demo !== mountedDemo) mountDemo(demo);
    favorite.setAttribute('aria-pressed', String(newState.favorite));
    add.setAttribute('aria-pressed', String(newState.selected));
    setButtonLabel(favorite, newState.favorite ? '已收藏' : '收藏', 'star');
    setButtonLabel(add, newState.selected ? '已加入' : '加入拼装', newState.selected ? 'check' : 'plus');
    select.value = newState.platform.id;
    const value = composePrompt({ demos: [demo], platform: newState.platform });
    if (prompt.value !== value) {
      prompt.value = value;
      prompt.scrollTop = 0;
      copy.reset();
    }
  }

  return { root, heading, update, deactivate };
}
