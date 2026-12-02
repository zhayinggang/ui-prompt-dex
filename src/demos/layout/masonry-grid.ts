import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

const heights = [90, 130, 70, 110, 150, 80, 120, 100, 140, 75, 115, 95] as const;
const tones = ['#44403c', '#3f4a44', '#3b4654', '#4b4b52', '#4a3f3a', '#40443f'] as const;

export default {
  id: 'masonry-grid',
  categoryId: 'layout',
  name: '瀑布流网格',
  nameEn: 'Masonry Grid',
  order: 30,
  summary: '等宽不等高的卡片按“最短列优先”依次排布，形成错落有致的多列流，常用于图片墙与内容发现页。',
  explanation: '像砌砖墙：每块砖一样宽但高矮不同，每次都把新砖放到当前最矮的那一列，整面墙就自然铺满、没有大空洞。',
  tags: ['瀑布流', 'Masonry', '错落网格', 'Pinterest', 'columns', '最短列优先', 'Staggered Grid'],
  references: {
    web: { keyword: 'CSS columns / grid-template-rows: masonry（实验）· 或 JS 最短列算法 + position/transform' },
    flutter: { keyword: 'MasonryGridView.count (flutter_staggered_grid_view) · SliverMasonryGrid' },
    swiftui: { keyword: '自定义 Layout 协议实现最短列 · 或 HStack of LazyVStack columns' },
    compose: { keyword: 'LazyVerticalStaggeredGrid(columns = StaggeredGridCells.Fixed(n))' },
  },
  prompt: {
    requirements: [
      '列数随容器宽度响应：< 480px 2 列，480–840px 3 列，> 840px 4 列；列间距与卡片间距统一 8–16px，卡片宽度由容器宽度等分得出。',
      '布局算法：维护每列当前高度数组，新卡片放入最短列并累加（卡片高度需在渲染前通过 aspect-ratio 或已知尺寸确定，避免图片加载后整体回流）；DOM 顺序按阅读顺序以保证键盘焦点逻辑。',
      '支持追加加载（无限滚动）与窗口 resize 时重排（debounce 120 ms）；新卡片入场使用 160 ms 淡入 + 上移 8px；虚拟化超过 200 项的列表。',
    ],
    acceptance: [
      '任意列数下各列底部高度差不超过一张卡片，卡片不重叠、无空洞。',
      '切换列数或追加卡片后布局立即重算，无图片加载引起的跳动。',
    ],
  },
  preview: {
    hint: '点击「追加卡片」与「切换列数」，观察卡片总是落入最短的一列。',
    styles: `
      .mg-wrap { width: min(100%, 22rem); display: grid; gap: 10px; }
      .mg-view { position: relative; height: 15rem; overflow-y: auto; border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); scrollbar-width: thin; }
      .mg-inner { position: relative; }
      .mg-card { position: absolute; border-radius: 12px; color: #f4f4f5; font-size: .75rem; padding: 8px 10px; display: flex; align-items: flex-end; justify-content: space-between; animation: mg-in 200ms ease-out; border: 1px solid rgba(255,255,255,.08); }
      @keyframes mg-in { from { opacity: 0; transform: translateY(8px); } }
      .mg-card span:last-child { opacity: .6; font-family: var(--app-mono); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const wrap = element('div', 'mg-wrap');
      const view = element('div', 'mg-view');
      const inner = element('div', 'mg-inner');
      view.append(inner);
      const actions = element('div', 'demo-actions');
      const add = button('追加卡片', 'demo-control demo-control-light', 'plus');
      const cols = button('列数：3', 'demo-control');
      actions.append(add, cols);
      const status = element('p', 'demo-caption');
      wrap.append(view, actions, status);
      stack.append(wrap);
      host.append(stack);

      let columns = 3;
      let count = 8;
      let timer = 0;
      function layout(animate: boolean): void {
        const gap = 8;
        const w = view.clientWidth - gap * 2 || 340;
        const cw = (w - gap * (columns - 1)) / columns;
        const colH = Array.from({ length: columns }, () => 0);
        inner.replaceChildren();
        for (let i = 0; i < count; i++) {
          let c = 0;
          colH.forEach((h, k) => { if (h < (colH[c] ?? 0)) c = k; });
          const h = heights[i % heights.length] ?? 100;
          const card = element('div', 'mg-card');
          card.style.cssText = `left:${gap + c * (cw + gap)}px;top:${gap + (colH[c] ?? 0)}px;width:${cw}px;height:${h}px;background:${tones[i % tones.length]};${animate && i === count - 1 ? '' : 'animation:none'}`;
          card.append(element('span', '', `卡片 ${i + 1}`), element('span', '', `列${c + 1}`));
          inner.append(card);
          colH[c] = (colH[c] ?? 0) + h + gap;
        }
        inner.style.height = `${Math.max(...colH) + gap}px`;
        const max = Math.max(...colH), min = Math.min(...colH);
        status.textContent = `${columns} 列 · ${count} 张 · 最大列差 ${max - min}px`;
      }
      add.addEventListener('click', () => { count += 1; layout(true); view.scrollTo({ top: view.scrollHeight, behavior: 'smooth' }); });
      cols.addEventListener('click', () => { columns = columns === 4 ? 2 : columns + 1; cols.textContent = `列数：${columns}`; layout(false); });
      const onResize = () => { window.clearTimeout(timer); timer = window.setTimeout(() => layout(false), 120); };
      const ro = new ResizeObserver(onResize);
      ro.observe(view);
      requestAnimationFrame(() => layout(false));
      return {
        replay() { count += 1; layout(true); },
        destroy() { ro.disconnect(); window.clearTimeout(timer); },
      };
    },
  },
} satisfies DemoDefinition;
