import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';

const initial = ['晨间会议', '代码评审', '设计走查', '午餐', '发布准备'];

export default {
  id: 'drag-reorder',
  categoryId: 'micro-interactions',
  name: '长按拖拽排序',
  nameEn: 'Long-Press Drag Reorder',
  order: 35,
  summary: '长按列表项 250 ms 后抬起悬浮，随指针纵向拖动，其余项实时让位，松手后落入新位置。',
  explanation: '像整理桌上一排卡片：按住其中一张它会“浮”起来，你拖到哪其他卡片就自动让开一个位置，松手就放下。',
  tags: ['拖拽排序', 'Drag Reorder', '长按拖动', 'ReorderableListView', 'sortable', '列表排序', 'drag handle'],
  references: {
    web: { keyword: 'Pointer Events + FLIP / transform translateY · dnd-kit · SortableJS' },
    flutter: { keyword: 'ReorderableListView.builder(onReorder) · ReorderableDragStartListener' },
    swiftui: { keyword: 'List + .onMove(perform:) · EditMode · .draggable / .dropDestination' },
    compose: { keyword: 'LazyColumn + detectDragGesturesAfterLongPress · sh.calvin.reorderable' },
  },
  prompt: {
    requirements: [
      '长按（250 ms，位移 < 8px）后进入拖拽：被拖项 scale(1.03) + 阴影抬升并跟随指针纵向位移，触觉反馈一次（支持时）。',
      '根据被拖项中心所处槽位实时重排，其余项以 transform: translateY 平滑让位（180 ms standard 曲线）；松手时被拖项 200 ms 吸附到目标槽位。',
      '提供拖拽手柄与键盘等效操作（聚焦项后 Alt+↑/↓ 移动），并通过 aria-live 播报“已移至第 N 位”。',
    ],
    acceptance: [
      '拖动过程中列表顺序实时更新，无闪烁与重叠，松手后顺序保持。',
      '短按点击不会误触发拖拽；键盘可以完成同样的重排。',
    ],
  },
  preview: {
    hint: '按住某一行约 0.25 秒后上下拖动；也可聚焦行后按 Alt + ↑ / ↓。',
    styles: `
      .dr-list { position: relative; width: min(100%, 19rem); height: 14.75rem; touch-action: none; }
      .dr-item { position: absolute; left: 0; right: 0; height: 2.625rem; display: flex; align-items: center; gap: 10px; padding: 0 12px; border-radius: 12px; background: #27272a; color: #f4f4f5; font-size: .8125rem; border: 1px solid rgba(255,255,255,.08); transition: transform 180ms cubic-bezier(.2,0,0,1), box-shadow 180ms; user-select: none; cursor: grab; }
      .dr-item[data-lift="true"] { transition: box-shadow 180ms; box-shadow: 0 12px 24px rgba(0,0,0,.5); z-index: 5; background: #3f3f46; cursor: grabbing; }
      .dr-grip { color: #71717a; letter-spacing: -2px; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const list = element('div', 'dr-list');
      const status = element('p', 'demo-caption', '长按拖动排序');
      status.setAttribute('aria-live', 'polite');
      stack.append(list, status);
      host.append(stack);

      const h = 47;
      let order = [...initial];
      const nodes = new Map<string, HTMLElement>();
      let timer = 0;
      let active: string | undefined;
      let startY = 0;
      let baseTop = 0;

      function place(): void {
        order.forEach((name, i) => {
          const n = nodes.get(name);
          if (n && name !== active) n.style.transform = `translateY(${i * h}px)`;
        });
      }
      for (const name of initial) {
        const n = element('div', 'dr-item');
        n.tabIndex = 0;
        n.append(element('span', 'dr-grip', '⋮⋮'), element('span', '', name));
        n.addEventListener('pointerdown', (e) => {
          startY = e.clientY;
          const pid = e.pointerId;
          window.clearTimeout(timer);
          timer = window.setTimeout(() => {
            active = name;
            baseTop = order.indexOf(name) * h;
            n.dataset.lift = 'true';
            n.setPointerCapture(pid);
            n.style.transform = `translateY(${baseTop}px) scale(1.03)`;
          }, 250);
        });
        n.addEventListener('pointermove', (e) => {
          if (active !== name) { if (Math.abs(e.clientY - startY) > 8) window.clearTimeout(timer); return; }
          const y = Math.max(0, Math.min((order.length - 1) * h, baseTop + e.clientY - startY));
          n.style.transform = `translateY(${y}px) scale(1.03)`;
          const target = Math.round(y / h);
          const cur = order.indexOf(name);
          if (target !== cur) {
            order.splice(cur, 1);
            order.splice(target, 0, name);
            place();
          }
        });
        const end = () => {
          window.clearTimeout(timer);
          if (active !== name) return;
          active = undefined;
          delete n.dataset.lift;
          n.style.transform = `translateY(${order.indexOf(name) * h}px)`;
          status.textContent = `「${name}」已移至第 ${order.indexOf(name) + 1} 位`;
        };
        n.addEventListener('pointerup', end);
        n.addEventListener('pointercancel', end);
        n.addEventListener('keydown', (e) => {
          if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
          e.preventDefault();
          const i = order.indexOf(name);
          const j = i + (e.key === 'ArrowUp' ? -1 : 1);
          if (j < 0 || j >= order.length) return;
          order.splice(i, 1);
          order.splice(j, 0, name);
          place();
          status.textContent = `「${name}」已移至第 ${j + 1} 位`;
        });
        nodes.set(name, n);
        list.append(n);
      }
      place();
      return {
        replay() {
          order = [...order.slice(1), order[0] ?? ''];
          place();
          status.textContent = `已重排：${order.join(' › ')}`;
        },
        destroy() { window.clearTimeout(timer); },
      };
    },
  },
} satisfies DemoDefinition;
