import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';

export default {
  id: 'sea-glass-alabaster',
  categoryId: 'liquid-glass',
  name: '海玻璃与乳白磨砂质感',
  nameEn: 'Sea Glass & Alabaster Matte',
  order: 12,
  summary: '采用暖米白（Alabaster）高漫射半透明基底配合极细表面微纹理与柔白内高光，呈现温润不反光的海玻璃触感。',
  explanation: '像海滩上被海浪打磨多年的乳白色海玻璃，柔和温润、不刺眼，底下的深色图形只透出淡淡的水墨剪影。',
  tags: ['海玻璃', '乳白磨砂', 'Sea Glass', 'Alabaster', '暖白毛玻璃', '克制风玻璃', '漫反射材质'],
  references: {
    web: { keyword: 'rgba(250, 250, 249, 0.74) + backdrop-filter: blur(18px) saturate(1.1)' },
    flutter: { keyword: 'BackdropFilter(sigma: 18) + Color(0xBDFAFAF9)' },
    swiftui: { keyword: '.ultraThinMaterial / .regularMaterial (.environment(\\.colorScheme, .light))' },
    compose: { keyword: 'Surface(color = Color(0xBDFAFAF9)) + RenderEffect.createBlurEffect' },
  },
  prompt: {
    requirements: [
      '浅色背景下优先采用暖调米白半透色 rgba(250, 250, 249, 0.68–0.82) 而非生冷纯白或彩色渐变，配合 blur(16px–22px) 与克制饱和度 saturate(108%)。',
      '边框使用 1px rgba(255, 255, 255, 0.82) 外描边加微弱暖灰外投影（0 10px 28px rgba(28, 25, 23, 0.08)），前景文字采用深炭黑 #1c1917 确保阅读舒适。',
      '提供不透明度或磨砂浓度调节能力，在 prefers-reduced-transparency 下平滑切换为 #fafaf9 纯暖白卡片。',
    ],
    acceptance: [
      '乳白玻璃覆盖在几何色块与线条上方时，边缘无脏灰黑圈，前景深色正文对比度充足。',
      '拖动乳浊度滑杆时，卡片从清透薄雾连续过渡至温润玉石质感。',
    ],
  },
  preview: {
    hint: '拖动「乳白漫射度」滑块，感受海玻璃从清透薄雾到温润雪花石膏的质感过渡。',
    styles: `
      .sea-stage {
        position: relative; display: grid; place-items: center; width: min(100%, 22.5rem); height: 12rem;
        border-radius: var(--radius-lg); overflow: hidden; border: 1px solid #d6d3d1;
        background: #e7e5e4; isolation: isolate;
      }
      .sea-shape-a, .sea-shape-b, .sea-grid-line { position: absolute; z-index: -1; }
      .sea-shape-a { width: 7.5rem; height: 7.5rem; left: 10%; top: 12%; border-radius: 50%; background: #a8a29e; }
      .sea-shape-b { width: 6.5rem; height: 6.5rem; right: 12%; bottom: 10%; border-radius: 18px; background: #57534e; transform: rotate(18deg); }
      .sea-grid-line { inset-inline: 8%; top: 52%; height: 1px; background: #78716c; }
      .sea-card {
        --alpha: 0.74; --blur: 18px;
        display: grid; gap: 4px; width: min(84%, 16.5rem); padding: 16px 18px;
        border-radius: 16px; color: #1c1917;
        background: rgba(250, 250, 249, var(--alpha));
        backdrop-filter: blur(var(--blur)) saturate(1.08);
        border: 1px solid rgba(255, 255, 255, 0.88);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 12px 28px rgba(28, 25, 23, 0.1);
      }
      .sea-card small { font: 600 0.6875rem/1.2 var(--app-mono); color: #78716c; }
      .sea-card strong { font-size: 0.9375rem; letter-spacing: -0.01em; }
      .sea-card p { font-size: 0.75rem; color: #44403c; line-height: 1.45; }
      .sea-slider { display: grid; gap: 4px; width: min(100%, 22.5rem); font-size: 0.75rem; color: var(--light-muted); }
      .sea-slider input { width: 100%; accent-color: #f5f5f4; margin: 0; }
      @media (prefers-reduced-transparency: reduce) {
        .sea-card { background: #fafaf9; backdrop-filter: none; }
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'sea-stage');
      const card = element('div', 'sea-card');
      card.append(
        element('small', '', 'ALABASTER SEA GLASS'),
        element('strong', '', '暖米白乳浊磨砂层'),
        element('p', '', '零霓虹色偏，以温润漫射光托起深炭黑高可读正文。'),
      );
      stage.append(element('div', 'sea-shape-a'), element('div', 'sea-shape-b'), element('div', 'sea-grid-line'), card);

      const label = element('label', 'sea-slider');
      const readout = element('span', '', '乳白漫射不透明度：74% · 模糊 18px');
      const input = element('input');
      input.type = 'range';
      input.min = '42';
      input.max = '92';
      input.value = '74';
      input.setAttribute('aria-label', '乳白漫射不透明度');
      label.append(readout, input);
      stack.append(stage, label);
      host.append(stack);

      function update(val: number): void {
        const alpha = (val / 100).toFixed(2);
        const blur = Math.round(8 + ((val - 42) / 50) * 18);
        card.style.setProperty('--alpha', alpha);
        card.style.setProperty('--blur', `${blur}px`);
        readout.textContent = `乳白漫射不透明度：${val}% · 模糊 ${blur}px`;
      }

      input.addEventListener('input', () => update(input.valueAsNumber));
      update(74);

      return {
        replay() {
          const next = input.valueAsNumber > 70 ? 52 : 82;
          input.value = String(next);
          update(next);
        },
      };
    },
  },
} satisfies DemoDefinition;
