import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'glass-lens-slider',
  categoryId: 'liquid-glass',
  name: '液态玻璃透镜滑块',
  nameEn: 'Liquid Glass Lens Slider',
  order: 60,
  summary: '拖动数值滑块时，实心暖白圆钮瞬间抬起放大为清透折射的液态玻璃胶囊透镜，松开后柔顺回落为静谧圆钮。',
  explanation: '像手指按住一颗安静的白色圆扣左右推：一旦按下滑动，它立刻变成透明水滴镜片把底下的进度条边缘折射出来，松手又变回干净的白圆点。',
  tags: ['液态透镜滑块', 'Liquid Glass Slider', 'iOS 26 Slider', '水滴手柄', 'Lens Knob', '按压折射', '中性滑块'],
  references: {
    web: { keyword: '<input type="range"> + pointerdown transparent backdrop-filter pill knob' },
    flutter: { keyword: 'SliderTheme(thumbShape: CustomGlassLensThumbShape)' },
    swiftui: { keyword: 'Slider(value:in:) (iOS 26 Liquid Glass thumb)' },
    compose: { keyword: 'Slider(thumb = { GlassLensThumb(isDragged) })' },
  },
  prompt: {
    requirements: [
      '底层保留原生 <input type="range"> 的完整键盘微调、触摸拖拽与无障碍数值播报；轨道采用克制的石板灰底槽与暖米白/香槟银填充进度条。',
      '按下拖动（pointerdown）时，手柄在 180 ms 内由 24px 实心圆钮扩展为 40×29px 透明玻璃胶囊（rgba(255,255,255,0.2) + backdrop-filter: blur(5px) + 1.5px 镜面内高光），释放后平滑归位。',
      '右侧等宽显示 tabular-nums 数值；在 prefers-reduced-transparency 下保持高对比实心圆钮。',
    ],
    acceptance: [
      '按住拖动瞬间手柄平滑转为透明玻璃胶囊，可透过中心隐约看到轨道填充交界线。',
      '松手后无延迟回落至常规圆钮，支持键盘方向键逐级调节。',
    ],
  },
  preview: {
    hint: '按住并左右拖动滑块手柄，观察实心圆钮按压瞬间膨胀为清透玻璃透镜。',
    styles: `
      .glens-card {
        display: grid; gap: var(--space-3); width: min(100%, 21.5rem); padding: var(--space-5);
        border-radius: var(--radius-lg); border: 1px solid var(--stage-rule);
        background: #18181b; color: #f4f4f5;
      }
      .glens-head { display: flex; justify-content: space-between; align-items: baseline; font-size: 0.875rem; font-weight: 650; }
      .glens-val { font-family: var(--app-mono); color: #e7e5e4; font-variant-numeric: tabular-nums; }
      .glens-track-wrap { position: relative; display: flex; align-items: center; height: 2.75rem; }
      .glens-track {
        position: relative; width: 100%; height: 0.5rem; border-radius: 999px;
        background: rgba(255, 255, 255, 0.14); overflow: hidden;
      }
      .glens-fill {
        height: 100%; width: var(--val, 62%); border-radius: 999px;
        background: linear-gradient(90deg, #a8a29e, #fafaf9);
      }
      .glens-knob {
        position: absolute; left: var(--val, 62%); top: 50%;
        width: 1.5rem; height: 1.5rem; border-radius: 999px;
        transform: translate(-50%, -50%); pointer-events: none;
        background: #fafaf9; border: 1px solid rgba(255, 255, 255, 0.92);
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.42);
        transition: width 180ms cubic-bezier(0.2, 0.85, 0.3, 1.2), height 180ms cubic-bezier(0.2, 0.85, 0.3, 1.2),
          background 180ms ease, box-shadow 180ms ease, backdrop-filter 180ms ease;
      }
      .glens-track-wrap[data-active="true"] .glens-knob {
        width: 2.5rem; height: 1.825rem;
        background: rgba(255, 255, 255, 0.18);
        backdrop-filter: blur(5px) brightness(1.12);
        border: 1.5px solid rgba(255, 255, 255, 0.82);
        box-shadow: inset 0 2px 5px rgba(255, 255, 255, 0.72), 0 8px 20px rgba(0, 0, 0, 0.5);
      }
      .glens-input {
        position: absolute; inset: 0; width: 100%; height: 100%; margin: 0;
        opacity: 0; cursor: pointer;
      }
      @media (prefers-reduced-transparency: reduce) {
        .glens-track-wrap[data-active="true"] .glens-knob { background: #fafaf9; backdrop-filter: none; }
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'glens-card');
      const head = element('div', 'glens-head');
      const valEl = element('span', 'glens-val', '62%');
      head.append(element('span', '', '暖石环境光通量'), valEl);

      const wrap = element('div', 'glens-track-wrap');
      const track = element('div', 'glens-track');
      track.append(element('div', 'glens-fill'));
      const knob = element('div', 'glens-knob');
      knob.setAttribute('aria-hidden', 'true');
      const input = element('input', 'glens-input');
      input.type = 'range';
      input.min = '0';
      input.max = '100';
      input.value = '62';
      input.setAttribute('aria-label', '暖石环境光通量');
      wrap.append(track, knob, input);
      card.append(head, wrap);

      const caption = element('p', 'demo-caption', '按住拖动查看手柄化作中性清透玻璃透镜');
      stack.append(card, caption);
      host.append(stack);

      let frameId = 0;

      function setVal(v: number): void {
        const clamped = Math.max(0, Math.min(100, Math.round(v)));
        input.value = String(clamped);
        wrap.style.setProperty('--val', `${clamped}%`);
        valEl.textContent = `${clamped}%`;
      }

      input.addEventListener('input', () => setVal(input.valueAsNumber));
      input.addEventListener('pointerdown', () => {
        cancelAnimationFrame(frameId);
        wrap.dataset.active = 'true';
      });
      const release = () => { delete wrap.dataset.active; };
      input.addEventListener('pointerup', release);
      input.addEventListener('pointercancel', release);
      input.addEventListener('blur', release);
      setVal(62);

      return {
        replay() {
          cancelAnimationFrame(frameId);
          if (!motionEnabled()) {
            setVal(84);
            return;
          }
          wrap.dataset.active = 'true';
          const start = performance.now();
          function step(now: number): void {
            const p = Math.min((now - start) / 760, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(22 + 64 * eased);
            if (p < 1) frameId = requestAnimationFrame(step);
            else release();
          }
          frameId = requestAnimationFrame(step);
        },
        destroy() { cancelAnimationFrame(frameId); },
      };
    },
  },
} satisfies DemoDefinition;
