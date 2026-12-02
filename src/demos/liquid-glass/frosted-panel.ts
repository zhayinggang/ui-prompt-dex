import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { icon } from '../../ui/icons';
import { play } from '../../ui/preview';

export default {
  id: 'frosted-panel',
  categoryId: 'liquid-glass',
  name: '克制磨砂玻璃浮层',
  nameEn: 'Frosted Glass Panel',
  order: 10,
  summary: '通过实时背景模糊、适度色温保留与 1px 单侧微白高光边，在自然底图上构筑安静清晰的中性悬浮层。',
  explanation: '像隔着一块细腻的建筑磨砂玻璃看窗外砂岩，自然冷暖光影还在流动，但杂乱纹理被柔化，玻璃表面的文字依然锐利耐看。',
  tags: ['磨砂面板', 'backdrop-filter', '毛玻璃', 'Frosted Glass', 'Acrylic', '中性玻璃', '可读浮层'],
  references: {
    web: { keyword: 'backdrop-filter: blur(16px) saturate(1.2) · @supports & prefers-reduced-transparency' },
    flutter: { keyword: 'ClipRRect + BackdropFilter(ImageFilter.blur(sigmaX: 16, sigmaY: 16))' },
    swiftui: { keyword: '.background(.regularMaterial, in: RoundedRectangle(cornerRadius: 16))' },
    compose: { keyword: 'Haze / RenderEffect.createBlurEffect + Surface(color = Black.copy(alpha = 0.5f))' },
  },
  prompt: {
    requirements: [
      '使用 backdrop-filter: blur(12px–22px) saturate(115%–130%) 仅柔化面板背后的自然底图，前景文字与图标保持 100% 锐利。',
      '表面着色采用克制深炭灰 rgba(24, 24, 27, 0.52) 配合 1px rgba(255, 255, 255, 0.28) 边框与顶部内高光，杜绝刺眼霓虹色块背景。',
      '通过 @supports 与 @media (prefers-reduced-transparency: reduce) 自动降级为 #1c1917 不透明高对比卡片。',
    ],
    acceptance: [
      '拖动模糊半径滑块从 0px 到 24px 时，底层砂岩细节连续柔化，无边缘溢色。',
      '开启减少透明度系统偏好时，面板自动回退为实心深灰表面且文字清晰可读。',
    ],
  },
  preview: {
    hint: '拖动滑块调整模糊半径（0–24px），观察自然砂岩底图透过中性磨砂层的通透变化。',
    styles: `
      .frost-sample { max-width: 23rem; }
      .frost-frame {
        position: relative; display: grid; place-items: center; width: 100%; height: 11.5rem;
        isolation: isolate; overflow: clip; border-radius: var(--radius-lg);
        border: 1px solid var(--stage-rule); background: var(--stage-deep);
      }
      .frost-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -1; }
      .frost-pane {
        display: flex; align-items: center; gap: var(--space-3); padding: var(--space-4) var(--space-5);
        width: min(84%, 16.5rem); min-height: 5.25rem; border-radius: var(--radius-lg);
        border: 1px solid rgba(255, 255, 255, 0.3);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.36), 0 12px 26px rgba(0, 0, 0, 0.36);
        background: rgba(24, 24, 27, 0.56); color: var(--light);
      }
      @supports (backdrop-filter: blur(1px)) {
        .frost-pane { background: rgba(24, 24, 27, 0.48); backdrop-filter: blur(var(--blur)) saturate(1.2); }
      }
      @media (prefers-reduced-transparency: reduce) { .frost-pane { background: #18181b; backdrop-filter: none; } }
      .frost-label { display: grid; gap: var(--space-1); width: 100%; }
      .frost-label input { margin: 0; min-height: 2rem; accent-color: #f8fafc; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack frost-sample');
      const art = element('div', 'frost-frame');
      const bg = element('img', 'frost-bg');
      bg.src = canyon;
      bg.alt = '';
      const pane = element('div', 'frost-pane');
      pane.append(icon('droplet'), element('strong', '', '专注模式 · 中性磨砂层'));
      art.append(bg, pane);

      const label = element('label', 'frost-label');
      const value = element('span', 'demo-caption');
      const input = element('input');
      input.type = 'range';
      input.min = '0';
      input.max = '24';
      input.value = '16';
      input.setAttribute('aria-label', '磨砂模糊强度');
      label.append(value, input);
      stack.append(art, label);
      host.append(stack);
      let animation: Animation | undefined;

      function draw(): void {
        animation?.cancel();
        pane.style.setProperty('--blur', `${input.value}px`);
        value.textContent = `磨砂模糊半径：${input.value} px`;
      }
      input.addEventListener('input', draw);
      draw();
      return {
        replay() {
          input.value = '18';
          draw();
          if (!window.matchMedia('(prefers-reduced-transparency: reduce)').matches) {
            animation = play(
              pane,
              [{ backdropFilter: 'blur(0px) saturate(1.2)' }, { backdropFilter: 'blur(18px) saturate(1.2)' }],
              { duration: 500, easing: 'ease-out' },
            );
          }
        },
        destroy() { animation?.cancel(); },
      };
    },
  },
} satisfies DemoDefinition;
