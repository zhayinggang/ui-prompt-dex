import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'corner-peel',
  categoryId: 'mask-reveal',
  name: '页角卷起揭示',
  nameEn: 'Page Corner Peel Reveal',
  order: 55,
  summary: '卡片右上角像真实纸张一样沿 45° 折痕卷起，投下立体阴影并露出藏在背面的彩蛋信息或下一张书页。',
  explanation: '像手账本或礼券右上角微微翘起一个小折角，手指一掀就能偷看到底下一页藏着的优惠码或批注。',
  tags: ['页角卷起', '折角翻页', 'Corner Peel', 'Page Curl', '书页掀起', '折纸阴影', '优惠券揭秘'],
  references: {
    web: { keyword: 'clip-path: polygon(...) + 45deg folded flap gradient & drop-shadow' },
    flutter: { keyword: 'CustomClipper + Transform(Matrix4diagonal/skew) · page_curl shader' },
    swiftui: { keyword: 'UIPageViewController(.pageCurl) / Metal pageCurl shader' },
    compose: { keyword: 'Canvas clipPath + Brush.linearGradient curl crease shadow' },
  },
  prompt: {
    requirements: [
      '顶层纸张右上角采用 clip-path: polygon(0 0, calc(100% - var(--peel)) 0, 100% var(--peel), 100% 100%, 0 100%) 裁掉三角缺口，直接透出底层真实内容。',
      '同步在缺口左下侧贴合一枚尺寸为 var(--peel) 的等腰直角翻折背面三角形（带纸背灰阶高光与柔和投影），模拟真实折痕曲率。',
      '悬停时可微翘 28px 暗示可翻开，点击或拖动滑杆在 450 ms 内掀开至全幅；prefers-reduced-motion 下简化为淡出顶层纸面。',
    ],
    acceptance: [
      '折角大小连续变化时，纸背翻折三角与顶层裁切斜边精准吻合不错位。',
      '底层隐藏口令或副页内容随折角扩大逐步显露，无需整页跳走。',
    ],
  },
  preview: {
    hint: '悬停卡片观察微翘提示，点击「掀开书角」或拖动滑杆控制卷起幅度。',
    styles: `
      .peel-stage {
        --peel: 44px;
        position: relative; width: min(100%, 20.5rem); height: 11.5rem; border-radius: var(--radius-md);
        overflow: hidden; border: 1px solid var(--stage-rule); background: #18181b;
      }
      .peel-under {
        position: absolute; inset: 0; display: grid; place-items: center; padding: var(--space-4);
        background: #27272a; color: #f8fafc; text-align: center;
      }
      .peel-code { font: 700 1rem/1.4 var(--app-mono); color: #fde68a; letter-spacing: 0.06em; }
      .peel-sheet {
        position: absolute; inset: 0; display: grid; align-content: end; padding: var(--space-4);
        background: #faf8f5; color: #1c1917;
        clip-path: polygon(0 0, calc(100% - var(--peel)) 0, 100% var(--peel), 100% 100%, 0 100%);
      }
      .peel-flap {
        position: absolute; top: 0; right: 0; width: var(--peel); height: var(--peel);
        background: linear-gradient(225deg, transparent 49.5%, #d6d3d1 50%, #f5f5f4 76%, #e7e5e4 100%);
        border-bottom-left-radius: 8px;
        box-shadow: -6px 6px 14px rgba(0, 0, 0, 0.28);
        pointer-events: none;
      }
      .peel-bar { display: flex; align-items: center; gap: var(--space-3); width: min(100%, 20.5rem); }
      .peel-bar input { flex: 1; accent-color: #f8fafc; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'peel-stage');
      const under = element('div', 'peel-under');
      under.append(element('div', '', '底层彩蛋已揭开'), element('p', 'peel-code', 'VIP-STUDIO-2026'));

      const sheet = element('div', 'peel-sheet');
      sheet.append(element('strong', '', '砂岩纪行 · 纸质手账封面'), element('span', 'demo-caption', '右上角折起露出内页兑换码'));
      const flap = element('div', 'peel-flap');
      stage.append(under, sheet, flap);

      const bar = element('div', 'peel-bar');
      const btn = button('完全掀开书角', 'demo-control demo-control-light');
      const slider = element('input');
      slider.type = 'range';
      slider.min = '24';
      slider.max = '280';
      slider.value = '56';
      slider.setAttribute('aria-label', '页角掀起尺寸');
      bar.append(btn, slider);
      stack.append(stage, bar);
      host.append(stack);

      let peeled = false;
      let size = 56;
      let raf = 0;

      function setPeel(px: number): void {
        size = px;
        slider.value = String(Math.round(px));
        stage.style.setProperty('--peel', `${px.toFixed(1)}px`);
      }

      function animatePeel(open: boolean): void {
        cancelAnimationFrame(raf);
        peeled = open;
        btn.textContent = peeled ? '盖回书角' : '完全掀开书角';
        const target = peeled ? 260 : 52;
        if (!motionEnabled()) {
          setPeel(target);
          return;
        }
        const start = size;
        const t0 = performance.now();
        function step(now: number): void {
          const t = Math.min(1, (now - t0) / 480);
          const eased = 1 - Math.pow(1 - t, 3);
          setPeel(start + (target - start) * eased);
          if (t < 1) raf = requestAnimationFrame(step);
        }
        raf = requestAnimationFrame(step);
      }

      slider.addEventListener('input', () => {
        cancelAnimationFrame(raf);
        setPeel(slider.valueAsNumber);
      });
      btn.addEventListener('click', () => animatePeel(!peeled));
      setPeel(56);

      return {
        replay() { animatePeel(!peeled); },
        destroy() { cancelAnimationFrame(raf); },
      };
    },
  },
} satisfies DemoDefinition;
