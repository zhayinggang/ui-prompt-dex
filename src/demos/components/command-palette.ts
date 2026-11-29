import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { icon } from '../../ui/icons';

export default {
  id: 'command-palette',
  categoryId: 'components',
  name: '命令面板',
  nameEn: 'Command Palette (⌘K)',
  order: 30,
  summary: '键盘优先的全局快捷指令浮层，支持实时模糊筛选、方向键切换与快捷键提示，无需层层翻找菜单。',
  explanation: '像桌面上的 Spotlight 或 Raycast 搜索框，按下 ⌘K 呼出，敲几个字母、按一下回车就能直达任何功能。',
  tags: ['命令面板', 'Command Palette', 'Cmd+K', '⌘K', 'Spotlight', 'Raycast', '快捷指令', '键盘导航'],
  prompt: {
    requirements: [
      '支持全局 ⌘K / Ctrl+K 呼出并自动将光标聚焦在顶部搜索输入框内；输入时实时过滤分组指令列表，结果为空时给出清晰空状态提示。',
      '保持焦点停留在输入框中，通过上下方向键（ArrowUp/ArrowDown）配合 aria-activedescendant 移动高亮选中行，Enter 立即执行并关闭，Escape 取消并归还焦点。',
      '每条指令行包含图标、主名称与右侧键帽风格快捷键提示（kbd），底部附带精简键盘操作指引条，遮罩层点击可关闭。',
    ],
    acceptance: [
      '全程不碰鼠标即可完成输入筛选、上下选择、回车执行和 Esc 关闭。',
      '筛选结果变化时高亮项自动重置到首条可用结果，不会出现越界或无选中项。',
    ],
  },
  preview: {
    hint: '在输入框键入关键词筛选指令，或使用 ↑ / ↓ 方向键与 Enter 执行。',
    styles: `
      .cmd-box {
        width: min(100%, 23rem); border-radius: var(--radius-lg); overflow: hidden;
        border: 1px solid var(--rule); background: var(--plate); color: var(--ink);
        box-shadow: 0 20px 40px rgba(2, 6, 23, 0.45);
      }
      .cmd-input-row {
        display: flex; align-items: center; gap: 0.5rem; padding: 0.625rem 0.875rem;
        border-bottom: 1px solid var(--rule); color: var(--muted);
      }
      .cmd-input {
        width: 100%; min-width: 0; border: 0; outline: none; background: transparent;
        color: var(--ink); font-family: var(--app-font); font-size: 0.875rem;
      }
      .cmd-list { display: grid; gap: 0.125rem; margin: 0; padding: 0.375rem; list-style: none; max-height: 10.5rem; overflow-y: auto; }
      .cmd-item {
        display: flex; align-items: center; justify-content: space-between; gap: 0.5rem;
        width: 100%; padding: 0.5rem 0.625rem; border: 0; border-radius: var(--radius-sm);
        background: transparent; color: var(--ink); font-size: 0.8125rem; font-weight: 550; text-align: start;
      }
      .cmd-item[aria-selected="true"] { background: var(--rust-wash); color: var(--rust-dark); font-weight: 650; }
      .cmd-left { display: flex; align-items: center; gap: 0.5rem; }
      .cmd-kbd {
        padding: 0.125rem 0.375rem; border-radius: 0.25rem; border: 1px solid var(--rule);
        background: var(--well); color: var(--muted); font-family: var(--app-mono); font-size: 0.6875rem;
      }
      .cmd-empty { padding: var(--space-4); text-align: center; color: var(--muted); font-size: 0.8125rem; }
      .cmd-foot {
        display: flex; justify-content: space-between; padding: 0.4375rem 0.875rem;
        border-top: 1px solid var(--rule); background: var(--well); color: var(--muted); font-size: 0.75rem;
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const box = element('div', 'cmd-box');
      const inputRow = element('div', 'cmd-input-row');
      const input = element('input', 'cmd-input');
      input.type = 'search';
      input.placeholder = '输入指令或关键词（如 导出 / 主题）…';
      input.setAttribute('aria-label', '搜索快捷指令');
      inputRow.append(icon('search'), input, element('kbd', 'cmd-kbd', '⌘K'));

      const list = element('ul', 'cmd-list');
      list.setAttribute('role', 'listbox');
      const foot = element('div', 'cmd-foot');
      foot.append(element('span', '', '↑↓ 选择 · ↵ 执行'), element('span', '', 'Esc 清空'));
      box.append(inputRow, list, foot);

      const status = element('p', 'demo-caption', '支持键盘上下切换并回车执行');
      status.setAttribute('aria-live', 'polite');
      stack.append(box, status);
      host.append(stack);

      const commands = [
        { name: '新建设计词条', shortcut: 'N', glyph: 'plus' as const, keys: '新建 create new demo' },
        { name: '复制组合提示词', shortcut: '⌘C', glyph: 'copy' as const, keys: '复制 prompt copy' },
        { name: '导出离线单文件', shortcut: '⌘E', glyph: 'code' as const, keys: '导出 export html build' },
        { name: '切换到速查网格', shortcut: 'G', glyph: 'grid' as const, keys: '网格 grid catalog 视图' },
      ];

      let filtered = [...commands];
      let activeIndex = 0;

      function run(cmd: typeof commands[number]): void {
        status.textContent = `已执行指令：「${cmd.name}」`;
      }

      function render(): void {
        const q = input.value.trim().toLowerCase();
        filtered = commands.filter((c) => !q || c.name.toLowerCase().includes(q) || c.keys.toLowerCase().includes(q));
        if (activeIndex >= filtered.length) activeIndex = 0;
        list.replaceChildren();
        if (!filtered.length) {
          list.append(element('li', 'cmd-empty', '未找到匹配指令'));
          return;
        }
        filtered.forEach((cmd, idx) => {
          const li = element('li');
          const btn = element('button', 'cmd-item');
          btn.type = 'button';
          btn.setAttribute('role', 'option');
          btn.setAttribute('aria-selected', String(idx === activeIndex));
          const left = element('span', 'cmd-left');
          left.append(icon(cmd.glyph), element('span', '', cmd.name));
          btn.append(left, element('kbd', 'cmd-kbd', cmd.shortcut));
          btn.addEventListener('pointerenter', () => {
            activeIndex = idx;
            render();
          });
          btn.addEventListener('click', () => run(cmd));
          li.append(btn);
          list.append(li);
        });
      }

      input.addEventListener('input', () => {
        activeIndex = 0;
        render();
      });
      input.addEventListener('keydown', (e) => {
        if (!filtered.length) return;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          activeIndex = (activeIndex + 1) % filtered.length;
          render();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          activeIndex = (activeIndex - 1 + filtered.length) % filtered.length;
          render();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          const chosen = filtered[activeIndex];
          if (chosen) run(chosen);
        } else if (e.key === 'Escape') {
          input.value = '';
          activeIndex = 0;
          render();
        }
      });

      render();
      return {
        replay() {
          input.value = '';
          activeIndex = (activeIndex + 1) % commands.length;
          render();
          input.focus();
        },
      };
    },
  },
} satisfies DemoDefinition;
