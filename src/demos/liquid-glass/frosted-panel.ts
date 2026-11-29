import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { icon } from '../../ui/icons';
import { play } from '../../ui/preview';

export default {
  id: 'frosted-panel',
  categoryId: 'liquid-glass',
  name: '磨砂玻璃面板',
  nameEn: 'Frosted Glass Panel',
  order: 10,
  summary: '通过实时背景模糊、饱和度增益与半透明高光描边，在复杂底图上构筑清晰通透的悬浮层。',
  explanation: '像隔着一块细腻的毛玻璃看窗外，色彩氛围还在流动，但杂乱轮廓被柔化，玻璃表面的文字依然锐利可读。',
  tags: ['背景模糊', 'backdrop-filter', '玻璃', '材质', 'glassmorphism', '毛玻璃', 'Acrylic'],
  prompt: {
    requirements: [
      '使用 backdrop-filter: blur(12px–20px) saturate(140%–180%) 仅模糊面板背后的动态图层，保持前景图标与文字锐利清晰。',
      '叠加低透明度表面着色层与 1px 内外高光描边（border + inset top highlight），确保在明暗混杂背景下文字对比度达到 WCAG AA 标准。',
      '通过 @supports 与 @media (prefers-reduced-transparency: reduce) 为不支持模糊或开启减少透明度的用户自动降级为高对比不透明表面。',
    ],
    acceptance: [
      '移动或改变底层色块时，玻璃区域中的模糊光影随底层内容实时变化。',
      '在不支持 backdrop-filter 或开启减少透明度时，面板文字与交互按钮仍清晰可读。',
    ],
  },
  preview: {
    hint: '拖动滑块调整模糊半径，观察玻璃下方色块与线条的通透变化。',
    styles: `
      .frost-sample { max-width: 23rem; }
      .frost-frame {
        position: relative; display: grid; place-items: center; width: 100%; height: 11.5rem;
        isolation: isolate; overflow: clip; border-radius: var(--radius-md);
        border: 1px solid var(--stage-rule); background: var(--stage-deep);
        box-shadow: 0 14px 28px rgba(2, 6, 23, 0.35);
      }
      .frost-orb, .frost-disc, .frost-line { position: absolute; z-index: -1; }
      .frost-orb { left: 10%; top: 8%; width: 8rem; height: 8rem; border-radius: 50%; background: linear-gradient(135deg, #6366f1, #ec4899); }
      .frost-disc { right: 11%; top: 30%; width: 6.5rem; height: 6.5rem; border-radius: 50%; background: linear-gradient(135deg, #10b981, #38bdf8); }
      .frost-line { left: 18%; right: 12%; top: 68%; height: 2px; background: rgba(248, 250, 252, 0.7); transform: rotate(-16deg); }
      .frost-pane {
        display: flex; align-items: center; gap: var(--space-3); padding: var(--space-4) var(--space-5);
        width: min(82%, 15.5rem); min-height: 5.25rem; border-radius: var(--radius-lg);
        border: 1px solid rgba(255, 255, 255, 0.32);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.4), 0 12px 24px rgba(2, 6, 23, 0.35);
        background: rgba(15, 23, 42, 0.56); color: var(--light);
      }
      @supports (backdrop-filter: blur(1px)) {
        .frost-pane { background: rgba(15, 23, 42, 0.44); backdrop-filter: blur(var(--blur)) saturate(1.55); }
      }
      @media (prefers-reduced-transparency: reduce) { .frost-pane { background: var(--stage-deep); backdrop-filter: none; } }
      .frost-label { display: grid; gap: var(--space-1); width: 100%; }
      .frost-label input { margin: 0; min-height: 2rem; accent-color: #818cf8; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack frost-sample');
      const art = element('div', 'frost-frame');
      const pane = element('div', 'frost-pane');
      const paneTitle = element('strong', '', '专注模式 · 磨砂浮层');
      pane.append(icon('droplet'), paneTitle);
      art.append(element('div', 'frost-orb'), element('div', 'frost-disc'), element('div', 'frost-line'), pane);
      const label = element('label', 'frost-label');
      const value = element('span', 'demo-caption');
      const input = element('input');
      input.type = 'range';
      input.min = '0';
      input.max = '24';
      input.value = '14';
      input.setAttribute('aria-label', '模糊强度');
      label.append(value, input);
      stack.append(art, label);
      host.append(stack);
      let animation: Animation | undefined;

      function draw(): void {
        animation?.cancel();
        pane.style.setProperty('--blur', `${input.value}px`);
        value.textContent = `模糊半径 ${input.value} px`;
      }
      input.addEventListener('input', draw);
      draw();
      return {
        replay() {
          input.value = '18';
          draw();
          if (!window.matchMedia('(prefers-reduced-transparency: reduce)').matches) {
            animation = play(pane, [{ backdropFilter: 'blur(0) saturate(1.55)' }, { backdropFilter: 'blur(18px) saturate(1.55)' }],
              { duration: 500, easing: 'ease-out' });
          }
        },
        destroy() { animation?.cancel(); },
      };
    },
  },
} satisfies DemoDefinition;
