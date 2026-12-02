import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'clock-wipe',
  categoryId: 'mask-reveal',
  name: '时钟扇形扫描揭示',
  nameEn: 'Clock Sector Wipe',
  order: 15,
  summary: '以画面中心为圆心、12 点钟方向为起点，通过圆锥渐变遮罩顺时针 0°→360° 扇形扫过揭示新图层。',
  explanation: '像雷达扫描线或钟表指针走完一圈，指针扫过的扇面立刻显现出新画面，还没扫到的角度保留原画面。',
  tags: ['时钟擦除', '扇形揭示', 'Clock Wipe', 'conic-gradient', '雷达扫描转场', '圆形扇面', 'mask-image'],
  references: {
    web: { keyword: 'mask-image: conic-gradient(#000 var(--deg), transparent 0) · CSS @property' },
    flutter: { keyword: 'ClipPath + CustomClipper(Path..moveTo(center)..arcTo) · SweepGradient' },
    swiftui: { keyword: 'Shape path.addArc(startAngle:endAngle:) · .mask()' },
    compose: { keyword: 'Modifier.drawWithContent + drawArc(blendMode = BlendMode.DstIn)' },
  },
  prompt: {
    requirements: [
      '上层目标视图设置 mask-image: conic-gradient(from 0deg at 50% 50%, #000 0deg var(--angle), transparent var(--angle) 360deg)，在 650–800 ms 内以 cubic-bezier(0.22, 1, 0.36, 1) 驱动角度由 0deg 扫至 360deg。',
      '可在交界角附近留出 3deg–6deg 窄羽化过渡带避免锯齿硬边，确保底层与顶层画面尺寸完全对齐不发生缩放抖动。',
      '支持手动拖拽角度滑杆停在任意扇形开合角检视遮罩，并在 prefers-reduced-motion 下退化为 200 ms 整体透明度淡切。',
    ],
    acceptance: [
      '点击扫描揭示时扇形从正上方 12 点钟位置顺时针平滑闭合至 360° 完整画面。',
      '拖动角度滑杆可在 0°–360° 任意位置实时停驻预览扇面裁切边界。',
    ],
  },
  preview: {
    hint: '点击「顺时针扫描切换」或拖动下方角度滑杆观察圆锥遮罩扇面开合。',
    styles: `
      .cw-frame {
        position: relative; width: min(100%, 21.5rem); height: 11.75rem; border-radius: var(--radius-lg);
        overflow: hidden; border: 1px solid var(--stage-rule); background: #18181b;
      }
      .cw-base, .cw-top { position: absolute; inset: 0; display: grid; place-items: center; }
      .cw-base {
        background: linear-gradient(135deg, #27272a, #18181b); color: #d4d4d8;
        font-size: 0.875rem; font-weight: 600;
      }
      .cw-top img { width: 100%; height: 100%; object-fit: cover; }
      .cw-top-badge {
        position: absolute; bottom: 10px; right: 12px; padding: 3px 9px; border-radius: 999px;
        background: rgba(24, 24, 27, 0.76); color: #f8fafc; font-size: 0.75rem; backdrop-filter: blur(6px);
      }
      .cw-controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-3); width: min(100%, 21.5rem); }
      .cw-slider { flex: 1; min-width: 8rem; accent-color: #f8fafc; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const frame = element('div', 'cw-frame');
      const base = element('div', 'cw-base', '底层：夜幕底片 · 00:00');
      const top = element('div', 'cw-top');
      const img = element('img');
      img.src = canyon;
      img.alt = '风蚀峡谷晨光画面';
      top.append(img, element('span', 'cw-top-badge', '顶层：晨光显影 · 360°'));
      frame.append(base, top);

      const controls = element('div', 'cw-controls');
      const trigger = button('顺时针扫描切换', 'demo-control demo-control-light', 'replay');
      const slider = element('input', 'cw-slider');
      slider.type = 'range';
      slider.min = '0';
      slider.max = '360';
      slider.value = '225';
      slider.setAttribute('aria-label', '扇形扫描角度');
      controls.append(trigger, slider);

      const status = element('p', 'demo-caption', '当前扫描角：225°');
      status.setAttribute('aria-live', 'polite');
      stack.append(frame, controls, status);
      host.append(stack);

      let angle = 225;
      let revealed = true;
      let raf = 0;

      function applyAngle(deg: number): void {
        angle = Math.max(0, Math.min(360, deg));
        slider.value = String(Math.round(angle));
        const feather = angle <= 0 || angle >= 360 ? 0 : 4;
        const mask = `conic-gradient(from 0deg at 50% 50%, #000 0deg ${angle.toFixed(1)}deg, transparent ${(angle + feather).toFixed(1)}deg 360deg)`;
        top.style.maskImage = mask;
        top.style.webkitMaskImage = mask;
        status.textContent = `当前扫描角：${Math.round(angle)}°`;
      }

      function animateTo(target: number): void {
        cancelAnimationFrame(raf);
        if (!motionEnabled()) {
          applyAngle(target);
          return;
        }
        const startVal = angle;
        const startTime = performance.now();
        function step(now: number): void {
          const p = Math.min(1, (now - startTime) / 680);
          const eased = 1 - Math.pow(1 - p, 3);
          applyAngle(startVal + (target - startVal) * eased);
          if (p < 1) raf = requestAnimationFrame(step);
        }
        raf = requestAnimationFrame(step);
      }

      slider.addEventListener('input', () => {
        cancelAnimationFrame(raf);
        applyAngle(slider.valueAsNumber);
      });
      trigger.addEventListener('click', () => {
        revealed = !revealed;
        animateTo(revealed ? 360 : 0);
      });
      applyAngle(225);

      return {
        replay() {
          revealed = !revealed;
          animateTo(revealed ? 360 : 0);
        },
        destroy() { cancelAnimationFrame(raf); },
      };
    },
  },
} satisfies DemoDefinition;
