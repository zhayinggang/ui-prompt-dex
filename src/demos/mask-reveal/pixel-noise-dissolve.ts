import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'pixel-noise-dissolve',
  categoryId: 'mask-reveal',
  name: '噪点像素溶解揭示',
  nameEn: 'Pixel Noise Threshold Dissolve',
  order: 50,
  summary: '为网格像素块预分配伪随机噪声阈值，随转场进度推进按阈值先后逐粒消融旧图层、凝结新画面。',
  explanation: '像复古游戏或沙画切换场景：旧画面化成细密的小方格颗粒一点点消散，新画面在沙粒落定后清晰浮现。',
  tags: ['像素溶解', '噪点转场', 'Pixel Dissolve', 'Dither Wipe', 'Noise Threshold', '颗粒消融', 'Canvas遮罩'],
  references: {
    web: { keyword: 'Canvas 2D Bayer / noise threshold matrix · WebGL fragment step(threshold, noise)' },
    flutter: { keyword: 'FragmentProgram (GLSL noise step) · CustomPainter grid alpha' },
    swiftui: { keyword: '.layerEffect(ShaderLibrary.noiseDissolve) (iOS 17+)' },
    compose: { keyword: 'RuntimeShader (AGSL) + RenderEffect.createRuntimeShaderEffect' },
  },
  prompt: {
    requirements: [
      '预生成确定性二维噪声或 Bayer 抖动矩阵（避免每帧重新随机造成刺眼雪花噪波），比较 cellThreshold < progress 决定该网格显示新画面还是旧画面。',
      '网格粒度控制在 8–14px（兼顾颗粒质感与清晰度），在阈值附近 ±0.08 区间可叠加短暂过渡色阶让溶解边缘更细腻。',
      '全程时长 550–720 ms；当 progress === 0 或 1 时直接显示纯净静态层释放绘制开销，prefers-reduced-motion 下改用标准交叉淡化。',
    ],
    acceptance: [
      '溶解与重组遵循固定空间噪声分布，视觉稳定不闪烁雪花杂讯。',
      '转场结束后画面完整锐利，无孤立漏网像素格残留。',
    ],
  },
  preview: {
    hint: '点击「像素溶解切换」或拖动阈值滑杆逐帧检视颗粒消融过程。',
    styles: `
      .pnd-wrap { position: relative; width: min(100%, 21.5rem); height: 11.75rem; border-radius: var(--radius-lg); overflow: hidden; border: 1px solid var(--stage-rule); }
      .pnd-canvas { width: 100%; height: 100%; display: block; }
      .pnd-bar { display: flex; align-items: center; gap: var(--space-3); width: min(100%, 21.5rem); }
      .pnd-bar input { flex: 1; accent-color: #f8fafc; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const wrap = element('div', 'pnd-wrap');
      const canvas = element('canvas', 'pnd-canvas');
      canvas.width = 344;
      canvas.height = 188;
      wrap.append(canvas);

      const bar = element('div', 'pnd-bar');
      const btn = button('像素溶解切换', 'demo-control demo-control-light', 'replay');
      const slider = element('input');
      slider.type = 'range';
      slider.min = '0';
      slider.max = '100';
      slider.value = '100';
      slider.setAttribute('aria-label', '像素溶解阈值进度');
      bar.append(btn, slider);
      stack.append(wrap, bar);
      host.append(stack);

      const ctx = canvas.getContext('2d');
      const cell = 8;
      const cols = Math.ceil(canvas.width / cell);
      const rows = Math.ceil(canvas.height / cell);
      const noise = new Float32Array(cols * rows);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const v = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
          const rnd = v - Math.floor(v);
          const diag = (c / cols + r / rows) * 0.5;
          noise[r * cols + c] = rnd * 0.68 + diag * 0.32;
        }
      }

      let progress = 1;
      let toLight = true;
      let raf = 0;

      function render(p: number): void {
        progress = Math.max(0, Math.min(1, p));
        slider.value = String(Math.round(progress * 100));
        if (!ctx) return;
        const w = canvas.width;
        const h = canvas.height;

        ctx.fillStyle = '#18181b';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#a1a1aa';
        ctx.font = '600 13px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SCENE A · 暗夜石板底图', w / 2, h / 2 + 4);

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const threshold = noise[r * cols + c] ?? 0.5;
            if (progress > threshold) {
              const t = c / cols;
              const lightness = Math.round(244 - t * 18);
              ctx.fillStyle = `rgb(${lightness}, ${lightness - 2}, ${lightness - 6})`;
              ctx.fillRect(c * cell, r * cell, cell, cell);
            }
          }
        }

        if (progress > 0.55) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, (progress - 0.55) / 0.35);
          ctx.fillStyle = '#1c1917';
          ctx.font = '700 14px system-ui, sans-serif';
          ctx.fillText('SCENE B · 暖白矩阵显影完成', w / 2, h / 2 + 5);
          ctx.restore();
        }
      }

      function animateToggle(): void {
        cancelAnimationFrame(raf);
        toLight = !toLight;
        const target = toLight ? 1 : 0;
        if (!motionEnabled()) {
          render(target);
          return;
        }
        const start = progress;
        const t0 = performance.now();
        function step(now: number): void {
          const t = Math.min(1, (now - t0) / 640);
          render(start + (target - start) * t);
          if (t < 1) raf = requestAnimationFrame(step);
        }
        raf = requestAnimationFrame(step);
      }

      slider.addEventListener('input', () => {
        cancelAnimationFrame(raf);
        render(slider.valueAsNumber / 100);
      });
      btn.addEventListener('click', animateToggle);
      render(1);

      return {
        replay: animateToggle,
        destroy() { cancelAnimationFrame(raf); },
      };
    },
  },
} satisfies DemoDefinition;
