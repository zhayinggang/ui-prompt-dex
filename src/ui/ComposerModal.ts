import { composePrompt } from '../core/composer';
import { demoKey } from '../core/types';
import type { DemoKey, LibraryDemo, PlatformDefinition } from '../core/types';
import { copyControl } from './clipboard';
import { activeControlKey, button, element, openableDialog, platformField, restoreControlFocus, setButtonLabel } from './dom';
import { icon } from './icons';

const scenarioTemplates = [
  {
    name: 'K 歌录制页全套',
    text: '设计 K 歌录制页。播放伴奏时逐字点亮歌词，同步展示当前段落与人声音高。录制结束后进入试听与重录流程。',
  },
  {
    name: '极简音乐播放页',
    text: '设计音乐播放与歌单页。歌单滚动时从悬浮顶栏下方渐隐，点击底部迷你播放条展开全屏黑胶播放器，并保留暂停时的唱片角度。',
  },
  {
    name: '克制风数据看板',
    text: '设计中性色数据看板。顶部提供时间范围与分组筛选，概览卡展示主要指标，图表与明细表支持查看趋势及下钻。',
  },
] as const;

interface ComposerActions {
  removeDemo(key: DemoKey): void;
  clearSelection(): void;
  changePlatform(id: string): void;
}

interface ComposerState {
  readonly demos: readonly LibraryDemo[];
  readonly platform: PlatformDefinition;
}

export function createComposerModal(actions: ComposerActions) {
  const trigger = button('拼装台', 'button button-primary header-composer');
  const dock = element('div', 'composer-dock');
  dock.hidden = true;
  dock.setAttribute('role', 'region');
  dock.setAttribute('aria-label', '拼装台已选词条');
  const dockCount = element('span', 'dock-count');
  const dockSelection = element('ul', 'dock-selection');
  const dockOpen = button('生成组合 Prompt', 'button button-on-dark dock-button', 'arrow');
  dock.append(dockCount, dockSelection, dockOpen);

  const { dialog } = openableDialog('app-dialog composer-dialog', 'AI 提示词拼装工作台', 'composer-title');
  dialog.id = 'prompt-composer';
  for (const control of [trigger, dockOpen]) {
    control.setAttribute('aria-haspopup', 'dialog');
    control.setAttribute('aria-controls', dialog.id);
    control.addEventListener('click', () => dialog.showModal());
  }
  dialog.addEventListener('close', () => {
    if (document.activeElement === document.body) trigger.focus({ preventScroll: true });
  });

  const body = element('div', 'dialog-body composer-body');
  const scenarioSection = element('section', 'composer-section');
  const scenarioLabel = element('label', 'field-label', '业务场景（选填）');
  const scenario = element('textarea', 'text-control scenario-input');
  scenario.id = 'composer-scenario';
  scenario.name = 'scenario';
  scenario.rows = 3;
  scenario.maxLength = 4000;
  scenario.placeholder = '描述页面、使用场景或交互顺序。';
  scenarioLabel.htmlFor = scenario.id;
  const templates = element('div', 'scenario-templates');
  templates.setAttribute('role', 'group');
  templates.setAttribute('aria-label', '快捷场景模板');
  const templateButtons = scenarioTemplates.map(({ name, text }) => {
    const control = button(name, 'filter-button template-button');
    control.setAttribute('aria-pressed', 'false');
    control.addEventListener('click', () => {
      scenario.value = text;
      renderPrompt();
    });
    templates.append(control);
    return { control, text };
  });
  scenarioSection.append(scenarioLabel, templates, scenario);

  const selectionSection = element('section', 'composer-section');
  const selectionHeader = element('div', 'composer-subheader');
  const selectionTitle = element('h3', 'field-label', '已选词条');
  const clear = button('清空', 'button button-quiet composer-clear');
  clear.addEventListener('click', actions.clearSelection);
  selectionHeader.append(selectionTitle, clear);
  const selected = element('ul', 'selected-demos');
  selectionSection.append(selectionHeader, selected);

  const result = element('section', 'composer-section');
  const resultHeader = element('div', 'composer-subheader');
  const resultTitle = element('h3', 'field-label', '组合提示词');
  const target = element('div', 'composer-target');
  const { field: platform, select } = platformField('composer-platform', actions.changePlatform);
  target.append(element('span', '', '目标端'), platform);
  resultHeader.append(resultTitle, target);
  const output = element('textarea', 'prompt-output composer-output');
  output.readOnly = true;
  output.spellcheck = false;
  output.setAttribute('aria-label', '组合提示词');
  output.placeholder = '加入词条后，这里会生成组合提示词。';
  const status = element('p', 'sr-only');
  status.setAttribute('role', 'status');
  const copy = copyControl({
    label: '一键复制完整 Prompt',
    classes: 'button-primary composer-copy',
    readText: () => output.value,
    field: output,
    announce: (message) => { status.textContent = message; },
  });
  copy.reset();
  result.append(resultHeader, output, status);

  const footer = element('footer', 'dialog-footer composer-footer');
  const continueBrowsing = button('继续挑选', 'button button-secondary');
  continueBrowsing.addEventListener('click', () => dialog.close());
  footer.append(continueBrowsing, copy.control);
  body.append(scenarioSection, selectionSection, result);
  dialog.append(body, footer);

  let state: ComposerState | undefined;

  function renderPrompt(): void {
    for (const { control, text } of templateButtons) {
      control.setAttribute('aria-pressed', String(scenario.value === text));
    }
    const value = state ? composePrompt({ ...state, scenario: scenario.value }) : '';
    if (output.value !== value) {
      output.value = value;
      output.scrollTop = 0;
      copy.reset();
    }
  }

  function renderSelection(list: HTMLUListElement, demos: readonly LibraryDemo[], fallback: HTMLElement): void {
    const focusKey = activeControlKey(list);
    const rows = demos.map((demo) => {
      const key = demoKey(demo);
      const row = element('li');
      const remove = button(demo.name, 'selection-chip');
      remove.append(icon('close'));
      remove.setAttribute('aria-label', `移出 ${demo.name}`);
      remove.title = `移出 ${demo.name}`;
      remove.dataset.focusKey = key;
      remove.addEventListener('click', () => actions.removeDemo(key));
      row.append(remove);
      return row;
    });
    list.replaceChildren(...rows);
    if (focusKey && !demos.some((demo) => demoKey(demo) === focusKey)) {
      (rows[0]?.querySelector('button') ?? fallback).focus({ preventScroll: true });
    } else {
      restoreControlFocus(list, focusKey);
    }
  }

  scenario.addEventListener('input', renderPrompt);

  function update(newState: ComposerState): void {
    state = newState;
    const { demos, platform } = state;
    const count = demos.length;
    setButtonLabel(trigger, `拼装台 (${count})`);
    dockCount.textContent = String(count);
    dockCount.setAttribute('aria-label', `已选 ${count} 项`);
    renderSelection(dockSelection, demos, trigger);
    dock.hidden = !count;
    selectionTitle.textContent = `已选词条 (${count})`;
    const focusedClear = document.activeElement === clear;
    clear.hidden = !count;
    renderSelection(selected, demos, scenario);
    if (!count) selected.append(element('li', 'selected-empty', '在词条上点击「加入拼装台」即可添加。'));
    if (focusedClear && !count) scenario.focus({ preventScroll: true });
    select.value = platform.id;
    renderPrompt();
  }

  return { trigger, dock, dialog, update };
}
