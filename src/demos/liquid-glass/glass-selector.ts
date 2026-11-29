import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'glass-selector',
  categoryId: 'liquid-glass',
  name: '液态玻璃切换器',
  nameEn: 'Liquid Glass Selector',
  order: 20,
  summary: '让带边缘高光与折射模糊的玻璃指示胶囊在多个选项间顺滑滑移。',
  explanation: '像把一片晶莹的透镜滑过不同的色卡，滑到哪一项，哪一项就在透亮高光下清晰凸显。',
  tags: ['液态玻璃', '高光', '选择器', '玻璃指示片', 'Liquid Glass', 'iOS 26', '胶囊滑块'],
  prompt: {
    requirements: [
      '使用独立的玻璃指示层（capsule indicator）承载选中态，点击切换时通过 transform: translateX() 以 280–320 ms 弹性缓出曲线对齐目标选项边界。',
      '指示层叠加 backdrop-filter 模糊、饱和度提升、顶部内高光（inset highlight）与柔和投影，保证选项文字在不同背景色上均保持高对比度。',
      '提供清晰的选中语义（aria-pressed 或 radiogroup），并在 prefers-reduced-transparency 与 prefers-reduced-motion 环境下优雅降级为实色指示块。',
    ],
    acceptance: [
      '连续快速点击多个选项时，玻璃指示片平滑追踪并准确停在最终选中项上。',
      '使用键盘或关闭透明特效时，仍可清晰识别当前激活选项。',
    ],
  },
  preview: {
    hint: '切换不同色域标签，观察液态玻璃胶囊滑过渐变底色时的光影变化。',
    styles: `
      .glass-selector {
        --glass-index: 0; position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
        isolation: isolate; width: min(100%, 19rem); min-height: 3.75rem; padding: 0.3125rem;
        border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.35);
        background: linear-gradient(125deg, #f59e0b, #6366f1 52%, #10b981);
        box-shadow: 0 12px 28px rgba(2, 6, 23, 0.38);
      }
      .glass-indicator {
        position: absolute; inset-block: 0.3125rem; inset-inline-start: 0.3125rem;
        width: calc((100% - 0.625rem) / 3); z-index: -1; border: 1px solid rgba(255, 255, 255, 0.72);
        border-radius: 999px; background: rgba(255, 255, 255, 0.32); backdrop-filter: blur(14px) saturate(1.6);
        box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.65), 0 4px 12px rgba(15, 23, 42, 0.18);
        transform: translateX(calc(var(--glass-index) * 100%)); transition: transform 300ms cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .glass-choice {
        min-height: 2.75rem; padding: var(--space-1); border-radius: 999px; border: 1px solid transparent;
        background: transparent; color: #ffffff; font-size: 0.875rem; font-weight: 600; white-space: nowrap;
        text-shadow: 0 1px 2px rgba(15, 23, 42, 0.28);
      }
      .glass-choice[aria-pressed="true"] { font-weight: 750; }
      .glass-choice:focus-visible { outline: 2px solid #ffffff; outline-offset: -3px; }
      @media (prefers-reduced-transparency: reduce) {
        .glass-indicator { background: #ffffff; backdrop-filter: none; }
        .glass-choice[aria-pressed="true"] { color: var(--ink); text-shadow: none; }
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const group = element('div', 'glass-selector');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', '玻璃外观取样');
      const set = ['日出', '极光', '森雾'];
      const controls = set.map((label) => button(label, 'glass-choice'));
      const indicator = element('span', 'glass-indicator');
      indicator.setAttribute('aria-hidden', 'true');
      const status = element('p', 'demo-caption');
      group.append(indicator, ...controls);
      stack.append(group, status);
      host.append(stack);
      let index = 0;

      function choose(next: number): void {
        index = next;
        group.style.setProperty('--glass-index', String(index));
        controls.forEach((control, position) => control.setAttribute('aria-pressed', String(index === position)));
        status.textContent = `玻璃胶囊当前位于「${set[index] ?? ''}」`;
      }
      controls.forEach((control, position) => control.addEventListener('click', () => choose(position)));
      choose(0);
      return { replay: () => choose((index + 1) % controls.length) };
    },
  },
} satisfies DemoDefinition;
