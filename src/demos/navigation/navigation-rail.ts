import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { icon } from '../../ui/icons';
import type { IconName } from '../../ui/icons';

const items: readonly { label: string; glyph: IconName }[] = [
  { label: '文件', glyph: 'layers' },
  { label: '搜索', glyph: 'search' },
  { label: '收藏', glyph: 'star' },
  { label: '设置', glyph: 'component' },
];

export default {
  id: 'navigation-rail',
  categoryId: 'navigation',
  name: '侧边窄导航轨',
  nameEn: 'Navigation Rail (Large-Screen)',
  order: 30,
  summary: '平板与桌面宽度下，用 72–80px 宽的竖向窄条放置 3–7 个目的地，可展开为带文字的完整侧栏，适配大屏。',
  explanation: '像书脊侧面的一排标签：屏幕宽了，底部栏就挪到左侧竖着放；想看清名字就把它展开成完整目录。',
  tags: ['导航轨', 'Navigation Rail', '侧边栏', '大屏适配', '响应式导航', 'NavigationRail', 'Adaptive Layout'],
  references: {
    web: { keyword: 'CSS container query / @media (min-width: 600px) 切换 bottom bar ↔ rail · aria-current' },
    flutter: { keyword: 'NavigationRail(extended, labelType) · AdaptiveScaffold (flutter_adaptive_scaffold)' },
    swiftui: { keyword: 'NavigationSplitView(columnVisibility) · .sidebarAdaptable TabView' },
    compose: { keyword: 'NavigationRail · NavigationSuiteScaffold (window size class)' },
  },
  prompt: {
    requirements: [
      '窗口宽度 < 600dp 使用底部导航栏；600–839dp 使用宽度 80px 的导航轨（图标 24px + 12px 标签，选中项带 56×32 药丸）；≥ 840dp 使用可展开轨（展开宽度 220–256px，图标旁显示完整标签）。',
      '轨顶部可放置菜单按钮（切换展开）与主操作 FAB；展开/收起时宽度以 250 ms standard 曲线过渡，内容区同步让位而非被遮挡。',
      '保持目的地顺序一致、选中状态与路由同步（aria-current="page"）；折叠态为仅图标时必须提供 title/aria-label。',
    ],
    acceptance: [
      '展开与折叠不影响当前选中项，内容区宽度平滑变化无跳动。',
      '纯键盘可在轨内上下移动并激活，折叠态屏幕阅读器仍读出名称。',
    ],
  },
  preview: {
    hint: '点击顶部菜单按钮展开 / 折叠导航轨，点击条目切换内容。',
    styles: `
      .nr-frame { display: flex; width: min(100%, 23rem); height: 14.5rem; border-radius: var(--radius-lg); overflow: hidden; background: #fafaf9; color: #1c1917; border: 1px solid var(--stage-rule); }
      .nr-rail { width: 68px; background: #f5f5f4; border-right: 1px solid #e7e5e4; display: flex; flex-direction: column; align-items: stretch; gap: 6px; padding: 10px 8px; transition: width 250ms cubic-bezier(.2,0,0,1); overflow: hidden; flex: none; }
      .nr-frame[data-ext="true"] .nr-rail { width: 150px; }
      .nr-menu { width: 40px; height: 40px; border: 0; border-radius: 12px; background: transparent; display: grid; place-items: center; color: #1c1917; }
      .nr-menu:hover { background: #e7e5e4; }
      .nr-item { display: flex; align-items: center; gap: 12px; height: 44px; padding: 0 11px; border: 0; border-radius: 999px; background: transparent; color: #44403c; font-size: .8125rem; font-weight: 600; white-space: nowrap; }
      .nr-item[aria-current="page"] { background: #d6d3d1; color: #18181b; }
      .nr-main { flex: 1; display: grid; place-content: center; text-align: center; padding: 12px; min-width: 0; }
      .nr-main strong { font-size: 1rem; }
      .nr-main span { font-size: .75rem; color: #78716c; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const frame = element('div', 'nr-frame');
      frame.dataset.ext = 'false';
      const rail = element('nav', 'nr-rail');
      rail.setAttribute('aria-label', '导航轨');
      const menu = button('展开导航轨', 'nr-menu', 'menu', true);
      menu.setAttribute('aria-expanded', 'false');
      rail.append(menu);
      const main = element('div', 'nr-main');
      const title = element('strong');
      const sub = element('span');
      main.append(title, sub);
      let current = 0;
      const btns = items.map((it, i) => {
        const b = element('button', 'nr-item');
        b.type = 'button';
        b.title = it.label;
        b.append(icon(it.glyph), element('span', '', it.label));
        b.addEventListener('click', () => select(i));
        rail.append(b);
        return b;
      });
      frame.append(rail, main);
      stack.append(frame);
      host.append(stack);
      function select(i: number): void {
        current = i;
        btns.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
        title.textContent = items[i]?.label ?? '';
        sub.textContent = frame.dataset.ext === 'true' ? '宽度 150px · 完整标签' : '宽度 68px · 仅图标';
      }
      function toggle(): void {
        const ext = frame.dataset.ext !== 'true';
        frame.dataset.ext = String(ext);
        menu.setAttribute('aria-expanded', String(ext));
        select(current);
      }
      menu.addEventListener('click', toggle);
      select(0);
      return { replay: toggle };
    },
  },
} satisfies DemoDefinition;
