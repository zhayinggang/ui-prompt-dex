import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

const sections = [
  ['01 · 建筑留白与光线秩序', '在长文阅读视图中，导航栏只在首屏展开完整品牌与操作入口。'],
  ['02 · 随滚动让出阅读视野', '当读者向下滑动超过 28px 阈值时，顶栏优雅收拢为居中紧凑玻璃胶囊。'],
  ['03 · 克制半透与 1px 高光', '胶囊保留章节标题与回顶提示，不堆砌多余图标，底部内容柔和穿过。'],
  ['04 · 随时回滑瞬时复原', '滚动回顶部时胶囊无缝舒展回通栏形态，焦点与语义保持稳定。'],
] as const;

export default {
  id: 'shrinking-glass-navbar',
  categoryId: 'liquid-glass',
  name: '滚动收缩玻璃导航栏',
  nameEn: 'Scroll-Shrinking Glass Navbar',
  order: 58,
  summary: '页面处于顶部时呈现宽幅贴边栏，向下滚动阅读正文时自动向内收窄圆角化，化作一枚轻盈悬浮的紧凑玻璃胶囊。',
  explanation: '像现代博客或产品官网顶部的透明导航条：刚打开时铺满顶部很体面，你一往下滑看文章，它就自动往中间缩成一颗精致小药丸悬浮在上方。',
  tags: ['滚动收缩顶栏', '悬浮胶囊导航', 'Shrinking Navbar', 'Floating Glass Header', 'Scroll Driven', '动态顶栏', '阅读沉浸'],
  references: {
    web: { keyword: 'Scroll listener / animation-timeline: scroll() · max-width + border-radius transition' },
    flutter: { keyword: 'NotificationListener<ScrollNotification> + AnimatedContainer pill header' },
    swiftui: { keyword: '.onScrollGeometryChange · matchedGeometry / padding & capsule interpolation' },
    compose: { keyword: 'derivedStateOf { listState.firstVisibleItemScrollOffset > 28 } + animateDpAsState' },
  },
  prompt: {
    requirements: [
      '监听滚动容器 scrollTop（使用 passive: true 避免阻塞滚动线程），当超过 24–32px 阈值时切换顶栏为紧凑态：宽度由 100% 收窄至约 68%，顶部外边距下移 8px，圆角过渡为 999px 胶囊，并增强 backdrop-filter 与柔和投影。',
      '紧凑态淡出低优先级次级链接，仅保留当前文章标题或主返回动作；滚回顶部（scrollTop < 12px）设滞回区间（hysteresis）防止临界点反复抖动。',
      '在 prefers-reduced-transparency 下采用带清晰描边的纯白/深灰实心胶囊过渡。',
    ],
    acceptance: [
      '上下滚动文章时，顶栏在宽幅通栏与悬浮圆角胶囊间丝滑过渡，在阈值临界处不来回抽搐。',
      '滚动列表经过悬浮玻璃胶囊下方时文字柔和虚化，胶囊内标题始终锐利可读。',
    ],
  },
  preview: {
    hint: '在阅读框内上下滚动文章，观察顶部导航栏自动收缩为居中悬浮玻璃胶囊。',
    styles: `
      .sgn-frame {
        position: relative; width: min(100%, 23rem); height: 13.5rem; border-radius: var(--radius-lg);
        overflow: hidden; border: 1px solid #d6d3d1; background: #f5f5f4; color: #1c1917;
      }
      .sgn-header-wrap {
        position: absolute; inset: 0 0 auto; z-index: 2; display: flex; justify-content: center;
        padding: 0; pointer-events: none; transition: padding 280ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .sgn-frame[data-compact="true"] .sgn-header-wrap { padding: 8px 16px 0; }
      .sgn-nav {
        pointer-events: auto; display: flex; align-items: center; justify-content: space-between;
        width: 100%; min-height: 2.625rem; padding: 0 14px; border-radius: 0;
        background: rgba(250, 250, 249, 0.82); backdrop-filter: blur(14px);
        border-bottom: 1px solid rgba(28, 25, 23, 0.08);
        transition: width 300ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 300ms ease,
          box-shadow 300ms ease, min-height 280ms ease;
      }
      .sgn-frame[data-compact="true"] .sgn-nav {
        width: 72%; min-height: 2.125rem; border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.9);
        box-shadow: inset 0 1px 0 #ffffff, 0 8px 20px rgba(28, 25, 23, 0.12);
      }
      .sgn-brand { font-size: 0.8125rem; font-weight: 750; }
      .sgn-links { display: flex; gap: 10px; font-size: 0.75rem; color: #57534e; transition: opacity 180ms ease; }
      .sgn-frame[data-compact="true"] .sgn-links { opacity: 0.65; font-size: 0.6875rem; }
      .sgn-scroll {
        position: absolute; inset: 0; overflow-y: auto; padding: 54px 14px 18px;
        display: grid; gap: 10px; overscroll-behavior: contain; scrollbar-width: thin;
      }
      .sgn-card {
        padding: 12px 14px; border-radius: 10px; background: #ffffff;
        border: 1px solid #e7e5e4; display: grid; gap: 4px;
      }
      .sgn-card strong { font-size: 0.8125rem; }
      .sgn-card p { font-size: 0.75rem; color: #57534e; line-height: 1.5; }
      @media (prefers-reduced-transparency: reduce) {
        .sgn-nav { background: #fafaf9; backdrop-filter: none; }
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const frame = element('div', 'sgn-frame');
      frame.dataset.compact = 'false';

      const headerWrap = element('div', 'sgn-header-wrap');
      const nav = element('header', 'sgn-nav');
      const brand = element('span', 'sgn-brand', 'Atelier Monograph');
      const rightInfo = element('span', 'sgn-links', '目录 · 订阅');
      nav.append(brand, rightInfo);
      headerWrap.append(nav);

      const scroller = element('div', 'sgn-scroll');
      scroller.tabIndex = 0;
      scroller.setAttribute('aria-label', '长文阅读滚动区');
      for (const [t, p] of sections) {
        const c = element('article', 'sgn-card');
        c.append(element('strong', '', t), element('p', '', p));
        scroller.append(c);
      }

      frame.append(headerWrap, scroller);
      stack.append(frame);
      host.append(stack);

      let compact = false;
      scroller.addEventListener('scroll', () => {
        const y = scroller.scrollTop;
        if (!compact && y > 26) {
          compact = true;
          frame.dataset.compact = 'true';
          rightInfo.textContent = '阅读中 ↑';
        } else if (compact && y < 12) {
          compact = false;
          frame.dataset.compact = 'false';
          rightInfo.textContent = '目录 · 订阅';
        }
      }, { passive: true });

      return {
        replay() {
          const target = scroller.scrollTop > 20 ? 0 : 95;
          scroller.scrollTo({ top: target, behavior: motionEnabled() ? 'smooth' : 'auto' });
        },
      };
    },
  },
} satisfies DemoDefinition;
