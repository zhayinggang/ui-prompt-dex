import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'collapsing-appbar',
  categoryId: 'layout',
  name: '折叠标题栏',
  nameEn: 'Collapsing App Bar',
  order: 10,
  summary: '页面顶部的大标题栏随内容上滑而收缩为紧凑标题栏，大标题缩小并上移，滚回顶部时恢复，并可在收缩后叠加阴影/色调。',
  explanation: '像杂志封面折叠成书签：刚进页面顶部有个又大又醒目的标题，往下读时它缩成一条细栏钉在顶部，往回滑它又舒展开。',
  tags: ['折叠标题栏', 'Collapsing AppBar', 'Large Top App Bar', 'SliverAppBar', '大标题收缩', '滚动联动', 'Collapsing Toolbar'],
  references: {
    web: { keyword: 'position: sticky + scroll listener / animation-timeline: scroll() · clamp() 插值字号' },
    flutter: { keyword: 'SliverAppBar.large(pinned: true) / SliverAppBar(expandedHeight, flexibleSpace: FlexibleSpaceBar)' },
    swiftui: { keyword: 'NavigationStack + .navigationTitle + .navigationBarTitleDisplayMode(.large)' },
    compose: { keyword: 'LargeTopAppBar(scrollBehavior = TopAppBarDefaults.exitUntilCollapsedScrollBehavior())' },
  },
  prompt: {
    requirements: [
      '展开高度 152dp（大标题 28–32sp 贴底），收缩高度 64dp（标题 22sp 居中/居左）；以 collapsedFraction = clamp(scrollTop / (expanded − collapsed), 0, 1) 线性插值高度、标题字号与位置，无需离散动画。',
      '滚动结束吸附：fraction 在 (0,1) 之间松手时按最近端吸附（200 ms），避免停在半折叠态；折叠完成后容器色由 surface 过渡到 surfaceContainer 并出现 1 级阴影。',
      '导航图标与操作按钮在展开态位于顶行，收缩后保持不变；标题的文本裁切使用省略号；prefers-reduced-motion 下取消吸附动画。',
    ],
    acceptance: [
      '滚动 0 → 88px 区间内标题栏高度与字号连续变化，超出后保持收缩。',
      '停止滚动在半折叠位置时自动吸附到展开或收缩。',
    ],
  },
  preview: {
    hint: '在手机框内上下滚动内容，观察大标题栏的收缩与吸附。',
    styles: `
      .ca-phone { position: relative; width: 15.5rem; height: 17rem; border-radius: 22px; overflow: hidden; background: #fafaf9; color: #1c1917; border: 1px solid var(--stage-rule); }
      .ca-bar { position: absolute; z-index: 2; left: 0; right: 0; top: 0; height: 152px; background: #fafaf9; display: flex; flex-direction: column; justify-content: space-between; padding: 8px 12px 12px; will-change: height; }
      .ca-bar[data-solid="true"] { background: #f0efed; box-shadow: 0 2px 8px rgba(0,0,0,.14); }
      .ca-top { display: flex; align-items: center; justify-content: space-between; font-size: 1rem; height: 40px; }
      .ca-icon { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: transparent; border: 0; color: #1c1917; }
      .ca-title { font-weight: 750; letter-spacing: -.02em; transform-origin: left bottom; white-space: nowrap; }
      .ca-scroll { position: absolute; inset: 0; overflow-y: auto; padding-top: 152px; scrollbar-width: thin; }
      .ca-item { margin: 8px 12px; padding: 14px; border-radius: 12px; background: #f0efed; font-size: .8125rem; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const phone = element('div', 'ca-phone');
      const bar = element('div', 'ca-bar');
      const top = element('div', 'ca-top');
      const back = button('返回', 'ca-icon', 'left', true);
      const more = button('更多', 'ca-icon', 'menu', true);
      top.append(back, more);
      const title = element('div', 'ca-title', '我的收藏夹');
      bar.append(top, title);
      const scroll = element('div', 'ca-scroll');
      scroll.tabIndex = 0;
      for (let i = 1; i <= 10; i++) scroll.append(element('div', 'ca-item', `收藏条目 ${i}`));
      phone.append(scroll, bar);
      const status = element('p', 'demo-caption', '折叠进度 0%');
      stack.append(phone, status);
      host.append(stack);

      const EXP = 152, COL = 64, RANGE = EXP - COL;
      let timer = 0;
      function update(): void {
        const f = Math.max(0, Math.min(1, scroll.scrollTop / RANGE));
        bar.style.height = `${EXP - f * RANGE}px`;
        title.style.fontSize = `${28 - f * 6}px`;
        title.style.transform = `translateY(${-f * 0}px)`;
        bar.dataset.solid = String(f >= 1);
        status.textContent = `折叠进度 ${Math.round(f * 100)}%`;
      }
      scroll.addEventListener('scroll', () => {
        update();
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          const y = scroll.scrollTop;
          if (y > 0 && y < RANGE) scroll.scrollTo({ top: y > RANGE / 2 ? RANGE : 0, behavior: 'smooth' });
        }, 140);
      }, { passive: true });
      update();
      return {
        replay() { scroll.scrollTo({ top: scroll.scrollTop > RANGE / 2 ? 0 : 140, behavior: 'smooth' }); },
        destroy() { window.clearTimeout(timer); },
      };
    },
  },
} satisfies DemoDefinition;
