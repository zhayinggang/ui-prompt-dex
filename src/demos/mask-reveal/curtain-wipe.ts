import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'curtain-wipe',
  categoryId: 'mask-reveal',
  name: '划帘对比揭示',
  nameEn: 'Before / After Curtain Wipe',
  order: 20,
  summary: '拖动垂直分界线实时裁切上层画面，直观对比修图、滤镜或改版前后的视觉差异。',
  explanation: '像把两张完全对齐的照片叠在一起，再左右拉开上面那张的幕布，分界线两侧正好呈现两个版本。',
  tags: ['遮罩', '裁切', '对比', '滑块', '前后对比', 'before after', 'image comparison'],
  prompt: {
    requirements: [
      '用同尺寸图层叠放前后两版内容，通过 CSS clip-path: inset() 或遮罩边界裁切上层，严禁挤压或缩放图像。',
      '同时支持直接拖动画面分界线与原生 range 滑块（0%–100%），支持左右方向键微调，实时更新无障碍百分比读数。',
      '在分界线上放置高对比度拖动手柄，并为左右两个版本提供清晰的角标命名。',
    ],
    acceptance: [
      '拖动或按键时分界线与裁切边缘帧级同步，两层图像像素级对齐无偏移。',
      '在 0% 与 100% 边界位置手柄仍可抓取，键盘用户能独立完成任意比例对比。',
    ],
  },
  preview: {
    hint: '拖动滑块或使用左右方向键，实时对比原色与黑白版本。',
    styles: `
      .wipe-stack { max-width: 25rem; }
      .wipe-image {
        position: relative; width: 100%; height: 12rem; overflow: clip;
        border-radius: var(--radius-md); border: 1px solid var(--stage-rule);
        background: var(--stage-deep); box-shadow: 0 14px 28px rgba(2, 6, 23, 0.35);
      }
      .wipe-image img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
      .wipe-base { filter: grayscale(1) brightness(0.85); }
      .wipe-layer { clip-path: inset(0 calc(100% - var(--position)) 0 0); }
      .wipe-edge {
        position: absolute; inset-block: 0; left: var(--position); width: 2px;
        transform: translateX(-1px); background: #ffffff; box-shadow: 0 0 10px rgba(2, 6, 23, 0.5);
      }
      .wipe-edge::after {
        content: "↔"; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
        display: grid; place-items: center; width: 1.875rem; height: 1.875rem; border-radius: 999px;
        background: #ffffff; color: var(--ink); font-size: 0.75rem; font-weight: 700;
        box-shadow: 0 4px 12px rgba(2, 6, 23, 0.35);
      }
      .wipe-label { display: grid; gap: var(--space-1); width: 100%; }
      .wipe-label input { width: 100%; min-height: 2rem; margin: 0; accent-color: #818cf8; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack wipe-stack');
      const frame = element('div', 'wipe-image');
      const base = element('img', 'wipe-base');
      base.src = canyon;
      base.alt = '同一峡谷图像，左侧为原色，右侧为黑白';
      base.width = 960;
      base.height = 640;
      const layer = base.cloneNode() as HTMLImageElement;
      layer.className = 'wipe-layer';
      layer.alt = '';
      const label = element('label', 'wipe-label');
      const output = element('span', 'demo-caption');
      const slider = element('input');
      slider.type = 'range';
      slider.min = '0';
      slider.max = '100';
      slider.setAttribute('aria-label', '原色区域比例');
      label.append(output, slider);
      frame.append(base, layer, element('span', 'wipe-edge'));
      stack.append(frame, label);
      host.append(stack);
      let frameId = 0;

      function setPosition(value: number): void {
        slider.value = String(value);
        output.textContent = `原色占比 ${value}% · 黑白占比 ${100 - value}%`;
        frame.style.setProperty('--position', `${value}%`);
      }

      slider.addEventListener('input', () => {
        cancelAnimationFrame(frameId);
        setPosition(slider.valueAsNumber);
      });
      setPosition(50);

      return {
        replay() {
          cancelAnimationFrame(frameId);
          if (!motionEnabled()) {
            setPosition(100);
            return;
          }
          setPosition(0);
          const start = performance.now();
          function step(now: number): void {
            const progress = Math.min((now - start) / 850, 1);
            setPosition(Math.round(progress * 100));
            if (progress < 1) frameId = requestAnimationFrame(step);
          }
          frameId = requestAnimationFrame(step);
        },
        destroy() { cancelAnimationFrame(frameId); },
      };
    },
  },
} satisfies DemoDefinition;
