import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'smoked-charcoal-glass',
  categoryId: 'liquid-glass',
  name: '深炭黑烟熏玻璃',
  nameEn: 'Smoked Charcoal Obsidian Glass',
  order: 14,
  summary: '深色模式下采用低饱和度炭黑半透基材（#18181b 68%–78%）搭配顶沿 1px 微银高光，呈现沉稳的烟熏石英质感。',
  explanation: '像高端音响正面的烟熏黑玻璃面板，隐约透出背后的暖色指示光影，表面沉静克制，边缘只有一线极细的银白反光。',
  tags: ['烟熏玻璃', '深炭黑玻璃', 'Smoked Glass', 'Dark Glass', 'Obsidian Material', '暗黑毛玻璃', '1px高光边'],
  references: {
    web: { keyword: 'background: rgba(24, 24, 27, 0.72) · border-top: 1px solid rgba(255,255,255,0.22)' },
    flutter: { keyword: 'BackdropFilter(sigma: 22) + Color(0xB818181B) + Border(top: white24)' },
    swiftui: { keyword: '.ultraThickMaterial / .bar (.environment(\\.colorScheme, .dark))' },
    compose: { keyword: 'Surface(color = Color(0xB818181B), border = BorderStroke(1.dp, Brush.verticalGradient))' },
  },
  prompt: {
    requirements: [
      '使用中性深炭黑 rgba(24, 24, 27, 0.68–0.78) 配合 backdrop-filter: blur(20px–26px) saturate(120%)，杜绝使用高饱和蓝紫底色造成视觉疲劳。',
      '模拟顶部受光物理规律：顶部内高光 inset 0 1px 0 rgba(255, 255, 255, 0.22)，外框采用由上（22% 白）至下（7% 白）衰减的 1px 描边。',
      '前景主标题使用 #f4f4f5，次级信息使用 #a1a1aa；在 prefers-reduced-transparency 下回退至 #18181b 实心深灰表面。',
    ],
    acceptance: [
      '明亮底图穿过烟熏玻璃后被优雅压暗，白色文字与单色图标对比度远超 7:1。',
      '面板边缘仅保留细腻 1px 顶光，无彩色溢光或廉价塑料感。',
    ],
  },
  preview: {
    hint: '点击「切换烟熏浓度」对比轻度烟熏（62%）、标准深炭（74%）与浓墨黑曜（86%）三档暗色玻璃。',
    styles: `
      .smk-stage {
        position: relative; display: grid; place-items: center; width: min(100%, 22.5rem); height: 12.25rem;
        border-radius: var(--radius-lg); overflow: hidden; border: 1px solid var(--stage-rule); isolation: isolate;
      }
      .smk-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -1; }
      .smk-card {
        --tint: 0.74;
        display: grid; gap: 8px; width: min(86%, 17.5rem); padding: 15px 18px;
        border-radius: 16px; color: #f4f4f5;
        background: rgba(24, 24, 27, var(--tint));
        backdrop-filter: blur(22px) saturate(1.18);
        border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 16px 32px rgba(0, 0, 0, 0.45);
        transition: background-color 240ms ease;
      }
      .smk-row { display: flex; justify-content: space-between; align-items: center; font-size: 0.75rem; color: #a1a1aa; font-family: var(--app-mono); }
      .smk-card strong { font-size: 0.9375rem; letter-spacing: -0.015em; }
      .smk-card p { font-size: 0.75rem; color: #d4d4d8; line-height: 1.5; }
      @media (prefers-reduced-transparency: reduce) {
        .smk-card { background: #18181b; backdrop-filter: none; }
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'smk-stage');
      const bg = element('img', 'smk-bg');
      bg.src = canyon;
      bg.alt = '';

      const card = element('div', 'smk-card');
      const topRow = element('div', 'smk-row');
      const densityTag = element('span', '', '74% SMOKED');
      topRow.append(element('span', '', 'OBSIDIAN SURFACE'), densityTag);
      card.append(
        topRow,
        element('strong', '', '深炭黑烟熏石英面板'),
        element('p', '', '压制高光背景噪点，仅靠顶部 1px 银白折光勾勒冷静边界。'),
      );
      stage.append(bg, card);

      const tiers = [
        { name: '轻度烟熏 (62%)', alpha: 0.62, tag: '62% LIGHT SMOKE' },
        { name: '标准深炭 (74%)', alpha: 0.74, tag: '74% SMOKED' },
        { name: '浓墨黑曜 (86%)', alpha: 0.86, tag: '86% OBSIDIAN' },
      ] as const;
      let idx = 1;

      const btn = button('切换浓度：标准深炭 (74%)', 'demo-control demo-control-light');
      stack.append(stage, btn);
      host.append(stack);

      function apply(next: number): void {
        idx = next % tiers.length;
        const t = tiers[idx];
        if (!t) return;
        card.style.setProperty('--tint', String(t.alpha));
        densityTag.textContent = t.tag;
        btn.textContent = `切换浓度：${t.name}`;
      }

      btn.addEventListener('click', () => apply(idx + 1));
      apply(1);

      return { replay: () => apply(idx + 1) };
    },
  },
} satisfies DemoDefinition;
