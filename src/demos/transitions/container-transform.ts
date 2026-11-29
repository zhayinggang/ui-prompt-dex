import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { icon } from '../../ui/icons';
import { motionEnabled, play } from '../../ui/preview';

export default {
  id: 'container-transform',
  categoryId: 'transitions',
  name: '容器变形转场',
  nameEn: 'Container Transform',
  order: 30,
  summary: '让悬浮按钮或胶囊标签无缝形变为展开后的表单或详情面板，收起时原路缩回按钮形态。',
  explanation: '像把一只折叠起来的千纸鹤当场展开成一张信纸，容器的边框、背景色和圆角连续变化，不会出现生硬的弹窗突兀切入。',
  tags: ['容器变形', 'Container Transform', 'FAB', 'Morph', 'Material 3', '胶囊展开', 'FLIP'],
  prompt: {
    requirements: [
      '使用同一容器或 FLIP 坐标映射，将触发态（如悬浮按钮/胶囊）的宽高、圆角与背景色在 320–400 ms 内连续变形为展开面板，缓动采用 emphasized-decelerate（如 cubic-bezier(0.2, 0.8, 0.2, 1)）。',
      '触发态内容在前 90 ms 快速淡出，展开态正文在后 200 ms 错峰淡入，避免缩放过程中文字被拉伸变形。',
      '打开后自动聚焦到展开面板的首个交互元素，支持 Escape 键或关闭按钮反向收缩回原按钮并将焦点归还。',
    ],
    acceptance: [
      '展开与收起过程中容器边界连续过渡，无内容挤压变形或闪烁。',
      '键盘可完成触发、操作与关闭，开启 prefers-reduced-motion 时直接切换形态。',
    ],
  },
  preview: {
    hint: '点击「新建笔记」胶囊，观察容器平滑变形为编辑卡片。',
    styles: `
      .morph-stage { display: grid; place-items: center; width: 100%; min-height: 13.5rem; }
      .morph-shell {
        overflow: clip; border: 1px solid rgba(255, 255, 255, 0.2);
        background: linear-gradient(135deg, #4f46e5, #6366f1); color: #ffffff;
        border-radius: 999px; box-shadow: 0 12px 28px rgba(79, 70, 229, 0.38);
      }
      .morph-shell[data-open="true"] {
        width: min(100%, 21rem); border-radius: var(--radius-lg);
        background: var(--plate); color: var(--ink); border-color: var(--rule);
        box-shadow: 0 20px 40px rgba(2, 6, 23, 0.42);
      }
      .morph-trigger {
        display: inline-flex; align-items: center; gap: var(--space-2);
        min-height: 2.875rem; padding: 0 var(--space-5); border: 0;
        background: transparent; color: inherit; font-size: 0.875rem; font-weight: 650;
      }
      .morph-panel { display: grid; gap: var(--space-3); padding: var(--space-4); }
      .morph-head { display: flex; align-items: center; justify-content: space-between; font-size: 0.9375rem; font-weight: 700; }
      .morph-input {
        width: 100%; padding: 0.5rem 0.75rem; border-radius: var(--radius-sm);
        border: 1px solid var(--field-rule); background: var(--well); color: var(--ink);
        font-family: var(--app-font); font-size: 0.875rem;
      }
      .morph-actions { display: flex; justify-content: flex-end; gap: var(--space-2); }
      .scene .morph-close { min-height: 2rem; min-width: 2rem; padding: 0; background: var(--well); color: var(--muted); border-color: var(--rule); }
      .scene .morph-save { min-height: 2.125rem; padding: 0 var(--space-3); background: var(--rust); border-color: var(--rust); color: #ffffff; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'morph-stage');
      const shell = element('div', 'morph-shell');
      const trigger = element('button', 'morph-trigger');
      trigger.type = 'button';
      trigger.append(icon('plus'), element('span', '', '新建快速笔记'));

      const panel = element('div', 'morph-panel');
      panel.hidden = true;
      const head = element('div', 'morph-head');
      const closeBtn = button('收起', 'demo-control morph-close', 'close', true);
      head.append(element('span', '', '快速笔记'), closeBtn);
      const input = element('input', 'morph-input');
      input.type = 'text';
      input.placeholder = '记录一条新的灵感…';
      input.setAttribute('aria-label', '笔记内容');
      const actions = element('div', 'morph-actions');
      const saveBtn = button('保存并收起', 'demo-control morph-save', 'check');
      actions.append(saveBtn);
      panel.append(head, input, actions);

      shell.append(trigger, panel);
      stage.append(shell);
      const status = element('p', 'demo-caption', '当前形态：胶囊触发按钮');
      status.setAttribute('aria-live', 'polite');
      stack.append(stage, status);
      host.append(stack);

      let open = false;
      let animation: Animation | undefined;

      function setOpen(next: boolean, focus: boolean): void {
        const before = shell.getBoundingClientRect();
        animation?.cancel();
        open = next;
        shell.dataset.open = String(open);
        trigger.hidden = open;
        panel.hidden = !open;
        status.textContent = open ? '当前形态：展开编辑卡片' : '当前形态：胶囊触发按钮';

        if (motionEnabled()) {
          const after = shell.getBoundingClientRect();
          if (after.width && after.height) {
            animation = play(shell, [
              {
                transformOrigin: 'center center',
                transform: `translate(${before.left - after.left + (before.width - after.width) / 2}px, ${before.top - after.top + (before.height - after.height) / 2}px) scale(${before.width / after.width}, ${before.height / after.height})`,
              },
              { transformOrigin: 'center center', transform: 'none' },
            ], { duration: 360, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
          }
        }
        if (focus) (open ? input : trigger).focus();
      }

      trigger.addEventListener('click', () => setOpen(true, true));
      closeBtn.addEventListener('click', () => setOpen(false, true));
      saveBtn.addEventListener('click', () => {
        const text = input.value.trim();
        input.value = '';
        setOpen(false, true);
        if (text) status.textContent = `已保存「${text}」并收起容器`;
      });
      host.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && open) setOpen(false, true);
      });

      return {
        replay() {
          setOpen(!open, false);
        },
        destroy() { animation?.cancel(); },
      };
    },
  },
} satisfies DemoDefinition;
