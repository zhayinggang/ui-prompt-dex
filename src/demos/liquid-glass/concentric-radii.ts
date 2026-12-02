import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'concentric-radii',
  categoryId: 'liquid-glass',
  name: '同心圆角几何规范',
  nameEn: 'Concentric Corner Radii',
  order: 26,
  summary: '遵循 `R_inner = max(0, R_outer - Padding)` 几何同心法则，让嵌套在玻璃外框内的按钮与卡片拥有等宽匀称的呼吸间距。',
  explanation: '如果外框圆角是 24px、内边距是 10px，里层按钮也硬写 24px 圆角，四个角看起来就会鼓包挤在一起；改成 24 - 10 = 14px 后，内外两条弧线就像同心圆一样严丝合缝。',
  tags: ['同心圆角', 'Concentric Radii', 'ContainerRelativeShape', '嵌套圆角公式', 'R_outer - padding', '几何对齐', 'Liquid Glass'],
  references: {
    web: { keyword: '--r-inner: max(0px, calc(var(--r-outer) - var(--pad)))' },
    flutter: { keyword: 'BorderRadius.circular(math.max(0, outerRadius - padding))' },
    swiftui: { keyword: 'ContainerRelativeShape() · .containerShape(RoundedRectangle(...))' },
    compose: { keyword: 'RoundedCornerShape((outerRadius - padding).coerceAtLeast(0.dp))' },
  },
  prompt: {
    requirements: [
      '用 CSS 变量或布局令牌绑定内外圆角关系：`--radius-inner: max(0px, calc(var(--radius-outer) - var(--padding)))`，使四个转角处的法向间距处处等于内边距。',
      '当内边距大于等于外圆角时，通过 max(0px, ...) 钳制避免负值失效；多层玻璃嵌套时逐层递减圆角。',
      '避免在嵌套容器上机械复用同一个全局圆角令牌（如内外全用 20px），消除转角处视觉变厚失衡感。',
    ],
    acceptance: [
      '任意拖动外圆角与内边距滑杆时，同心模式下四个转角缝隙始终均匀等宽。',
      '切换至「错误等圆角反例」可直观看到四角内侧弧线挤压变形的差异。',
    ],
  },
  preview: {
    hint: '拖动外框圆角与内边距滑杆，或点击对比「错误：内外相同圆角」造成的转角挤压。',
    styles: `
      .ccr-card {
        display: grid; gap: var(--space-3); width: min(100%, 23rem); padding: var(--space-4);
        border-radius: var(--radius-lg); border: 1px solid var(--stage-rule);
        background: #18181b; color: #f4f4f5;
      }
      .ccr-outer {
        --ro: 26px; --pad: 12px; --ri: 14px;
        padding: var(--pad); border-radius: var(--ro);
        background: rgba(255, 255, 255, 0.08); backdrop-filter: blur(16px);
        border: 1.5px solid rgba(255, 255, 255, 0.34);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
        transition: border-radius 160ms ease, padding 160ms ease;
      }
      .ccr-inner {
        display: flex; align-items: center; justify-content: space-between;
        min-height: 4.5rem; padding: 12px 16px; border-radius: var(--ri);
        background: #f5f5f4; color: #1c1917; font-size: 0.8125rem; font-weight: 650;
        transition: border-radius 160ms ease;
      }
      .ccr-formula { font: 600 0.75rem/1.3 var(--app-mono); color: #d4d4d8; text-align: center; }
      .ccr-sliders { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; font-size: 0.75rem; color: #a1a1aa; }
      .ccr-sliders label { display: grid; gap: 3px; }
      .ccr-sliders input { width: 100%; accent-color: #f8fafc; margin: 0; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'ccr-card');
      const outer = element('div', 'ccr-outer');
      const inner = element('div', 'ccr-inner');
      const badge = element('span', '', '同心对齐');
      inner.append(element('span', '', '内嵌玻璃操作卡'), badge);
      outer.append(inner);

      const formula = element('p', 'ccr-formula');
      const sliders = element('div', 'ccr-sliders');

      const roLabel = element('label');
      const roText = element('span');
      const roInput = element('input');
      roInput.type = 'range';
      roInput.min = '12';
      roInput.max = '40';
      roInput.value = '28';
      roLabel.append(roText, roInput);

      const padLabel = element('label');
      const padText = element('span');
      const padInput = element('input');
      padInput.type = 'range';
      padInput.min = '6';
      padInput.max = '24';
      padInput.value = '12';
      padLabel.append(padText, padInput);

      sliders.append(roLabel, padLabel);
      const wrongToggle = button('对比反例：强制内外相同圆角', 'demo-control');
      card.append(outer, formula, sliders, wrongToggle);
      stack.append(card);
      host.append(stack);

      let wrongMode = false;

      function update(): void {
        const ro = roInput.valueAsNumber;
        const pad = padInput.valueAsNumber;
        const ri = wrongMode ? ro : Math.max(0, ro - pad);
        outer.style.setProperty('--ro', `${ro}px`);
        outer.style.setProperty('--pad', `${pad}px`);
        outer.style.setProperty('--ri', `${ri}px`);
        roText.textContent = `外圆角 R_out: ${ro}px`;
        padText.textContent = `内边距 Pad: ${pad}px`;
        badge.textContent = wrongMode ? `反例 R_in=${ri}px (转角失衡)` : `同心 R_in=${ri}px`;
        formula.textContent = wrongMode
          ? `反例：R_in (${ro}px) = R_out (${ro}px) → 四角间隙变窄挤瘪`
          : `公式：R_in = max(0, ${ro} - ${pad}) = ${ri}px`;
        wrongToggle.textContent = wrongMode ? '恢复正例：同心圆角公式' : '对比反例：强制内外相同圆角';
      }

      roInput.addEventListener('input', update);
      padInput.addEventListener('input', update);
      wrongToggle.addEventListener('click', () => { wrongMode = !wrongMode; update(); });
      update();

      return {
        replay() {
          wrongMode = !wrongMode;
          update();
        },
      };
    },
  },
} satisfies DemoDefinition;
