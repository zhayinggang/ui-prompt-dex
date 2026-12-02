import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

const tiers = [
  {
    id: 'clear',
    name: 'Level 1 · 标准通透 (Clear)',
    spec: 'blur(18px) · alpha 0.42 · 1px 柔和顶边高光',
    desc: '默认标准视觉：保留底层自然环境光影层次，文字与背景和谐共生。',
  },
  {
    id: 'tinted',
    name: 'Level 2 · 加深着色 (Tinted / High Contrast)',
    spec: 'blur(22px) · alpha 0.78 · 1.5px 高对比浅灰描边',
    desc: '响应 prefers-contrast: more：大幅压低背景透射干扰并强化控件边界。',
  },
  {
    id: 'solid',
    name: 'Level 3 · 纯实底无透明 (Solid Fallback)',
    spec: 'blur(0px) · alpha 1.00 (#18181b) · 零半透开销',
    desc: '响应 prefers-reduced-transparency 或低端 GPU：100% 不透明高对比实色面。',
  },
] as const;

export default {
  id: 'accessibility-fallback-tiers',
  categoryId: 'liquid-glass',
  name: 'Clear / Tinted / Solid 三级无障碍降级',
  nameEn: 'Three-Tier Glass Accessibility Fallback',
  order: 32,
  summary: '建立从「标准清透 Clear」到「加深着色 Tinted」再到「不透明实底 Solid」的三级渐进降级阶梯，兼顾视障可读性与低算力设备流畅度。',
  explanation: '玻璃再好看也不能牺牲视力弱的用户或老旧手机：正常情况用清透玻璃，用户开「增强对比度」就调成深色浓雾玻璃，开「减少透明度」就直接变成干净利落的纯色实底卡片。',
  tags: ['无障碍降级', 'Clear Tinted Solid', 'prefers-reduced-transparency', 'prefers-contrast', '三级玻璃回退', 'iOS 26 Tinted Glass', 'WCAG'],
  references: {
    web: { keyword: '@media (prefers-contrast: more) & (prefers-reduced-transparency: reduce)' },
    flutter: { keyword: 'MediaQuery.highContrastOf(context) · AccessibilityFeatures.reduceTransparency' },
    swiftui: { keyword: '@Environment(\\.accessibilityReduceTransparency) · colorSchemeContrast' },
    compose: { keyword: 'Configuration / LocalContext accessibilityManager + fallback Surface tokens' },
  },
  prompt: {
    requirements: [
      '为同一套玻璃组件预设三级材质变量：Clear（alpha 0.38–0.48 + blur 18px）、Tinted（alpha 0.76–0.84 + blur 22px + 强化描边）、Solid（alpha 1.0 纯色实底，关闭 backdrop-filter 节省 GPU 合成带宽）。',
      '通过系统媒体查询（prefers-contrast: more 映射 Tinted；prefers-reduced-transparency: reduce 或 !@supports(backdrop-filter) 映射 Solid）自动切换，并允许应用设置内手动覆盖。',
      '保证三级形态的几何尺寸、内边距与排版行高完全一致，切换材质时绝不引发界面跳动折行。',
    ],
    acceptance: [
      '在 Clear、Tinted、Solid 三档间切换时，容器宽高与文字位置保持像素级稳定不跳动。',
      'Solid 档位完全消除透底与模糊滤镜，边框清晰锐利，满足 WCAG AAA 对比度。',
    ],
  },
  preview: {
    hint: '点击下方三档按钮实时切换 Clear、Tinted 与 Solid 无障碍降级等级。',
    styles: `
      .aft-stage {
        position: relative; display: grid; place-items: center; width: min(100%, 23rem); height: 12.25rem;
        border-radius: var(--radius-lg); overflow: hidden; border: 1px solid var(--stage-rule); isolation: isolate;
      }
      .aft-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -1; }
      .aft-card {
        display: grid; gap: 6px; width: min(88%, 18.5rem); padding: 15px 18px; border-radius: 16px;
        color: #f8fafc; transition: background-color 220ms ease, border-color 220ms ease;
      }
      .aft-card[data-tier="clear"] {
        background: rgba(24, 24, 27, 0.42); backdrop-filter: blur(16px) saturate(1.2);
        border: 1px solid rgba(255, 255, 255, 0.28);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.34), 0 12px 26px rgba(0, 0, 0, 0.3);
      }
      .aft-card[data-tier="tinted"] {
        background: rgba(24, 24, 27, 0.8); backdrop-filter: blur(22px);
        border: 1.5px solid rgba(255, 255, 255, 0.55);
        box-shadow: 0 12px 26px rgba(0, 0, 0, 0.42);
      }
      .aft-card[data-tier="solid"] {
        background: #18181b; backdrop-filter: none;
        border: 1.5px solid #a1a1aa;
        box-shadow: 0 10px 22px rgba(0, 0, 0, 0.5);
      }
      .aft-spec { font: 600 0.6875rem/1.2 var(--app-mono); color: #d4d4d8; }
      .aft-card strong { font-size: 0.9rem; }
      .aft-card p { font-size: 0.75rem; color: #e4e4e7; line-height: 1.45; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'aft-stage');
      const bg = element('img', 'aft-bg');
      bg.src = canyon;
      bg.alt = '';

      const card = element('div', 'aft-card');
      const specEl = element('span', 'aft-spec');
      const titleEl = element('strong');
      const descEl = element('p');
      card.append(specEl, titleEl, descEl);
      stage.append(bg, card);

      const actions = element('div', 'demo-actions');
      let idx = 0;
      const btns = ['Clear 清透', 'Tinted 加深', 'Solid 实底'].map((label, i) => {
        const b = button(label, 'demo-control');
        b.addEventListener('click', () => select(i));
        actions.append(b);
        return b;
      });

      function select(next: number): void {
        idx = next % tiers.length;
        const t = tiers[idx];
        if (!t) return;
        card.dataset.tier = t.id;
        specEl.textContent = t.spec;
        titleEl.textContent = t.name;
        descEl.textContent = t.desc;
        btns.forEach((b, i) => {
          b.className = i === idx ? 'demo-control demo-control-light' : 'demo-control';
          b.setAttribute('aria-pressed', String(i === idx));
        });
      }

      select(0);
      stack.append(stage, actions);
      host.append(stack);

      return { replay: () => select(idx + 1) };
    },
  },
} satisfies DemoDefinition;
