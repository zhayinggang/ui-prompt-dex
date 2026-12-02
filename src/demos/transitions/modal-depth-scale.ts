import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'modal-depth-scale',
  categoryId: 'transitions',
  name: '背景退缩卡片模态',
  nameEn: 'Depth-Scale Sheet Modal',
  order: 60,
  summary: '模态卡片从底部升起覆盖屏幕时，底层主界面同步向后微缩、顶角变圆并压暗，营造真实的三维叠层景深。',
  explanation: '像在桌面把当前文件轻轻往后推一小步、让它缩进背景里，同时抽出一张新卡片盖在前面，空间主次立现。',
  tags: ['卡片模态', 'iOS Modal', 'Depth Scale', 'Vaul', '叠层景深', 'Sheet Transition', '背景缩放'],
  prompt: {
    requirements: [
      '触发打开时，底层根容器在 340–420 ms 内平滑缩放至 scale(0.93)、上移至顶边留白、叠加圆角（12–16 px）与亮度压暗，同时模态卡片从底部 translateY(100%) 滑入至目标高度。',
      '关闭时两层以完全镜像的缓动曲线同步复位，并将键盘焦点归还给原触发按钮；打开期间底层容器设为 inert 防止误触与聚焦穿透。',
      '支持点击顶部裸露的底层边缘或按 Escape 键关闭；开启 prefers-reduced-motion 时直接切换显隐而不执行缩放。',
    ],
    acceptance: [
      '模态升起与收起时底层缩放和上层滑入节拍完全同步，无割裂感或背景滚动穿透。',
      '关闭后底层页面恢复原始尺寸、直角与滚动位置，焦点正确回落。',
    ],
  },
  preview: {
    hint: '点击「打开模态卡片」，观察底层主界面同步后退缩放并变圆角。',
    styles: `
      .depth-phone {
        position: relative; width: min(100%, 20.5rem); height: 17rem; overflow: clip;
        border-radius: var(--radius-lg); border: 1px solid var(--stage-rule);
        background: #020617; box-shadow: 0 18px 36px rgba(2, 6, 23, 0.5);
      }
      .depth-bg {
        position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: var(--space-3);
        padding: var(--space-4); background: var(--plate); color: var(--ink);
        transform-origin: top center;
        transition: transform 380ms cubic-bezier(0.2, 0.8, 0.2, 1), border-radius 380ms ease, filter 380ms ease;
      }
      .depth-phone[data-open="true"] .depth-bg {
        transform: translateY(0.625rem) scale(0.92);
        border-radius: var(--radius-md);
        filter: brightness(0.75);
      }
      .depth-title { font-size: 1.0625rem; font-weight: 750; }
      .depth-sub { font-size: 0.8125rem; color: var(--muted); }
      .depth-sheet {
        position: absolute; inset: 1.75rem 0 0; display: grid; align-content: space-between;
        padding: var(--space-4); border-radius: var(--radius-lg) var(--radius-lg) 0 0;
        background: linear-gradient(180deg, #ffffff, #f8fafc); color: var(--ink);
        border-top: 1px solid var(--rule); box-shadow: 0 -12px 30px rgba(2, 6, 23, 0.28);
        transform: translateY(102%); transition: transform 380ms cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .depth-phone[data-open="true"] .depth-sheet { transform: translateY(0); }
      .depth-bar { width: 2.25rem; height: 0.25rem; margin: 0 auto 0.5rem; border-radius: 999px; background: var(--field-rule); }
      .depth-sheet-head { display: flex; align-items: center; justify-content: space-between; font-weight: 700; }
    `,
    mount(host) {
      const phone = element('div', 'depth-phone');
      const bg = element('div', 'depth-bg');
      const openBtn = button('打开模态卡片', 'demo-control', 'layers');
      bg.append(element('p', 'depth-title', '主界面工作区'), element('p', 'depth-sub', '打开模态层时此层将向后微缩'), openBtn);

      const sheet = element('section', 'depth-sheet');
      sheet.setAttribute('aria-label', '新建项目详情');
      sheet.inert = true;
      const top = element('div');
      const bar = element('div', 'depth-bar');
      bar.setAttribute('aria-hidden', 'true');
      const head = element('div', 'depth-sheet-head');
      const closeBtn = button('完成', 'demo-control', 'check');
      head.append(element('span', '', '新建设计项目'), closeBtn);
      top.append(bar, head, element('p', 'depth-sub', '底层主界面已退缩为圆角景深背景，保留清晰的空间上下文。'));
      sheet.append(top);

      phone.append(bg, sheet);
      host.append(phone);

      let open = false;
      function setOpen(next: boolean, focus: boolean): void {
        open = next;
        phone.dataset.open = String(open);
        bg.inert = open;
        sheet.inert = !open;
        if (focus) (open ? closeBtn : openBtn).focus();
      }

      openBtn.addEventListener('click', () => setOpen(true, true));
      closeBtn.addEventListener('click', () => setOpen(false, true));
      host.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && open) setOpen(false, true);
      });

      return {
        replay() { setOpen(!open, false); },
      };
    },
  },
} satisfies DemoDefinition;
