import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'bottom-sheet',
  categoryId: 'components',
  name: '底部抽屉',
  nameEn: 'Bottom Sheet',
  order: 10,
  summary: '从屏幕底部顺滑滑出半屏浮层，在不离开当前页面的前提下完成筛选、排序或操作确认。',
  explanation: '像从桌边拉出一格抽屉拿工具，背景页面依然若隐若现，用完推回去就能无缝回到原来的阅读位置。',
  tags: ['bottom sheet', '抽屉', '浮层', '弹窗', '半屏弹窗', 'Action Sheet', 'Drawer'],
  prompt: {
    requirements: [
      '面板顶部带圆角与拖拽指示条，从底部以 280–340 ms 缓出曲线滑入，同时背景叠加半透明遮罩（scrim）保留上下文感知。',
      '支持点击遮罩、点击关闭按钮、按 Escape 键以及移动端下滑手势关闭；打开时锁定背景滚动并管理焦点（Focus Trap），关闭后将焦点归还触发按钮。',
      '适配移动端底部安全区（env(safe-area-inset-bottom)）与长列表内部滚动，prefers-reduced-motion 下直接切换显隐。',
    ],
    acceptance: [
      '纯键盘即可完成打开、切换选项与 Esc 关闭，焦点流转无丢失。',
      '面板打开期间背景区域无法被误触或聚焦，关闭后页面滚动位置保持不变。',
    ],
  },
  preview: {
    hint: '点击「排序选项」拉起底部抽屉，点击遮罩、选定选项或按 Esc 均可关闭。',
    styles: `
      .sheet-frame {
        position: relative; display: grid; place-items: center; width: min(100%, 21.5rem); height: 17rem;
        overflow: clip; border-radius: var(--radius-md); border: 1px solid var(--stage-rule);
        background: var(--well); color: var(--ink); box-shadow: 0 16px 32px rgba(2, 6, 23, 0.4);
      }
      .sheet-background { display: grid; justify-items: center; gap: var(--space-3); }
      .sheet-status { font-size: 0.875rem; color: var(--muted); font-weight: 500; }
      .sheet-scrim { position: absolute; inset: 0; opacity: 0; pointer-events: none; background: rgba(15, 23, 42, 0.45); backdrop-filter: blur(2px); transition: opacity 240ms ease-out; }
      .sheet-panel {
        display: grid; gap: var(--space-2); position: absolute; inset-inline: 0; bottom: 0;
        padding: var(--space-2) var(--space-4) var(--space-4);
        border-radius: var(--radius-lg) var(--radius-lg) 0 0;
        background: var(--plate); color: var(--ink); border-top: 1px solid var(--rule);
        box-shadow: 0 -10px 28px rgba(15, 23, 42, 0.16);
        transform: translateY(102%); transition: transform 300ms cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .sheet-handle { width: 2.25rem; height: 0.25rem; margin: 0.125rem auto 0.25rem; border-radius: 999px; background: var(--field-rule); }
      .sheet-frame[data-open="true"] .sheet-panel { transform: translateY(0); }
      .sheet-frame[data-open="true"] .sheet-scrim { opacity: 1; pointer-events: auto; }
      .sheet-header { display: flex; justify-content: space-between; align-items: center; gap: var(--space-2); font-size: 0.9375rem; font-weight: 700; }
      .sheet-panel button { flex-wrap: nowrap; }
      .scene .sheet-panel .sheet-choice {
        width: 100%; justify-content: flex-start; border-radius: var(--radius-sm);
        background: var(--well); color: var(--ink); border-color: var(--rule);
      }
      .scene .sheet-panel .sheet-choice:hover { background: var(--rust-wash); border-color: #c7d2fe; color: var(--rust-dark); }
      .sheet-panel button:focus-visible { outline: 2px solid var(--rust); outline-offset: 1px; }
    `,
    mount(host) {
      const frame = element('div', 'sheet-frame');
      const background = element('div', 'sheet-background');
      const status = element('p', 'sheet-status', '当前按更新时间排序');
      status.setAttribute('aria-live', 'polite');
      const trigger = button('排序选项', 'demo-control', 'down');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', 'demo-sort-sheet');
      background.append(status, trigger);

      const scrim = element('div', 'sheet-scrim');
      scrim.setAttribute('aria-hidden', 'true');
      const pane = element('section', 'sheet-panel');
      pane.id = 'demo-sort-sheet';
      pane.setAttribute('aria-label', '排序方式');
      pane.inert = true;
      const handle = element('div', 'sheet-handle');
      handle.setAttribute('aria-hidden', 'true');
      const header = element('div', 'sheet-header');
      const close = button('关闭排序面板', 'demo-control', 'close', true);
      header.append(element('p', '', '选择排序方式'), close);
      pane.append(handle, header);
      for (const label of ['按更新时间排序', '按名称字母排序']) {
        const choose = button(label, 'demo-control sheet-choice');
        choose.addEventListener('click', () => {
          status.textContent = `当前${label}`;
          setOpen(false, true);
        });
        pane.append(choose);
      }
      frame.append(background, scrim, pane);
      host.append(frame);
      let open = false;

      function setOpen(value: boolean, focus: boolean): void {
        open = value;
        frame.dataset.open = String(open);
        trigger.setAttribute('aria-expanded', String(open));
        if (open) {
          pane.inert = false;
          if (focus) close.focus();
          background.inert = true;
        } else {
          background.inert = false;
          if (focus) trigger.focus();
          pane.inert = true;
        }
      }
      trigger.addEventListener('click', () => setOpen(true, true));
      close.addEventListener('click', () => setOpen(false, true));
      scrim.addEventListener('click', () => setOpen(false, true));
      host.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && open) setOpen(false, true);
      });
      return { replay: () => setOpen(!open, false) };
    },
  },
} satisfies DemoDefinition;
