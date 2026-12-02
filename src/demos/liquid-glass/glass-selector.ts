import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'glass-selector',
  categoryId: 'liquid-glass',
  name: '极简中性玻璃分段器',
  nameEn: 'Neutral Glass Segmented Picker',
  order: 20,
  summary: '在暖石或深炭中性玻璃槽内，让带 1px 顶部内高光的清透玻璃胶囊滑块在互斥选项间顺滑移位。',
  explanation: '像一块嵌入烟熏底座里的清透水晶滑片，点哪一档就轻巧滑过去托起那一档的文字，不靠花哨彩虹色也足够精致醒目。',
  tags: ['中性玻璃分段器', '玻璃切换器', 'Glass Segmented Picker', 'Liquid Glass', '胶囊滑块', '克制风分段', 'iOS 26'],
  references: {
    web: { keyword: 'transform: translateX(calc(var(--idx) * 100%)) · concentric capsule indicator' },
    flutter: { keyword: 'CupertinoSlidingSegmentedControl + BackdropFilter' },
    swiftui: { keyword: 'Picker("", selection:).pickerStyle(.segmented) (.glassEffect)' },
    compose: { keyword: 'SingleChoiceSegmentedButtonRow / custom animated thumb offset' },
  },
  prompt: {
    requirements: [
      '外槽使用内边距 4px 的全圆角中性烟熏玻璃（rgba(24, 24, 27, 0.68) + 1px rgba(255,255,255,0.14) 外描边），内部滑动胶囊使用更高一档提亮半透白（rgba(255, 255, 255, 0.16) + inset 0 1px 0 rgba(255,255,255,0.42)）。',
      '切换时仅对独立指示胶囊执行 transform: translateX()（280–320 ms cubic-bezier(0.2, 0.85, 0.25, 1)），不触发文字重排。',
      '完整支持键盘焦点与 aria-pressed 状态，在 prefers-reduced-transparency 下退化为白底黑字高对比分段器。',
    ],
    acceptance: [
      '连续点击不同分段时，中性玻璃指示胶囊精准对齐目标项且无彩色溢光。',
      '激活项与未激活项通过字重和明度自然拉开层级，阅读清晰。',
    ],
  },
  preview: {
    hint: '点击切换「日间 / 黄昏 / 静夜」三档，观察中性玻璃胶囊滑块的克制光影过渡。',
    styles: `
      .glass-selector {
        --glass-index: 0; position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
        isolation: isolate; width: min(100%, 19.5rem); min-height: 3.25rem; padding: 4px;
        border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(24, 24, 27, 0.74); backdrop-filter: blur(16px);
        box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.35), 0 10px 24px rgba(0, 0, 0, 0.3);
      }
      .glass-indicator {
        position: absolute; inset-block: 4px; inset-inline-start: 4px;
        width: calc((100% - 8px) / 3); z-index: -1; border: 1px solid rgba(255, 255, 255, 0.36);
        border-radius: 999px; background: rgba(255, 255, 255, 0.16); backdrop-filter: blur(12px);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.48), 0 3px 10px rgba(0, 0, 0, 0.28);
        transform: translateX(calc(var(--glass-index) * 100%));
        transition: transform 300ms cubic-bezier(0.2, 0.85, 0.25, 1);
      }
      .glass-choice {
        min-height: 2.5rem; padding: var(--space-1); border-radius: 999px; border: 0;
        background: transparent; color: #a1a1aa; font-size: 0.8125rem; font-weight: 600; white-space: nowrap;
        transition: color 180ms ease;
      }
      .glass-choice[aria-pressed="true"] { color: #fafaf9; font-weight: 700; }
      @media (prefers-reduced-transparency: reduce) {
        .glass-selector { background: #18181b; backdrop-filter: none; }
        .glass-indicator { background: #f4f4f5; backdrop-filter: none; }
        .glass-choice[aria-pressed="true"] { color: #18181b; }
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const group = element('div', 'glass-selector');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', '场景光线档位');
      const set = ['日间原色', '黄昏暖石', '静夜深炭'];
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
        status.textContent = `中性玻璃滑块当前停靠：「${set[index] ?? ''}」`;
      }
      controls.forEach((control, position) => control.addEventListener('click', () => choose(position)));
      choose(0);
      return { replay: () => choose((index + 1) % controls.length) };
    },
  },
} satisfies DemoDefinition;
