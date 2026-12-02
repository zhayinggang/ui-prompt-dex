import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { icon } from '../../ui/icons';

export default {
  id: 'popover-origin-scale',
  categoryId: 'transitions',
  name: '锚点缩放浮层转场',
  nameEn: 'Origin-Anchored Popover Scale',
  order: 120,
  summary: '下拉菜单或气泡浮层从触发按钮的精确锚点位置轻盈弹出放大，收起时沿同一锚点迅速缩回。',
  explanation: '像按下圆珠笔帽弹出一个小巧工具盒，菜单始终「长」在按钮边缘，绝不会从屏幕莫名其妙的角落凭空冒出来。',
  tags: ['Popover', 'Dropdown', '下拉菜单', 'transform-origin', 'Radix', '锚点弹出', '气泡浮层'],
  prompt: {
    requirements: [
      '将浮层的 transform-origin 精确对齐至触发按钮所在方向（如 top right 或 bottom left），入场时在 160–200 ms 内从 scale(0.92)、translateY(-4px) 与 opacity: 0 缓出至自然尺寸。',
      '退场时略快于入场（约 120–150 ms），点击外部空白区域或按 Escape 键立即关闭并将焦点归还触发按钮。',
      '使用 aria-expanded 与 aria-haspopup 标注触发关系，自动检测视口边缘防止浮层裁切溢出。',
    ],
    acceptance: [
      '浮层每次展开都紧贴触发按钮且缩放方向指向按钮本身。',
      '点击外部、选定菜单项或按 Esc 均能可靠关闭并同步状态。',
    ],
  },
  preview: {
    hint: '点击右上角「更多操作」按钮，观察菜单从按钮锚点轻盈展开与收起。',
    styles: `
      .pop-stage { position: relative; display: flex; justify-content: flex-end; align-items: flex-start; width: min(100%, 20rem); height: 12rem; padding: var(--space-3); }
      .pop-menu {
        position: absolute; top: 3.5rem; right: var(--space-3); width: 12.5rem;
        display: grid; gap: 0.125rem; padding: 0.375rem; border-radius: var(--radius-md);
        border: 1px solid var(--rule); background: var(--plate); color: var(--ink);
        box-shadow: 0 16px 32px rgba(2, 6, 23, 0.38);
        transform-origin: top right;
        opacity: 0; transform: translateY(-6px) scale(0.92); pointer-events: none;
        transition: opacity 160ms ease, transform 180ms cubic-bezier(0.2, 0.85, 0.25, 1.05);
      }
      .pop-stage[data-open="true"] .pop-menu { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; }
      .pop-item {
        display: flex; align-items: center; gap: 0.5rem; width: 100%; padding: 0.5rem 0.625rem;
        border: 0; border-radius: 0.375rem; background: transparent; color: var(--ink);
        font-size: 0.8125rem; font-weight: 550; text-align: start;
      }
      .pop-item:hover { background: var(--rust-wash); color: var(--rust-dark); }
      .pop-item.danger { color: #e11d48; }
      .pop-item.danger:hover { background: #fff1f2; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'pop-stage');
      const trigger = button('更多操作', 'demo-control demo-control-light', 'down');
      trigger.setAttribute('aria-haspopup', 'menu');
      trigger.setAttribute('aria-expanded', 'false');

      const menu = element('div', 'pop-menu');
      menu.setAttribute('role', 'menu');
      menu.inert = true;

      const actions = [
        { label: '复制链接', glyph: 'copy' as const, danger: false },
        { label: '编辑属性', glyph: 'edit' as const, danger: false },
        { label: '删除项目', glyph: 'trash' as const, danger: true },
      ];
      for (const act of actions) {
        const item = element('button', act.danger ? 'pop-item danger' : 'pop-item');
        item.type = 'button';
        item.setAttribute('role', 'menuitem');
        item.append(icon(act.glyph), element('span', '', act.label));
        item.addEventListener('click', () => {
          status.textContent = `已选择：「${act.label}」`;
          setOpen(false);
          trigger.focus();
        });
        menu.append(item);
      }

      stage.append(trigger, menu);
      const status = element('p', 'demo-caption', '点击右上角按钮从锚点弹出菜单');
      status.setAttribute('aria-live', 'polite');
      stack.append(stage, status);
      host.append(stack);

      let open = false;
      function setOpen(next: boolean): void {
        open = next;
        stage.dataset.open = String(open);
        trigger.setAttribute('aria-expanded', String(open));
        menu.inert = !open;
      }

      trigger.addEventListener('click', () => setOpen(!open));
      host.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && open) {
          setOpen(false);
          trigger.focus();
        }
      });

      return { replay() { setOpen(!open); } };
    },
  },
} satisfies DemoDefinition;
