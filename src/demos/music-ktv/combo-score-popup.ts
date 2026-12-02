import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { play } from '../../ui/preview';

export default {
  id: 'combo-score-popup',
  categoryId: 'music-ktv',
  name: 'K歌连击评分与等级弹出',
  nameEn: 'Combo Hit & SSS Rank Popup',
  order: 40,
  summary: '单句演唱结算瞬间弹出带过冲回弹的 Perfect/Great 评级与连击倍数，曲终揭晓 SSS 综合勋章与总分滚动结算。',
  explanation: '像音游与 K 歌房里每唱准一句就“嘭”地跳出「Perfect ×12」字样，越连唱越有成就感，唱完最后一句还会盖下一枚沉甸甸的 SSS 印章。',
  tags: ['K歌评分', '连击特效', 'SSS等级', 'Perfect弹出', 'Combo Counter', '结算勋章', '音游反馈'],
  references: {
    web: { keyword: 'Web Animations API overshoot keyframes · font-variant-numeric: tabular-nums' },
    flutter: { keyword: 'ScaleTransition(Curves.elasticOut) · AnimatedSwitcher' },
    swiftui: { keyword: '.spring(response: 0.34, dampingFraction: 0.58) · .contentTransition(.numericText())' },
    compose: { keyword: 'Animatable.animateTo(spring(DampingRatioMediumBouncy)) · AnimatedContent' },
  },
  prompt: {
    requirements: [
      '单句判定触发时，评级徽章（Perfect / Great / Good）从 scale(0.55) 经 scale(1.14) 回落至 1.0（时长 260–320 ms），连击数字同步上翻 +1，中断时归零。',
      '保持视觉克制，采用暖香槟金（Perfect）、清透翡翠绿（Great）与中性银白（Good）区分等级，不遮挡核心歌词阅读线。',
      '点击曲终结算时展示综合等级印章（SSS / SS / S）盖章式缩放落定（scale 1.6 → 1.0 + 轻微阴影收紧），并通过 aria-live 播报最终成绩。',
    ],
    acceptance: [
      '快速连续触发单句命中时，旧动画立即重启动画帧，连击计数准确累加不丢帧。',
      '结算态与演唱态切换清晰，开启减少动态效果时直接更新等级文本与总分。',
    ],
  },
  preview: {
    hint: '连续点击「命中 Perfect」累加连击，或点击「曲终结算 SSS」查看等级印章弹出。',
    styles: `
      .combo-stage {
        position: relative; display: grid; place-items: center; width: min(100%, 22.5rem); height: 12.5rem;
        padding: var(--space-4); border-radius: var(--radius-lg); border: 1px solid var(--stage-rule);
        background: radial-gradient(circle at 50% 25%, rgba(245, 158, 11, 0.14), transparent 62%), #18181b;
        color: #f8fafc; overflow: hidden;
      }
      .combo-live { display: grid; justify-items: center; gap: 6px; text-align: center; }
      .combo-grade {
        display: inline-flex; align-items: baseline; gap: 8px; padding: 6px 16px;
        border-radius: 999px; border: 1px solid rgba(251, 191, 36, 0.42);
        background: rgba(251, 191, 36, 0.14); color: #fde68a; font-weight: 800; letter-spacing: 0.04em;
      }
      .combo-grade[data-tier="great"] {
        border-color: rgba(52, 211, 153, 0.4); background: rgba(52, 211, 153, 0.13); color: #a7f3d0;
      }
      .combo-count { font: 800 1.75rem/1.1 var(--app-mono); font-variant-numeric: tabular-nums; color: #ffffff; }
      .combo-lyric { font-size: 0.8125rem; color: #a1a1aa; margin-top: 4px; }
      .combo-result {
        display: grid; justify-items: center; gap: 6px; padding: 14px 24px; border-radius: var(--radius-md);
        border: 1px solid rgba(251, 191, 36, 0.5); background: rgba(24, 24, 27, 0.92);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 14px 30px rgba(0, 0, 0, 0.45);
      }
      .combo-sss {
        font: 900 2.25rem/1 var(--app-mono); letter-spacing: 0.08em;
        background: linear-gradient(180deg, #fef3c7, #f59e0b); -webkit-background-clip: text; color: transparent;
      }
      .combo-total { font-size: 0.8125rem; color: #e4e4e7; font-variant-numeric: tabular-nums; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'combo-stage');
      const liveView = element('div', 'combo-live');
      const gradePill = element('div', 'combo-grade', 'PERFECT');
      const countEl = element('div', 'combo-count', 'COMBO ×01');
      const lyricEl = element('p', 'combo-lyric', '「晚风把旧录音带轻轻吹转」');
      liveView.append(gradePill, countEl, lyricEl);

      const resultView = element('div', 'combo-result');
      resultView.hidden = true;
      const sssEl = element('div', 'combo-sss', 'SSS');
      const totalEl = element('p', 'combo-total', '本曲综合得分 9,860 · 超越 99% 唱将');
      resultView.append(element('span', 'demo-caption', '演唱完成 · 最高评级'), sssEl, totalEl);
      stage.append(liveView, resultView);

      const actions = element('div', 'demo-actions');
      const hitPerfect = button('命中 Perfect', 'demo-control demo-control-light');
      const hitGreat = button('命中 Great', 'demo-control');
      const finishBtn = button('曲终结算 SSS', 'demo-control');
      actions.append(hitPerfect, hitGreat, finishBtn);

      const status = element('p', 'demo-caption', '连续点击体验句末评分弹性弹出');
      status.setAttribute('aria-live', 'polite');
      stack.append(stage, actions, status);
      host.append(stack);

      let combo = 1;
      let points = 8600;
      let anim: Animation | undefined;

      function triggerHit(tier: 'perfect' | 'great'): void {
        resultView.hidden = true;
        liveView.hidden = false;
        combo += 1;
        points += tier === 'perfect' ? 140 : 95;
        gradePill.dataset.tier = tier;
        gradePill.textContent = tier === 'perfect' ? 'PERFECT +140' : 'GREAT +95';
        countEl.textContent = `COMBO ×${String(combo).padStart(2, '0')}`;
        status.textContent = `${tier.toUpperCase()} 连击 ${combo} 次 · 累计 ${points} 分`;
        anim?.cancel();
        anim = play(liveView, [
          { transform: 'scale(0.68)', opacity: 0.4 },
          { transform: 'scale(1.1)', opacity: 1, offset: 0.62 },
          { transform: 'scale(1)', opacity: 1 },
        ], { duration: 280, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' });
      }

      function triggerFinish(): void {
        liveView.hidden = true;
        resultView.hidden = false;
        const rank = combo >= 5 ? 'SSS' : combo >= 3 ? 'SS' : 'S';
        sssEl.textContent = rank;
        totalEl.textContent = `综合得分 ${points.toLocaleString()} · 最高连击 ×${combo}`;
        status.textContent = `曲终结算完成：荣获 ${rank} 等级勋章`;
        anim?.cancel();
        anim = play(resultView, [
          { transform: 'scale(1.55)', opacity: 0 },
          { transform: 'scale(0.96)', opacity: 1, offset: 0.72 },
          { transform: 'scale(1)', opacity: 1 },
        ], { duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      }

      hitPerfect.addEventListener('click', () => triggerHit('perfect'));
      hitGreat.addEventListener('click', () => triggerHit('great'));
      finishBtn.addEventListener('click', triggerFinish);

      return {
        replay() {
          if (!resultView.hidden) {
            combo = 0;
            points = 8500;
            triggerHit('perfect');
          } else if (combo < 4) {
            triggerHit('perfect');
          } else {
            triggerFinish();
          }
        },
        destroy() { anim?.cancel(); },
      };
    },
  },
} satisfies DemoDefinition;
