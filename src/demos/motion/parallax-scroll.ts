import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'parallax-scroll',
  categoryId: 'motion',
  name: '视差滚动',
  nameEn: 'Parallax Scrolling',
  order: 55,
  summary: '滚动时远景、中景、前景以不同速率位移（如 0.3x / 0.6x / 1x），用相对速度差营造景深。',
  explanation: '像坐火车看窗外：近处的电线杆飞快掠过，远处的山几乎不动，层次一下就出来了。',
  tags: ['视差滚动', 'Parallax', '景深', '滚动联动', 'scroll-linked', 'Hero 视差', 'animation-timeline'],
  references: {
    web: { keyword: 'animation-timeline: scroll() · transform: translate3d on passive scroll listener' },
    flutter: { keyword: 'CustomScrollView + SliverPersistentHeader · Flow / ScrollController offset' },
    swiftui: { keyword: 'GeometryReader + .scrollTransition · .visualEffect { offset }' },
    compose: { keyword: 'LazyListState.firstVisibleItemScrollOffset · Modifier.graphicsLayer { translationY }' },
  },
  prompt: {
    requirements: [
      '把头图拆成 3 层：背景速率 0.3、中景 0.6、前景内容 1.0（随滚动正常移动）；各层位移 = scrollTop × (1 - rate)，仅使用 transform: translate3d 避免重排。',
      '滚动监听使用 passive 事件并合并到 requestAnimationFrame，位移幅度上限 ≤ 容器高度的 30%，防止出现空隙；对背景层预留 20% 超出高度。',
      'prefers-reduced-motion 下关闭视差，所有层随内容同速滚动。',
    ],
    acceptance: [
      '上下滚动时三层移动速度明显不同，且任意位置不露出底部空白。',
      '快速滚动不卡顿，滚动结束后各层位置与 scrollTop 严格对应。',
    ],
  },
  preview: {
    hint: '在画面内上下滚动，观察远、中、近三层的相对位移。',
    styles: `
      .pl-view { position: relative; width: min(100%, 22rem); height: 14rem; border-radius: var(--radius-lg); overflow: hidden; border: 1px solid var(--stage-rule); background: #27272a; }
      .pl-scroll { position: absolute; inset: 0; overflow-y: auto; scrollbar-width: thin; }
      .pl-hero { position: relative; height: 9rem; overflow: hidden; }
      .pl-layer { position: absolute; left: 0; right: 0; will-change: transform; }
      .pl-far { top: -20%; height: 140%; background: linear-gradient(#52525b, #3f3f46); }
      .pl-mid { bottom: -20%; height: 70%; background: #44403c; clip-path: polygon(0 60%, 25% 25%, 45% 55%, 70% 15%, 100% 50%, 100% 100%, 0 100%); }
      .pl-near { bottom: -20%; height: 45%; background: #292524; clip-path: polygon(0 55%, 18% 35%, 40% 65%, 65% 30%, 85% 55%, 100% 40%, 100% 100%, 0 100%); }
      .pl-title { position: absolute; left: 16px; bottom: 14px; color: #fafaf9; font-weight: 750; z-index: 2; }
      .pl-body { background: #fafaf9; color: #1c1917; padding: 16px; display: grid; gap: 10px; font-size: .8125rem; line-height: 1.6; position: relative; z-index: 2; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const view = element('div', 'pl-view');
      const scroller = element('div', 'pl-scroll');
      scroller.tabIndex = 0;
      scroller.setAttribute('aria-label', '视差滚动演示');
      const hero = element('div', 'pl-hero');
      const far = element('div', 'pl-layer pl-far');
      const mid = element('div', 'pl-layer pl-mid');
      const near = element('div', 'pl-layer pl-near');
      hero.append(far, mid, near, element('div', 'pl-title', '三层景深 · 0.3x / 0.6x / 1x'));
      const body = element('div', 'pl-body');
      for (let i = 1; i <= 6; i++) body.append(element('p', '', `第 ${i} 段：继续向下滚动，背景层移动得更慢，前景层与正文同速。`));
      scroller.append(hero, body);
      view.append(scroller);
      stack.append(view, element('p', 'demo-caption', '滚动速率比：背景 0.3 · 中景 0.6 · 前景 1.0'));
      host.append(stack);

      let raf = 0;
      function update(): void {
        raf = 0;
        if (!motionEnabled()) { far.style.transform = mid.style.transform = near.style.transform = ''; return; }
        const y = scroller.scrollTop;
        far.style.transform = `translate3d(0, ${y * 0.7}px, 0)`;
        mid.style.transform = `translate3d(0, ${y * 0.4}px, 0)`;
        near.style.transform = 'translate3d(0, 0, 0)';
      }
      const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
      scroller.addEventListener('scroll', onScroll, { passive: true });
      return {
        replay() {
          scroller.scrollTo({ top: scroller.scrollTop > 40 ? 0 : 140, behavior: motionEnabled() ? 'smooth' : 'auto' });
        },
        destroy() { cancelAnimationFrame(raf); scroller.removeEventListener('scroll', onScroll); },
      };
    },
  },
} satisfies DemoDefinition;
