import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { play } from '../../ui/preview';

export default {
  id: 'spring-bounce',
  categoryId: 'motion',
  name: '弹簧回弹',
  nameEn: 'Spring Bounce',
  order: 10,
  summary: '基于物理弹簧阻尼，在抵达目标位置时略微过冲，再自然衰减至稳定静止。',
  explanation: '像把一根弹性恰到好处的弹簧按下后松手，第一下回弹最有活力，随后幅度迅速收敛，稳稳停在终点。',
  tags: ['spring', 'overshoot', '阻尼', '回弹', '物理动效', 'Material Expressive', '弹性'],
  prompt: {
    requirements: [
      '使用基于刚度（stiffness）与阻尼（damping）的弹簧物理模型，或等效的过冲关键帧曲线，允许一次可控过冲后快速收敛。',
      '根据元素尺寸与重要度匹配弹性强度：小图标与按钮宜轻快克制，大卡片避免过度晃动；重复触发时从当前速度/位置无缝接管，不累积偏移。',
      '开启 prefers-reduced-motion 时直接抵达目标状态，同时保留清晰的视觉或文字状态反馈。',
    ],
    acceptance: [
      '动效结束后元素精确落回目标坐标，无持续微颤或位置漂移。',
      '快速连点可随时打断当前动画并平滑重播，不会产生错位。',
    ],
  },
  preview: {
    hint: '点击「轻弹」或「重弹」，对比不同力度下的过冲幅度与衰减速度。',
    styles: `
      .spring-board { position: relative; width: min(100%, 19rem); height: 11.5rem; border-bottom: 1px solid var(--stage-rule); }
      .spring-board::before { content: ""; position: absolute; inset-inline: 0; inset-block-end: 2.5rem; border-top: 1px dashed rgba(148, 163, 184, 0.35); }
      .spring-ball {
        position: absolute; inset-inline: 0; inset-block-end: 2.5rem; margin-inline: auto;
        width: 3.5rem; height: 3.5rem; border-radius: 50%;
        background: linear-gradient(135deg, #818cf8, #4f46e5);
        box-shadow: 0 10px 24px rgba(79, 70, 229, 0.45), inset 0 2px 4px rgba(255, 255, 255, 0.4);
        transform: translateY(50%);
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const board = element('div', 'spring-board');
      const ball = element('div', 'spring-ball');
      board.setAttribute('aria-hidden', 'true');
      board.append(ball);
      const actions = element('div', 'demo-actions');
      const light = button('轻弹', 'demo-control');
      const firm = button('重弹', 'demo-control demo-control-light');
      const status = element('p', 'demo-caption', '小球处于基准平衡位置');
      status.setAttribute('aria-live', 'polite');
      actions.append(light, firm);
      stack.append(board, actions, status);
      host.append(stack);
      let last = 62;
      let animation: Animation | undefined;

      function bounce(height: number): void {
        animation?.cancel();
        last = height;
        status.textContent = height === 62 ? '轻弹：小幅过冲后快速收敛' : '重弹：高幅跃起后衰减回位';
        animation = play(ball, [
          { transform: 'translateY(50%)', offset: 0 },
          { transform: `translateY(calc(50% - ${height}px))`, offset: 0.36 },
          { transform: 'translateY(calc(50% + 12px))', offset: 0.65 },
          { transform: 'translateY(calc(50% - 6px))', offset: 0.83 },
          { transform: 'translateY(50%)', offset: 1 },
        ], { duration: 650, easing: 'ease-in-out' });
      }

      light.addEventListener('click', () => bounce(62));
      firm.addEventListener('click', () => bounce(98));
      return { replay: () => bounce(last), destroy: () => animation?.cancel() };
    },
  },
} satisfies DemoDefinition;
