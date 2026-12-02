import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

const tabs = ['推荐', '关注', '热榜', '科技', '设计', '影视', '音乐', '旅行', '美食'] as const;

export default {
  id: 'scrollable-tabs',
  categoryId: 'navigation',
  name: '顶部滑动标签栏',
  nameEn: 'Scrollable Top Tabs',
  order: 40,
  summary: '标签数量超出屏宽时横向滚动，选中标签自动滚动居中，下划线指示器随选中项移动并适配宽度，内容区可左右滑动联动。',
  explanation: '像新闻 App 顶部的频道栏：频道太多一屏放不下，就能左右划；你点哪个，它自动滚到中间，下面那条线也跟着过去。',
  tags: ['滑动标签', 'Scrollable Tabs', '顶部标签栏', 'TabBar isScrollable', '频道栏', 'tablist', 'snap tabs'],
  references: {
    web: { keyword: 'role="tablist" + overflow-x: auto · scrollIntoView({ inline: "center" }) · scroll-snap' },
    flutter: { keyword: 'TabBar(isScrollable: true) + TabBarView' },
    swiftui: { keyword: 'ScrollViewReader.scrollTo(id, anchor: .center) · TabView(.page)' },
    compose: { keyword: 'ScrollableTabRow(selectedTabIndex) + HorizontalPager' },
  },
  prompt: {
    requirements: [
      '标签行使用横向滚动容器并隐藏滚动条；每个标签左右内边距 16px，最小宽度 48px；选中标签调用 scrollTo 使其居中（260 ms smooth），指示器宽度 = 文字宽度，通过 transform/width 平移。',
      '内容区与标签双向联动：左右滑动内容切换页并同步标签选中；点击标签切换内容。使用 tablist/tab/tabpanel 语义与 aria-selected，支持 ← → Home End 键盘导航。',
      '两端渐变遮罩提示可继续滚动；prefers-reduced-motion 下直接跳转不做平滑滚动。',
    ],
    acceptance: [
      '选中边缘标签时它会滚动到可视中心，指示器不丢失。',
      '键盘左右键切换后焦点与选中同步，内容面板同时更新。',
    ],
  },
  preview: {
    hint: '点击或用键盘左右键切换标签，也可横向滑动标签栏。',
    styles: `
      .st-card { width: min(100%, 22rem); border-radius: var(--radius-lg); overflow: hidden; background: #fafaf9; color: #1c1917; border: 1px solid var(--stage-rule); }
      .st-wrap { position: relative; border-bottom: 1px solid #e7e5e4; }
      .st-wrap::after { content: ""; position: absolute; right: 0; top: 0; bottom: 0; width: 28px; background: linear-gradient(90deg, transparent, #fafaf9); pointer-events: none; }
      .st-list { display: flex; overflow-x: auto; scrollbar-width: none; position: relative; }
      .st-list::-webkit-scrollbar { display: none; }
      .st-tab { flex: none; padding: 12px 16px; border: 0; background: transparent; color: #78716c; font-size: .875rem; font-weight: 600; }
      .st-tab[aria-selected="true"] { color: #18181b; }
      .st-ind { position: absolute; bottom: 0; height: 3px; border-radius: 3px 3px 0 0; background: #18181b; left: 0; width: 0; transition: transform 260ms cubic-bezier(.2,0,0,1), width 260ms cubic-bezier(.2,0,0,1); }
      .st-panel { padding: 22px 16px; min-height: 6rem; font-size: .8125rem; }
      .st-panel strong { display: block; font-size: 1rem; margin-bottom: 4px; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'st-card');
      const wrap = element('div', 'st-wrap');
      const list = element('div', 'st-list');
      list.setAttribute('role', 'tablist');
      const ind = element('span', 'st-ind');
      const panel = element('div', 'st-panel');
      panel.setAttribute('role', 'tabpanel');
      let current = -1;
      const btns = tabs.map((t, i) => {
        const b = element('button', 'st-tab', t);
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.addEventListener('click', () => select(i, true));
        b.addEventListener('keydown', (e) => {
          const map: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
          const n = map[e.key];
          if (n === undefined) return;
          e.preventDefault();
          const t2 = Math.max(0, Math.min(tabs.length - 1, n));
          select(t2, true);
          btns[t2]?.focus();
        });
        list.append(b);
        return b;
      });
      list.append(ind);
      wrap.append(list);
      card.append(wrap, panel);
      stack.append(card);
      host.append(stack);
      function select(i: number, scroll: boolean): void {
        current = i;
        btns.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
        const b = btns[i];
        if (b) {
          ind.style.width = `${b.offsetWidth - 32}px`;
          ind.style.transform = `translateX(${b.offsetLeft + 16}px)`;
          if (scroll) list.scrollTo({ left: b.offsetLeft - (list.clientWidth - b.offsetWidth) / 2, behavior: motionEnabled() ? 'smooth' : 'auto' });
        }
        panel.replaceChildren(element('strong', '', `${tabs[i] ?? ''} 频道`), element('span', '', `第 ${i + 1} / ${tabs.length} 个标签 · 内容面板已同步`));
      }
      requestAnimationFrame(() => select(0, false));
      return { replay() { select((current + 1) % tabs.length, true); } };
    },
  },
} satisfies DemoDefinition;
