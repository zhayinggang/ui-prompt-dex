import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled, play } from '../../ui/preview';

export default {
  id: 'glass-materialization',
  categoryId: 'liquid-glass',
  name: '液态玻璃凝结显现',
  nameEn: 'Liquid Glass Materialization',
  order: 55,
  summary: '玻璃浮层入场时并非简单整体淡入，而是由清透空气开始渐次拉起背景模糊半径、凝结表面着色与顶部 1px 高光描边。',
  explanation: '像冷空气遇到温润窗面时水雾慢慢凝结成一块清透毛玻璃卡片：先看到背后风景轻轻柔化，紧接着玻璃边缘亮起细细的轮廓线并浮现文字。',
  tags: ['玻璃凝结', 'Materialization', 'Dematerialize', '渐进模糊入场', 'backdrop-filter动画', 'iOS 26 Transition', '消散退场'],
  references: {
    web: { keyword: 'Web Animations backdropFilter blur(0→20px) + border-color + scale(0.95→1)' },
    flutter: { keyword: 'TweenAnimationBuilder<double>(sigma: 0..20) + ImageFilter.blur' },
    swiftui: { keyword: '.glassEffectTransition(.materialize) (iOS 26)' },
    compose: { keyword: 'Animatable(blurRadius) + graphicsLayer(alpha, scaleX, scaleY)' },
  },
  prompt: {
    requirements: [
      '将玻璃入场拆解为两段协同时间线（总长 380–460 ms，cubic-bezier(0.22, 1, 0.36, 1)）：前 70% 快速建立 backdrop-filter: blur(0px → 20px) 与容器轻微扩张（scale 0.94 → 1.0），后 60% 渐显 1px 镜面描边与内部前景文字。',
      '退场（Dematerialize）反向执行：前景文字先在 140 ms 内淡出，随后模糊半径归零使玻璃重新消融进背景空气中。',
      '在 prefers-reduced-motion 或 prefers-reduced-transparency 环境下跳过逐帧模糊插值，直接以 160 ms 不透明度切换显隐。',
    ],
    acceptance: [
      '凝结入场时没有生硬的黑框闪现，背景由清晰自然柔化为磨砂态。',
      '消散退场时玻璃顺滑融回底图，快速重复点击按钮可平滑反转或重启动画。',
    ],
  },
  preview: {
    hint: '点击「消散 / 凝结玻璃浮层」，观察模糊度、高光边与前景分阶段凝结成形。',
    styles: `
      .gmat-stage {
        position: relative; display: grid; place-items: center; width: min(100%, 22.5rem); height: 12.25rem;
        border-radius: var(--radius-lg); overflow: hidden; border: 1px solid var(--stage-rule); isolation: isolate;
      }
      .gmat-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -1; }
      .gmat-card {
        display: grid; gap: 6px; width: min(84%, 17rem); padding: 16px 18px; border-radius: 16px;
        background: rgba(24, 24, 27, 0.54); backdrop-filter: blur(20px) saturate(1.2);
        border: 1px solid rgba(255, 255, 255, 0.32);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.36), 0 14px 30px rgba(0, 0, 0, 0.35);
        color: #f8fafc;
      }
      .gmat-card[data-visible="false"] { opacity: 0; pointer-events: none; }
      .gmat-card small { font: 600 0.6875rem/1.2 var(--app-mono); color: rgba(248, 250, 252, 0.72); }
      .gmat-card strong { font-size: 0.9375rem; }
      .gmat-card p { font-size: 0.75rem; color: rgba(248, 250, 252, 0.85); line-height: 1.45; }
      @media (prefers-reduced-transparency: reduce) {
        .gmat-card { background: #1c1917; backdrop-filter: none; }
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'gmat-stage');
      const bg = element('img', 'gmat-bg');
      bg.src = canyon;
      bg.alt = '';

      const card = element('div', 'gmat-card');
      const inner = element('div');
      inner.style.display = 'grid';
      inner.style.gap = '4px';
      inner.append(
        element('small', '', 'MATERIALIZE TRANSITION'),
        element('strong', '', '凝结态通知玻璃卡'),
        element('p', '', '先聚拢光线模糊度，再点亮 1px 边缘折光与文字。'),
      );
      card.append(inner);
      stage.append(bg, card);

      const btn = button('消散玻璃浮层 (Dematerialize)', 'demo-control demo-control-light', 'replay');
      stack.append(stage, btn);
      host.append(stack);

      let visible = true;
      let cardAnim: Animation | undefined;
      let textAnim: Animation | undefined;

      function setVisible(next: boolean): void {
        cardAnim?.cancel();
        textAnim?.cancel();
        visible = next;
        btn.textContent = visible ? '消散玻璃浮层 (Dematerialize)' : '凝结玻璃浮层 (Materialize)';

        if (!motionEnabled() || window.matchMedia('(prefers-reduced-transparency: reduce)').matches) {
          card.dataset.visible = String(visible);
          return;
        }

        if (visible) {
          card.dataset.visible = 'true';
          cardAnim = play(card, [
            { opacity: 0, transform: 'scale(0.93)', backdropFilter: 'blur(0px) saturate(1)', borderColor: 'rgba(255,255,255,0)' },
            { opacity: 1, transform: 'scale(1)', backdropFilter: 'blur(20px) saturate(1.2)', borderColor: 'rgba(255,255,255,0.32)' },
          ], { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
          textAnim = play(inner, [
            { opacity: 0, transform: 'translateY(4px)' },
            { opacity: 0, transform: 'translateY(4px)', offset: 0.32 },
            { opacity: 1, transform: 'translateY(0)' },
          ], { duration: 420, easing: 'ease-out' });
        } else {
          textAnim = play(inner, [{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: 'ease-in' });
          cardAnim = play(card, [
            { opacity: 1, transform: 'scale(1)', backdropFilter: 'blur(20px) saturate(1.2)' },
            { opacity: 0, transform: 'scale(0.95)', backdropFilter: 'blur(0px) saturate(1)' },
          ], { duration: 340, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
          if (cardAnim) {
            cardAnim.onfinish = () => {
              if (!visible) card.dataset.visible = 'false';
            };
          } else {
            card.dataset.visible = 'false';
          }
        }
      }

      btn.addEventListener('click', () => setVisible(!visible));

      return {
        replay() { setVisible(!visible); },
        destroy() {
          cardAnim?.cancel();
          textAnim?.cancel();
        },
      };
    },
  },
} satisfies DemoDefinition;
