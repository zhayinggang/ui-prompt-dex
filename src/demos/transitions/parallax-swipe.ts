import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'parallax-swipe',
  categoryId: 'transitions',
  name: '视差滑动切页',
  nameEn: 'Parallax Page Swipe',
  order: 110,
  summary: '水平切换画廊或引导页时，前景文字卡片与底层摄影画面以不同速率错位移动，产生电影级景深视差。',
  explanation: '像坐在行驶的列车里看窗外，近处的护栏掠过得快，远处的山峦移动得慢，滑动起来立体感十足。',
  tags: ['视差切页', 'Parallax Swipe', '画廊轮播', '引导页', 'Carousel', '景深滚动'],
  prompt: {
    requirements: [
      '切换页面时，前景内容层按 100% 宽度平移，同时底层背景图仅按 25%–35% 速率反向或同向偏移，形成清晰的视差层次。',
      '同步更新分页指示器与无障碍当前页提示（aria-live），支持左右按钮、键盘方向键及移动端触摸滑动切换。',
      '统一使用 transform: translate3d() 驱动位移避免重排；在 prefers-reduced-motion 下取消视差速率差并直接切换卡片。',
    ],
    acceptance: [
      '前后切换时背景与前景速度差清晰自然，画廊边缘无露底黑边。',
      '在首尾页支持边界禁用或无缝循环，指示点始终与当前页一致。',
    ],
  },
  preview: {
    hint: '点击左右切换按钮，观察背景山谷与前景标题的错速视差效果。',
    styles: `
      .para-card {
        position: relative; width: min(100%, 22rem); height: 12.5rem; overflow: clip;
        border-radius: var(--radius-md); border: 1px solid var(--stage-rule);
        background: #020617; box-shadow: 0 16px 32px rgba(2, 6, 23, 0.45);
      }
      .para-bg {
        position: absolute; inset: 0; width: 135%; height: 100%; object-fit: cover;
        filter: brightness(0.68);
        transform: translate3d(calc(var(--idx, 0) * -12%), 0, 0);
        transition: transform 520ms cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .para-track {
        position: relative; z-index: 1; display: flex; width: 300%; height: 100%;
        transform: translate3d(calc(var(--idx, 0) * -33.333%), 0, 0);
        transition: transform 460ms cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .para-slide {
        flex: 0 0 33.333%; display: grid; align-content: end; gap: 0.25rem;
        padding: var(--space-4); color: #ffffff;
        background: linear-gradient(180deg, transparent 25%, rgba(2, 6, 23, 0.78));
      }
      .para-title { font-size: 1.125rem; font-weight: 750; }
      .para-sub { font-size: 0.8125rem; color: rgba(248, 250, 252, 0.82); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'para-card');
      const bg = element('img', 'para-bg');
      bg.src = canyon;
      bg.alt = '';
      const track = element('div', 'para-track');
      const slides = [
        { title: '01 · 晨曦峡谷', sub: '背景以 1/3 速率缓移，前景文字以 1x 速率滑入' },
        { title: '02 · 层叠砂岩', sub: '错速运动让静态摄影产生电影镜头推拉感' },
        { title: '03 · 落日余晖', sub: '常用于 App 引导页与全屏作品集画廊' },
      ];
      for (const s of slides) {
        const slide = element('div', 'para-slide');
        slide.append(element('h3', 'para-title', s.title), element('p', 'para-sub', s.sub));
        track.append(slide);
      }
      card.append(bg, track);

      const controls = element('div', 'demo-actions');
      const prev = button('上一张', 'demo-control', 'left');
      const next = button('下一张', 'demo-control demo-control-light', 'right');
      controls.append(prev, next);
      stack.append(card, controls);
      host.append(stack);

      let idx = 0;
      function setIdx(nextIdx: number): void {
        idx = (nextIdx + slides.length) % slides.length;
        card.style.setProperty('--idx', String(idx));
      }
      prev.addEventListener('click', () => setIdx(idx - 1));
      next.addEventListener('click', () => setIdx(idx + 1));
      setIdx(0);

      return { replay() { setIdx(idx + 1); } };
    },
  },
} satisfies DemoDefinition;
