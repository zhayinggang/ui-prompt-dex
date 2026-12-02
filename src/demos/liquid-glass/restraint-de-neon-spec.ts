import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'restraint-de-neon-spec',
  categoryId: 'liquid-glass',
  name: '克制风「去霓虹」玻璃总规范',
  nameEn: 'Restrained De-Neon Glass Design Spec',
  order: 70,
  summary: '确立液态玻璃的核心审美底线：摒弃高饱和紫粉霓虹描边与刺眼彩色发光，回归中性暖白/烟熏炭黑、低饱和透射与 1px 单侧镜面微高光。',
  explanation: '很多 AI 一写毛玻璃就习惯套上赛博朋克紫粉渐变和大面积霓虹外发光，既廉价又晃眼；真正的现代玻璃材质应该像建筑磨砂石英一样安静克制、耐看清晰。',
  tags: ['去霓虹规范', '克制风玻璃', 'Restrained Glass', 'Anti-Neon', '中性色毛玻璃', '1px微高光', '设计规范对比'],
  references: {
    web: { keyword: 'Neutral tokens (#fafaf9 / #18181b) · saturate(1.1–1.25) · inset 0 1px 0 rgba(255,255,255,0.28)' },
    flutter: { keyword: 'Neutral ColorScheme · ImageFilter.blur · thin 1px white24 Border' },
    swiftui: { keyword: 'System Material + neutral vibrancy without colored drop shadows' },
    compose: { keyword: 'Neutral Surface alpha + 1.dp vertical highlight BorderStroke' },
  },
  prompt: {
    requirements: [
      '禁用清单（Anti-Patterns）：严禁在常规业务玻璃容器上叠加高饱和紫粉/青蓝渐变底色、禁止超过 1.5px 的彩色渐变描边、禁止彩色外发光（colored outer box-shadow glow）以及过度饱和滤镜（saturate > 160%）。',
      '推荐令牌（Recommended Tokens）：浅色环境用暖米白 rgba(250, 250, 249, 0.72) + #1c1917 正文；深色环境用烟熏炭黑 rgba(24, 24, 27, 0.72) + #f4f4f5 正文；模糊控制在 blur(14px–22px) saturate(110%–125%)。',
      '光学边缘只保留顶部受光 1px 内高光（inset 0 1px 0 rgba(255,255,255,0.26)）与克制中性暗投影（rgba(0,0,0,0.28)），并提供完整无透明实底降级。',
    ],
    acceptance: [
      '玻璃卡片在长时间阅读与密集信息排布下柔和耐看，正文对比度 ≥ 7:1。',
      '正反对比沙盒能清晰展示「克制中性规范」与「错误霓虹光污染」的视觉可读性差距。',
    ],
  },
  preview: {
    hint: '点击按钮在「推荐：克制中性玻璃规范」与「反例警示：过度霓虹光污染」之间切换对比。',
    styles: `
      .spec-stage {
        display: grid; place-items: center; width: min(100%, 23rem); height: 12.5rem; padding: var(--space-4);
        border-radius: var(--radius-lg); border: 1px solid var(--stage-rule);
        background: linear-gradient(145deg, #27272a, #18181b);
        transition: background 260ms ease;
      }
      .spec-card {
        display: grid; gap: 8px; width: min(92%, 19.5rem); padding: 15px 18px; border-radius: 16px;
        background: rgba(24, 24, 27, 0.72); backdrop-filter: blur(20px) saturate(1.15);
        border: 1px solid rgba(255, 255, 255, 0.2);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 14px 28px rgba(0, 0, 0, 0.38);
        color: #f4f4f5; transition: all 240ms ease;
      }
      .spec-stage[data-bad="true"] .spec-card {
        background: linear-gradient(135deg, rgba(168, 85, 247, 0.38), rgba(236, 72, 153, 0.36));
        border: 2px solid #e879f9;
        box-shadow: 0 0 26px rgba(217, 70, 239, 0.55), inset 0 0 16px rgba(56, 189, 248, 0.45);
      }
      .spec-badge {
        justify-self: start; padding: 2px 8px; border-radius: 999px;
        font: 700 0.6875rem/1.3 var(--app-mono);
        background: rgba(255, 255, 255, 0.12); color: #e4e4e7;
      }
      .spec-stage[data-bad="true"] .spec-badge { background: rgba(236, 72, 153, 0.45); color: #fdf4ff; }
      .spec-card strong { font-size: 0.9375rem; }
      .spec-tokens {
        display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px;
        font: 500 0.6875rem/1.35 var(--app-mono); color: #d4d4d8;
      }
      .spec-token { padding: 4px 7px; border-radius: 6px; background: rgba(255, 255, 255, 0.07); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'spec-stage');
      stage.dataset.bad = 'false';

      const card = element('div', 'spec-card');
      const badge = element('span', 'spec-badge');
      const title = element('strong');
      const tokens = element('div', 'spec-tokens');
      const t1 = element('span', 'spec-token');
      const t2 = element('span', 'spec-token');
      const t3 = element('span', 'spec-token');
      const t4 = element('span', 'spec-token');
      tokens.append(t1, t2, t3, t4);
      card.append(badge, title, tokens);
      stage.append(card);

      const toggleBtn = button('对比查看反例：过度霓虹发光污染', 'demo-control demo-control-light');
      stack.append(stage, toggleBtn);
      host.append(stack);

      let showBad = false;
      function sync(): void {
        stage.dataset.bad = String(showBad);
        if (!showBad) {
          badge.textContent = 'RECOMMENDED · 克制中性规范';
          title.textContent = '深炭烟熏 + 1px 单侧受光高光边';
          t1.textContent = 'bg: #18181b / 72%';
          t2.textContent = 'blur: 20px · sat 1.15';
          t3.textContent = 'rim: 1px white/20%';
          t4.textContent = 'glow: 0px (无霓虹外光)';
          toggleBtn.textContent = '对比查看反例：过度霓虹发光污染';
        } else {
          badge.textContent = 'ANTI-PATTERN · 禁止用于此规范';
          title.textContent = '反例：刺眼紫粉描边与彩色溢光干扰阅读';
          t1.textContent = 'bg: purple/pink 38%';
          t2.textContent = 'border: 2px #e879f9';
          t3.textContent = 'glow: 26px neon pink';
          t4.textContent = '问题：疲劳且压低可读性';
          toggleBtn.textContent = '切回推荐正例：克制中性玻璃规范';
        }
      }

      toggleBtn.addEventListener('click', () => {
        showBad = !showBad;
        sync();
      });
      sync();

      return {
        replay() {
          showBad = !showBad;
          sync();
        },
      };
    },
  },
} satisfies DemoDefinition;
