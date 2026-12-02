import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'side-drawer-slide',
  categoryId: 'transitions',
  name: '侧边抽屉滑入',
  nameEn: 'Side Drawer Slide',
  order: 90,
  summary: '导航菜单或高级筛选面板从视口左侧/右侧平滑滑出，同时叠加半透明遮罩压暗主内容。',
  explanation: '像拉开书桌侧面的立式拉篮，需要选分类或筛选条件时顺手拉出，点一下外面或按 Esc 就自动推回侧边。',
  tags: ['侧边抽屉', 'Side Drawer', 'Off-canvas', '滑出菜单', 'Navigation Drawer', '筛选面板'],
  prompt: {
    requirements: [
      '抽屉面板以固定宽度（如 280–360 px，移动端不超过 85vw）从左侧或右侧以 260–320 ms 缓出曲线滑入，背景遮罩同步在 220 ms 内淡入。',
      '打开时锁定背景页面滚动并在抽屉内管理焦点（Focus Trap），支持点击遮罩、关闭按钮及 Escape 键退场并归还焦点。',
      '抽屉内部支持独立纵向滚动，开启 prefers-reduced-motion 时直接切换显隐。',
    ],
    acceptance: [
      '抽屉打开期间无法操作被遮罩覆盖的主页面控件，关闭后主页面位置不变。',
      '纯键盘用户可通过 Tab 与 Esc 顺畅完成打开、选择与关闭。',
    ],
  },
  preview: {
    hint: '点击「打开侧边筛选」，或点击半透明遮罩与关闭按钮收回。',
    styles: `
      .drawer-frame {
        position: relative; width: min(100%, 22rem); height: 15.5rem; overflow: clip;
        border-radius: var(--radius-md); border: 1px solid var(--stage-rule);
        background: var(--well); color: var(--ink); box-shadow: 0 16px 32px rgba(2, 6, 23, 0.42);
      }
      .drawer-main { display: grid; place-content: center; justify-items: center; gap: var(--space-3); height: 100%; padding: var(--space-4); }
      .drawer-status { font-size: 0.8125rem; color: var(--muted); }
      .drawer-scrim { position: absolute; inset: 0; background: rgba(15, 23, 42, 0.45); opacity: 0; pointer-events: none; transition: opacity 220ms ease; }
      .drawer-panel {
        position: absolute; inset-block: 0; right: 0; width: 13rem; display: grid; align-content: start; gap: var(--space-2);
        padding: var(--space-3); background: var(--plate); border-left: 1px solid var(--rule);
        box-shadow: -12px 0 28px rgba(2, 6, 23, 0.22);
        transform: translateX(102%); transition: transform 280ms cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .drawer-frame[data-open="true"] .drawer-scrim { opacity: 1; pointer-events: auto; }
      .drawer-frame[data-open="true"] .drawer-panel { transform: translateX(0); }
      .drawer-head { display: flex; align-items: center; justify-content: space-between; font-size: 0.875rem; font-weight: 700; padding-bottom: 0.25rem; border-bottom: 1px solid var(--rule); }
      .scene .drawer-opt { width: 100%; justify-content: flex-start; min-height: 2.25rem; background: var(--well); color: var(--ink); border-color: var(--rule); }
      .scene .drawer-opt:hover { background: var(--rust-wash); border-color: #c7d2fe; color: var(--rust-dark); }
    `,
    mount(host) {
      const frame = element('div', 'drawer-frame');
      const main = element('div', 'drawer-main');
      const status = element('p', 'drawer-status', '当前筛选：全部状态');
      status.setAttribute('aria-live', 'polite');
      const openBtn = button('打开侧边筛选', 'demo-control', 'menu');
      main.append(status, openBtn);

      const scrim = element('div', 'drawer-scrim');
      scrim.setAttribute('aria-hidden', 'true');
      const panel = element('aside', 'drawer-panel');
      panel.setAttribute('aria-label', '筛选面板');
      panel.inert = true;
      const head = element('div', 'drawer-head');
      const closeBtn = button('关闭', 'demo-control', 'close', true);
      head.append(element('span', '', '筛选条件'), closeBtn);
      panel.append(head);
      for (const opt of ['全部状态', '仅看进行中', '仅看已完成']) {
        const b = button(opt, 'demo-control drawer-opt');
        b.addEventListener('click', () => {
          status.textContent = `当前筛选：${opt}`;
          setOpen(false, true);
        });
        panel.append(b);
      }

      frame.append(main, scrim, panel);
      host.append(frame);

      let open = false;
      function setOpen(next: boolean, focus: boolean): void {
        open = next;
        frame.dataset.open = String(open);
        main.inert = open;
        panel.inert = !open;
        if (focus) (open ? closeBtn : openBtn).focus();
      }

      openBtn.addEventListener('click', () => setOpen(true, true));
      closeBtn.addEventListener('click', () => setOpen(false, true));
      scrim.addEventListener('click', () => setOpen(false, true));
      host.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && open) setOpen(false, true);
      });

      return { replay() { setOpen(!open, false); } };
    },
  },
} satisfies DemoDefinition;
