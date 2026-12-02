import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'feathered-gradient-wipe',
  categoryId: 'mask-reveal',
  name: '渐变羽化遮罩扫过',
  nameEn: 'Feathered Soft-Edge Mask Wipe',
  order: 45,
  summary: '利用带 25%–35% 宽透明度过渡带的线性渐变遮罩平推扫过画幅，消除传统硬切擦除的锋利分界线。',
  explanation: '像晨雾从山谷表面轻轻散开，显露新画面时交界处是一层柔和如云雾的半透明过渡带，完全看不到生硬的切刀痕迹。',
  tags: ['羽化遮罩', '渐变擦除', 'Soft Wipe', 'Feathered Mask', 'mask-image', '柔边揭示', '云雾显影'],
  references: {
    web: { keyword: 'mask-image: linear-gradient(105deg, #000 ..., transparent ...) · mask-size: 240%' },
    flutter: { keyword: 'ShaderMask(BlendMode.dstIn, LinearGradient stops)' },
    swiftui: { keyword: '.mask(LinearGradient(stops: ...) offset animation)' },
    compose: { keyword: 'Modifier.graphicsLayer(Offscreen) + drawRect(Brush.linearGradient, BlendMode.DstIn)' },
  },
  prompt: {
    requirements: [
      '构建宽度为容器 220%–260% 的斜向或水平线性遮罩（#000 0% 42%, transparent 58% 100%），通过改变 mask-position 从 100% 平移至 0% 实现无硬边扫过。',
      '确保起点时遮罩完全透明（0% 可见）、终点时遮罩完全覆盖（100% 不透明），避免羽化带残留在画面两侧边缘导致局部半透发灰。',
      '过渡时长建议 650–850 ms（ease-in-out 或柔缓减速曲线），在 prefers-reduced-motion 下退化为不透明度渐变。',
    ],
    acceptance: [
      '揭示扫过途中交界区域柔和过渡无锋利锯齿边，完全揭示后画面四角 100% 实色清晰。',
      '往返切换顺滑，支持随时反向隐去。',
    ],
  },
  preview: {
    hint: '点击「柔边羽化显影」观察宽过渡带遮罩如薄雾散开般揭示照片。',
    styles: `
      .fgw-stage {
        position: relative; width: min(100%, 21.5rem); height: 11.75rem; border-radius: var(--radius-lg);
        overflow: hidden; border: 1px solid var(--stage-rule); background: #1c1917;
      }
      .fgw-under {
        position: absolute; inset: 0; display: grid; place-items: center;
        color: #a8a29e; font-size: 0.8125rem;
      }
      .fgw-top {
        position: absolute; inset: 0;
        -webkit-mask-image: linear-gradient(105deg, #000 38%, transparent 62%);
        mask-image: linear-gradient(105deg, #000 38%, transparent 62%);
        -webkit-mask-size: 260% 100%;
        mask-size: 260% 100%;
      }
      .fgw-top img { width: 100%; height: 100%; object-fit: cover; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'fgw-stage');
      stage.append(element('div', 'fgw-under', '柔雾底板 · 等待羽化扫过'));
      const top = element('div', 'fgw-top');
      const img = element('img');
      img.src = canyon;
      img.alt = '羽化遮罩显影的峡谷景观';
      top.append(img);
      stage.append(top);

      const btn = button('柔边羽化隐去', 'demo-control demo-control-light', 'replay');
      const status = element('p', 'demo-caption', '当前状态：已完整显影（四角无半透残留）');
      status.setAttribute('aria-live', 'polite');
      stack.append(stage, btn, status);
      host.append(stack);

      let shown = true;
      let raf = 0;
      let pos = 0;

      function applyPos(p: number): void {
        pos = p;
        const val = `${p.toFixed(1)}% 0%`;
        top.style.maskPosition = val;
        top.style.webkitMaskPosition = val;
      }

      function toggle(): void {
        cancelAnimationFrame(raf);
        shown = !shown;
        btn.textContent = shown ? '柔边羽化隐去' : '柔边羽化显影';
        status.textContent = shown ? '羽化遮罩自左向右柔和显影' : '羽化遮罩柔和退隐回底板';
        const target = shown ? 0 : 100;
        if (!motionEnabled()) {
          applyPos(target);
          return;
        }
        const start = pos;
        const t0 = performance.now();
        function step(now: number): void {
          const t = Math.min(1, (now - t0) / 760);
          const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          applyPos(start + (target - start) * eased);
          if (t < 1) raf = requestAnimationFrame(step);
        }
        raf = requestAnimationFrame(step);
      }

      applyPos(0);
      btn.addEventListener('click', toggle);

      return {
        replay: toggle,
        destroy() { cancelAnimationFrame(raf); },
      };
    },
  },
} satisfies DemoDefinition;
