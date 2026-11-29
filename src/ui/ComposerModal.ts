import { composePrompt } from '../core/composer';
import { demoKey } from '../core/types';
import type { DemoKey, LibraryDemo, PlatformDefinition } from '../core/types';
import { copyControl } from './clipboard';
import { activeControlKey, button, element, openableDialog, platformField, restoreControlFocus } from './dom';
import { icon } from './icons';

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
  const dock = element('div', 'composer-dock');
  const dockIcon = element('span', 'dock-icon');
  dockIcon.append(icon('layers'));
  const dockText = element('div', 'dock-text');
  const dockTitle = element('p', 'dock-title', 'Prompt 拼装');
  const count = element('span', 'dock-count');
  count.setAttribute('aria-live', 'polite');
  dockText.append(dockTitle, count);
  const open = button('打开拼装', 'button dock-button');
  open.setAttribute('aria-haspopup', 'dialog');
  dock.append(dockIcon, dockText, open);

  const { dialog } = openableDialog('app-dialog composer-dialog', '组合 Prompt 工作台', 'composer-title');
  const body = element('div', 'dialog-body composer-body');
  const settings = element('div', 'composer-settings');
  const selectionHeader = element('div', 'composer-subheader');
  const selectionTitle = element('h3', '', '已选词条');
  const clear = button('清空', 'button button-quiet');
  clear.addEventListener('click', actions.clearSelection);
  selectionHeader.append(selectionTitle, clear);
  const selected = element('ul', 'selected-demos');
  const { field: platform, select } = platformField('composer-platform', actions.changePlatform);

  const scenarioLabel = element('label', 'scenario-field');
  const scenario = element('textarea', 'text-control');
  scenario.name = 'scenario';
  scenario.rows = 4;
  scenario.maxLength = 4000;
  scenario.placeholder = '例如，用户点开音乐专辑，封面转场至详情页，再显示逐字歌词。';
  scenarioLabel.append(element('span', 'field-label', '业务场景（选填）'), scenario);
  settings.append(selectionHeader, selected, platform, scenarioLabel);

  const result = element('div', 'composer-result');
  const resultHeader = element('div', 'composer-subheader');
  const output = element('textarea', 'prompt-output composer-output');
  output.readOnly = true;
  output.spellcheck = false;
  output.setAttribute('aria-label', '组合提示词');
  output.placeholder = '选中词条后，这里会显示组合提示词。';
  const status = element('p', 'sr-only');
  status.setAttribute('role', 'status');
  const copy = copyControl(output, (message) => {
    status.textContent = message;
  });
  resultHeader.append(element('h3', '', '组合提示词'), copy.control);
  result.append(resultHeader, output, status);
  body.append(settings, result);
  dialog.append(body);
  open.addEventListener('click', () => dialog.showModal());

  let state: ComposerState | undefined;

  function renderPrompt(): void {
    output.value = state ? composePrompt({ ...state, scenario: scenario.value }) : '';
    output.scrollTop = 0;
    copy.reset();
  }

  scenario.addEventListener('input', renderPrompt);

  function update(newState: ComposerState): void {
    const focusKey = activeControlKey(selected);
    const focusedClear = document.activeElement === clear;
    state = newState;
    count.textContent = `已选 ${state.demos.length} 项`;
    clear.hidden = !state.demos.length;
    const rows = state.demos.map((demo) => {
      const key = demoKey(demo);
      const row = element('li', 'selected-demo');
      const remove = button(`移出 ${demo.name}`, 'icon-button', 'close', true);
      remove.dataset.focusKey = key;
      remove.addEventListener('click', () => actions.removeDemo(key));
      row.append(element('span', '', demo.name), remove);
      return row;
    });
    selected.replaceChildren(...rows);
    if (!rows.length) selected.append(element('li', 'selected-empty', '在词条上点击「加入拼装」即可添加。'));
    if (focusedClear || (focusKey && !state.demos.some((demo) => demoKey(demo) === focusKey))) {
      const fallback = selected.querySelector('button') ?? scenario;
      fallback.focus({ preventScroll: true });
    } else {
      restoreControlFocus(selected, focusKey);
    }
    select.value = state.platform.id;
    renderPrompt();
  }

  return { dock, dialog, update };
}
