import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'scroll-progress-reveal',
  categoryId: 'motion',
  name: '滚动进度与视口揭示',
  nameEn: 'Scroll Progress & Viewport Reveal',
  order: 140,
  summary: '顶部阅读进度条随滚动位置实时伸缩，进入视口的卡片同步上浮淡入，让长页面阅读富有节奏感。',
  explanation: '像翻阅一本带进度书签的画册：顶部细线实时告诉你读到了百分之几，滑到每一张新卡片时它都会轻巧浮现。',
  tags: ['滚动动画', 'Scroll Reveal', '阅读进度条', 'Scroll-Driven', 'IntersectionObserver', '视口浮现'],
  prompt: {
    requirements: [
      '顶部进度条使用 transform: scaleX(progress)（transform-origin: left）绑定容器或页面滚动进度，优先考虑现代 CSS Scroll-Driven Animations（animation-timeline: scroll()）并兼容 scroll 事件节流。',
      '列表卡片使用 IntersectionObserver（threshold 0.2）在首次进入视口时从 translateY(16px) 与 opacity: 0 平滑淡入（320–400 ms），仅触发一次避免反复闪烁。',
      '开启 prefers-reduced-motion 时直接展示全部卡片，保留顶部阅读进度条的实时比例反馈。',
    ],
    acceptance: [
      '上下滚动时顶部进度条与当前滚动位置严格同步，从 0% 平滑到 100%。',
      '新进入视口的卡片依次浮现，快速滚动到底部时所有卡片均可完整可见。',
    ],
  },
  preview: {
    hint: '在下方预览卡片区上下滚动，观察顶部进度条联动与卡片入场浮现。',
    styles: `
      .srev-frame {
        position: relative; width: min(100%, 21.5rem); height: 14.5rem; overflow: hidden;
        border-radius: var(--radius-md); border: 1px solid var(--stage-rule);
        background: var(--well); color: var(--ink); display: grid; grid-template-rows: auto 1fr;
        box-shadow: 0 16px 32px rgba(2, 6, 23, 0.42);
      }
      .srev-bar-track { height: 0.25rem; background: var(--rule); }
      .srev-bar {
        height: 100%; background: linear-gradient(90deg, #4f46e5, #06b6d4);
        transform-origin: left center; transform: scaleX(0);
      }
      .srev-scroll { overflow-y: auto; padding: var(--space-3); display: grid; gap: var(--space-3); scrollbar-width: thin; }
      .srev-card {
        padding: var(--space-3) var(--space-4); border-radius: var(--radius-sm);
        border: 1px solid var(--rule); background: var(--plate);
        opacity: 0; transform: translateY(14px);
        transition: opacity 340ms ease-out, transform 360ms cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .srev-card[data-shown="true"] { opacity: 1; transform: none; }
      .srev-card strong { display: block; font-size: 0.875rem; }
      .srev-card span { display: block; margin-top: 0.2rem; font-size: 0.75rem; color: var(--muted); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const frame = element('div', 'srev-frame');
      const barTrack = element('div', 'srev-bar-track');
      const bar = element('div', 'srev-bar');
      barTrack.append(bar);

      const scroller = element('div', 'srev-scroll');
      const cardsData = [
        { title: '01 · 响应式布局骨架', desc: '先确立清晰栅格与留白节奏，再叠加动效层。' },
        { title: '02 · 顶部进度联动', desc: '使用 scaleX 映射滚动比例，零重排高性能渲染。' },
        { title: '03 · 视口按需浮现', desc: '向下滚动查看下方卡片依次柔和上浮。' },
        { title: '04 · 物理缓出曲线', desc: '短距离位移搭配透明渐显，避免喧宾夺主。' },
        { title: '05 · 已抵达文末', desc: '顶部进度条同步抵达 100%，阅读闭环完成。' },
      ];
      const cards = cardsData.map((d) => {
        const c = element('article', 'srev-card');
        c.append(element('strong', '', d.title), element('span', '', d.desc));
        if (!motionEnabled()) c.dataset.shown = 'true';
        scroller.append(c);
        return c;
      });

      frame.append(barTrack, scroller);
      const caption = element('p', 'demo-caption', '阅读进度：0%（请在框内向下滚动）');
      stack.append(frame, caption);
      host.append(stack);

      function updateScroll(): void {
        const max = scroller.scrollHeight - scroller.clientHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / max)) : 0;
        bar.style.transform = `scaleX(${ratio.toFixed(3)})`;
        caption.textContent = `阅读进度：${Math.round(ratio * 100)}%`;
        const viewBottom = scroller.scrollTop + scroller.clientHeight - 16;
        for (const card of cards) {
          if (card.offsetTop <= viewBottom) card.dataset.shown = 'true';
        }
      }

      scroller.addEventListener('scroll', updateScroll, { passive: true });
      requestAnimationFrame(updateScroll);

      return {
        replay() {
          for (const card of cards) delete card.dataset.shown;
          scroller.scrollTo({ top: 0, behavior: 'auto' });
          updateScroll();
          scroller.scrollTo({ top: scroller.scrollHeight, behavior: motionEnabled() ? 'smooth' : 'auto' });
        },
        destroy() { scroller.removeEventListener('scroll', updateScroll); },
      };
    },
  },
} satisfies DemoDefinition;
