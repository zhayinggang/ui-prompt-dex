import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

const cards = [
  ['砂岩峡谷', '#57534e'], ['雾中森林', '#44574d'], ['深海灯塔', '#3f4f63'], ['极夜营地', '#4d4a5c'], ['沙漠星空', '#5c4a42'], ['冰川湖', '#48595c'],
] as const;

export default {
  id: 'snap-carousel',
  categoryId: 'layout',
  name: '横向吸附轮播卡片',
  nameEn: 'Snap Carousel',
  order: 50,
  summary: '一排卡片横向滑动，松手后自动吸附到最近卡片的对齐位置，两侧露出相邻卡片边缘提示可继续滑动，并带分页点。',
  explanation: '像翻名片盒：左右划动卡片，松手后卡片自己“咔”地对齐到中间，旁边还露出一点上一张和下一张的边，告诉你还能继续翻。',
  tags: ['轮播', 'Snap Carousel', '横向吸附', 'scroll-snap', 'Carousel', 'PageView', '卡片滑动'],
  references: {
    web: { keyword: 'scroll-snap-type: x mandatory · scroll-snap-align: center · scroll-padding-inline · IntersectionObserver 分页点' },
    flutter: { keyword: 'PageView(controller: PageController(viewportFraction: 0.8)) · CarouselView (Material 3)' },
    swiftui: { keyword: 'ScrollView(.horizontal) + .scrollTargetBehavior(.viewAligned) + .scrollTargetLayout()' },
    compose: { keyword: 'HorizontalPager(pageSize, contentPadding) · HorizontalMultiBrowseCarousel' },
  },
  prompt: {
    requirements: [
      '容器 scroll-snap-type: x mandatory，卡片 scroll-snap-align: center，宽度约为视口 78%–82%，两侧通过 padding-inline（10%）露出相邻卡片 8–10% 边缘；卡片间距 12px。',
      '当前居中卡片 scale(1)，相邻卡片 scale(0.92)、opacity 0.7（150 ms 过渡）；分页点与当前索引同步（IntersectionObserver / scroll 事件换算），点击圆点平滑滚动到对应卡片。',
      '提供上一张/下一张按钮与键盘 ←/→；触控惯性由系统处理，不用 JS 拦截拖动；prefers-reduced-motion 下按钮跳转使用 auto。',
    ],
    acceptance: [
      '任意位置松手后卡片都会吸附居中，分页点与居中卡片一致。',
      '键盘与按钮可逐张切换，边界处按钮禁用。',
    ],
  },
  preview: {
    hint: '左右拖动或点击按钮 / 分页点切换卡片，观察吸附居中。',
    styles: `
      .sc-wrap { width: min(100%, 22rem); display: grid; gap: 10px; }
      .sc-track { display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; padding: 14px 10%; scroll-padding-inline: 10%; scrollbar-width: none; border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); }
      .sc-track::-webkit-scrollbar { display: none; }
      .sc-card { flex: 0 0 80%; height: 9.5rem; scroll-snap-align: center; border-radius: 18px; padding: 14px; display: flex; align-items: flex-end; font-weight: 750; color: #fafaf9; transform: scale(.92); opacity: .7; transition: transform 150ms, opacity 150ms; border: 1px solid rgba(255,255,255,.1); }
      .sc-card[data-active="true"] { transform: scale(1); opacity: 1; }
      .sc-dots { display: flex; justify-content: center; gap: 6px; }
      .sc-dot { width: 8px; height: 8px; padding: 0; border-radius: 50%; border: 0; background: rgba(255,255,255,.25); transition: width 150ms, background 150ms; }
      .sc-dot[aria-current="true"] { width: 22px; border-radius: 4px; background: #f4f4f5; }
      .sc-nav { display: flex; justify-content: center; gap: 8px; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const wrap = element('div', 'sc-wrap');
      const track = element('div', 'sc-track');
      track.tabIndex = 0;
      track.setAttribute('aria-label', '轮播卡片');
      const dots = element('div', 'sc-dots');
      const nav = element('div', 'sc-nav');
      const prev = button('上一张', 'demo-control', 'left');
      const next = button('下一张', 'demo-control demo-control-light', 'right');
      nav.append(prev, next);
      const items = cards.map(([t, c], i) => {
        const card = element('div', 'sc-card', t);
        card.style.background = c;
        track.append(card);
        const d = element('button', 'sc-dot');
        d.type = 'button';
        d.setAttribute('aria-label', `第 ${i + 1} 张`);
        d.addEventListener('click', () => go(i));
        dots.append(d);
        return { card, d };
      });
      wrap.append(track, dots, nav);
      stack.append(wrap);
      host.append(stack);

      let current = 0;
      function mark(i: number): void {
        current = i;
        items.forEach(({ card, d }, k) => { card.dataset.active = String(k === i); d.setAttribute('aria-current', String(k === i)); });
        prev.disabled = i === 0;
        next.disabled = i === cards.length - 1;
      }
      function go(i: number): void {
        const t = items[Math.max(0, Math.min(items.length - 1, i))]?.card;
        if (t) track.scrollTo({ left: t.offsetLeft - (track.clientWidth - t.offsetWidth) / 2, behavior: motionEnabled() ? 'smooth' : 'auto' });
      }
      let raf = 0;
      const onScroll = () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const center = track.scrollLeft + track.clientWidth / 2;
          let best = 0, dist = Infinity;
          items.forEach(({ card }, k) => {
            const d = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center);
            if (d < dist) { dist = d; best = k; }
          });
          if (best !== current) mark(best);
        });
      };
      track.addEventListener('scroll', onScroll, { passive: true });
      track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); } });
      prev.addEventListener('click', () => go(current - 1));
      next.addEventListener('click', () => go(current + 1));
      mark(0);
      requestAnimationFrame(() => go(0));
      return {
        replay() { go(current >= cards.length - 1 ? 0 : current + 1); },
        destroy() { cancelAnimationFrame(raf); },
      };
    },
  },
} satisfies DemoDefinition;
