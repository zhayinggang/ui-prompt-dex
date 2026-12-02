import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'cover-slide-up',
  categoryId: 'transitions',
  name: '底部全屏覆盖滑入',
  nameEn: 'Bottom Cover Slide-Up',
  order: 80,
  summary: '发布页、登录页或全屏编辑器从屏幕底部整页向上滑入覆盖当前界面，取消时顺原路向下退出。',
  explanation: '像把一张全新的空白画纸从桌面下沿直接推上来盖住草稿，画完或取消时再往下抽走，适合独立任务流。',
  tags: ['全屏滑入', 'Cover Vertical', 'Modal Present', '底部弹出', '发布页', 'Slide Up'],
  prompt: {
    requirements: [
      '目标全屏视图从 translateY(100%) 沿垂直方向以 320–380 ms 缓出曲线（cubic-bezier(0.2, 0.85, 0.2, 1)）滑入至 translateY(0)，关闭时以略快速度（260–300 ms）向下退出。',
      '顶部提供清晰的「取消 / 关闭」与主操作按钮，打开后将底层页面设为 inert 并把焦点移入新视图；支持按 Escape 键关闭并恢复原触发焦点。',
      '适配移动端上下安全区域，在 prefers-reduced-motion 下直接切换显隐而不执行长距离位移。',
    ],
    acceptance: [
      '打开与关闭过程流畅无滚动穿透，覆盖层完全遮挡底层界面。',
      '点击关闭或按 Esc 后焦点准确回到触发按钮，表单输入状态按业务规则清空或保留。',
    ],
  },
  preview: {
    hint: '点击「发起新任务」体验整页从底部覆盖滑入，点击关闭或按 Esc 退场。',
    styles: `
      .cover-phone {
        position: relative; width: min(100%, 20.5rem); height: 15.5rem; overflow: clip;
        border-radius: var(--radius-md); border: 1px solid var(--stage-rule);
        background: var(--well); color: var(--ink); box-shadow: 0 16px 32px rgba(2, 6, 23, 0.42);
      }
      .cover-base { display: grid; place-content: center; justify-items: center; gap: var(--space-3); height: 100%; padding: var(--space-4); }
      .cover-modal {
        position: absolute; inset: 0; display: grid; grid-template-rows: auto 1fr;
        background: var(--plate); color: var(--ink);
        transform: translateY(101%); transition: transform 340ms cubic-bezier(0.2, 0.85, 0.2, 1);
      }
      .cover-phone[data-open="true"] .cover-modal { transform: translateY(0); }
      .cover-bar {
        display: flex; align-items: center; justify-content: space-between; padding: var(--space-3) var(--space-4);
        border-bottom: 1px solid var(--rule); font-size: 0.875rem; font-weight: 700;
      }
      .cover-body { display: grid; align-content: center; gap: var(--space-2); padding: var(--space-4); }
      .cover-field { padding: 0.625rem 0.75rem; border-radius: var(--radius-sm); border: 1px solid var(--field-rule); background: var(--well); font-size: 0.8125rem; color: var(--muted); }
      .scene .cover-close { min-height: 2rem; padding: 0 0.625rem; background: var(--well); color: var(--ink); border-color: var(--rule); }
    `,
    mount(host) {
      const phone = element('div', 'cover-phone');
      const base = element('div', 'cover-base');
      const openBtn = button('发起新任务', 'demo-control', 'plus');
      base.append(element('p', '', '项目列表首页'), openBtn);

      const modal = element('section', 'cover-modal');
      modal.setAttribute('aria-label', '新建任务全屏页');
      modal.inert = true;
      const bar = element('div', 'cover-bar');
      const closeBtn = button('取消', 'demo-control cover-close');
      bar.append(closeBtn, element('span', '', '新建任务'), element('span', '', ''));
      const body = element('div', 'cover-body');
      body.append(element('p', 'cover-field', '输入任务标题…'), element('p', 'cover-field', '选择截止日期与负责人…'));
      modal.append(bar, body);

      phone.append(base, modal);
      host.append(phone);

      let open = false;
      function setOpen(next: boolean, focus: boolean): void {
        open = next;
        phone.dataset.open = String(open);
        base.inert = open;
        modal.inert = !open;
        if (focus) (open ? closeBtn : openBtn).focus();
      }

      openBtn.addEventListener('click', () => setOpen(true, true));
      closeBtn.addEventListener('click', () => setOpen(false, true));
      host.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && open) setOpen(false, true);
      });

      return { replay() { setOpen(!open, false); } };
    },
  },
} satisfies DemoDefinition;
