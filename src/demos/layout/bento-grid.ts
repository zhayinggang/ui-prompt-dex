import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

const cells = [
  { name: '本月收入', value: '¥ 48,200', cls: 'wide' },
  { name: '新增用户', value: '1,284', cls: '' },
  { name: '转化率', value: '4.6%', cls: '' },
  { name: '趋势', value: '▁▃▅▇▆▇', cls: 'tall' },
  { name: '待办', value: '12 项', cls: '' },
  { name: '满意度', value: '4.8 ★', cls: '' },
  { name: '活动日历', value: '本周 3 场', cls: 'wide' },
] as const;

export default {
  id: 'bento-grid',
  categoryId: 'layout',
  name: '便当盒模块化网格',
  nameEn: 'Bento Grid',
  order: 40,
  summary: '用大小不一的圆角卡片拼成整齐的矩形网格，主要信息占 2×1 或 2×2 大格，次要信息占 1×1 小格，响应式时整体重排。',
  explanation: '像日式便当盒的分格：有的格子大放主菜，有的格子小放配菜，整体拼得严丝合缝，一眼就能分清主次。',
  tags: ['便当盒', 'Bento Grid', '模块化布局', '仪表盘', 'Dashboard Cards', 'grid-template-areas', 'Apple 发布会'],
  references: {
    web: { keyword: 'display: grid · grid-template-columns: repeat(4, 1fr) · grid-column / grid-row: span N · grid-auto-flow: dense' },
    flutter: { keyword: 'StaggeredGrid.count (flutter_staggered_grid_view) · GridView + SliverGridDelegate' },
    swiftui: { keyword: 'Grid { GridRow { … } } · .gridCellColumns(2) · LazyVGrid(columns:)' },
    compose: { keyword: 'LazyVerticalGrid(GridCells.Fixed(4)) { item(span = { GridItemSpan(2) }) }' },
  },
  prompt: {
    requirements: [
      '基于 4 列等宽网格（gap 12–16px、卡片圆角 16–24px），为卡片声明跨度 1×1、2×1、1×2、2×2，并使用 grid-auto-flow: dense 填补空洞；所有卡片内边距一致（16–20px）。',
      '响应式：≥ 840px 4 列、480–840px 2 列（2×N 卡片降为 2×1）、< 480px 单列堆叠；布局变化时使用 FLIP 或 View Transition 做 240 ms 位置过渡。',
      '内容层级：大卡放核心指标与图表，小卡放次要数据；统一标题/数值字号阶梯；整张卡片可聚焦（链接/按钮）并有清晰 hover/focus 反馈。',
    ],
    acceptance: [
      '任何断点下网格呈完整矩形，没有难看的空格或溢出。',
      '切换密度/断点时卡片位置过渡平滑，焦点顺序与阅读顺序一致。',
    ],
  },
  preview: {
    hint: '点击「切换列数」查看便当盒在 4 / 2 / 1 列下的重排；悬停卡片查看反馈。',
    styles: `
      .bg-wrap { width: min(100%, 23rem); display: grid; gap: 10px; }
      .bg-grid { display: grid; gap: 8px; grid-template-columns: repeat(var(--cols, 4), 1fr); grid-auto-flow: dense; grid-auto-rows: 4.25rem; padding: 10px; border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); }
      .bg-cell { border-radius: 14px; padding: 10px 12px; background: #27272a; color: #f4f4f5; display: grid; align-content: space-between; border: 1px solid rgba(255,255,255,.08); transition: transform 160ms, background 160ms; text-align: left; }
      .bg-cell:hover, .bg-cell:focus-visible { background: #3f3f46; transform: translateY(-2px); }
      .bg-cell small { color: #a1a1aa; font-size: .6875rem; }
      .bg-cell strong { font-size: .9375rem; font-variant-numeric: tabular-nums; }
      .bg-cell.wide { grid-column: span 2; background: #3f3f46; }
      .bg-cell.tall { grid-row: span 2; }
      .bg-grid[data-cols="1"] .bg-cell.wide, .bg-grid[data-cols="1"] .bg-cell.tall { grid-column: span 1; grid-row: span 1; }
      .bg-grid[data-cols="2"] .bg-cell.wide { grid-column: span 2; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const wrap = element('div', 'bg-wrap');
      const grid = element('div', 'bg-grid');
      for (const c of cells) {
        const cell = element('button', `bg-cell ${c.cls}`.trim());
        cell.type = 'button';
        cell.append(element('small', '', c.name), element('strong', '', c.value));
        grid.append(cell);
      }
      const toggle = button('切换列数：4 列', 'demo-control demo-control-light', 'grid');
      const status = element('p', 'demo-caption');
      wrap.append(grid, toggle, status);
      stack.append(wrap);
      host.append(stack);
      let cols = 4;
      function apply(): void {
        grid.style.setProperty('--cols', String(cols));
        grid.dataset.cols = String(cols);
        toggle.textContent = `切换列数：${cols} 列`;
        status.textContent = cols === 4 ? '桌面：主指标占 2×1 / 1×2' : cols === 2 ? '平板：宽卡占满整行' : '手机：单列堆叠';
      }
      toggle.addEventListener('click', () => { cols = cols === 4 ? 2 : cols === 2 ? 1 : 4; apply(); });
      apply();
      return { replay() { cols = cols === 4 ? 2 : cols === 2 ? 1 : 4; apply(); } };
    },
  },
} satisfies DemoDefinition;
