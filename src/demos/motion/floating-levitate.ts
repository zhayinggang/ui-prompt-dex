import type { DemoDefinition } from '../../core/types';
import { button, element, setButtonLabel } from '../../ui/dom';
import { icon } from '../../ui/icons';

export default {
  id: 'floating-levitate',
  categoryId: 'motion',
  name: '轻盈悬浮呼吸动效',
  nameEn: 'Gentle Levitation Float',
  order: 150,
  summary: '主视觉徽章或空状态插画在垂直方向轻柔起伏，底部的椭圆地面阴影同步缩放明暗，呈现失重悬浮感。',
  explanation: '像漂浮在半空中的轻盈气球，主体慢慢升起时地上的影子跟着变小变淡，落下时影子又变实，安静而有生命力。',
  tags: ['悬浮动画', 'Floating', 'Levitate', '呼吸阴影', '空状态', 'Hero Visual', 'Ambient Motion'],
  prompt: {
    requirements: [
      '主体仅在垂直方向执行小幅度（6–10 px）正弦式缓入缓出循环（周期 3–4 s），避免幅度过大分散阅读注意力。',
      '在主体下方放置独立椭圆阴影层，与主体使用完全一致的周期但相位相反：主体升至最高点时阴影缩小至 scale(0.84) 且变淡，落至最低点时阴影放大变实。',
      '提供手动暂停能力或用于装饰性主视觉区域；在 prefers-reduced-motion 下完全静止并保持居中与静态柔和阴影。',
    ],
    acceptance: [
      '主体起伏与底部阴影缩放节拍严格同步，无生硬折返感。',
      '开启减少动态效果后立即静止，不影响页面其余文本的可读性。',
    ],
  },
  preview: {
    hint: '观察悬浮徽章与底部阴影的反向呼吸联动，点击按钮可随时暂停对比。',
    styles: `
      .float-stage { display: grid; justify-items: center; gap: 1.5rem; padding-block: var(--space-3); }
      .float-orb {
        display: grid; place-items: center; width: 5.25rem; height: 5.25rem; border-radius: 1.5rem;
        border: 1px solid rgba(255, 255, 255, 0.35);
        background: linear-gradient(135deg, #6366f1, #38bdf8); color: #ffffff;
        box-shadow: inset 0 2px 6px rgba(255, 255, 255, 0.45), 0 12px 24px rgba(79, 70, 229, 0.38);
        animation: float-bob 3.2s ease-in-out infinite;
      }
      .float-orb .ui-icon { width: 2.25rem; height: 2.25rem; }
      .float-shadow {
        width: 4.5rem; height: 0.75rem; border-radius: 50%;
        background: rgba(2, 6, 23, 0.65); filter: blur(5px);
        animation: float-shade 3.2s ease-in-out infinite;
      }
      .float-stage[data-paused="true"] .float-orb,
      .float-stage[data-paused="true"] .float-shadow { animation-play-state: paused; }
      @keyframes float-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
      @keyframes float-shade { 0%, 100% { transform: scale(1); opacity: 0.75; } 50% { transform: scale(0.78); opacity: 0.38; } }
      @media (prefers-reduced-motion: reduce) {
        .float-orb, .float-shadow { animation: none; }
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'float-stage');
      stage.setAttribute('aria-hidden', 'true');
      const orb = element('div', 'float-orb');
      orb.append(icon('layers'));
      stage.append(orb, element('div', 'float-shadow'));

      const toggle = button('暂停悬浮', 'demo-control demo-control-light', 'pause');
      const status = element('p', 'demo-caption', '主体与地面投影以 3.2 秒周期反向呼吸');
      stack.append(stage, toggle, status);
      host.append(stack);

      let paused = false;
      function setPaused(next: boolean): void {
        paused = next;
        stage.dataset.paused = String(paused);
        setButtonLabel(toggle, paused ? '恢复悬浮' : '暂停悬浮', paused ? 'play' : 'pause');
      }

      toggle.addEventListener('click', () => setPaused(!paused));
      return { replay() { setPaused(false); } };
    },
  },
} satisfies DemoDefinition;
