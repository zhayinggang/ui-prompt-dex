import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'glass-vibrancy-text',
  categoryId: 'liquid-glass',
  name: '玻璃前景活彩文字层级',
  nameEn: 'Vibrancy Foreground Hierarchy',
  order: 18,
  summary: '在半透磨砂表面上使用混合提亮/加深活彩（Vibrancy）而非单纯调低 alpha 的灰色字，让 Primary/Secondary/Tertiary 三级文字透出底图冷暖又保持锐利对比。',
  explanation: '如果直接把毛玻璃上的副标题设成死板的半透明灰，遇到花哨背景就会发脏看不清；活彩文字会让文字稍微“借一点”底下的冷暖光并提亮对比度，既融入玻璃又清楚耐看。',
  tags: ['Vibrancy', '活彩文字', '玻璃前景层级', 'UIVibrancyEffect', 'blend-mode', '毛玻璃排版', '对比度优化'],
  references: {
    web: { keyword: 'mix-blend-mode: plus-lighter / color-dodge (subtle) + high-contrast alpha tokens' },
    flutter: { keyword: 'BlendMode.plus / Color.alphaBlend over BackdropFilter' },
    swiftui: { keyword: '.foregroundStyle(.primary, .secondary, .tertiary) inside Material' },
    compose: { keyword: 'GraphicsLayer blendMode = BlendMode.Plus / LocalContentColor hierarchy' },
  },
  prompt: {
    requirements: [
      '在玻璃容器内严格划分三级前景语义：Primary（主标题/核心数值，95%–100% 高亮白或深炭黑）、Secondary（副标题/时间戳，72%–78% 带轻微 plus-lighter 活彩融合）、Tertiary（分割线/辅助注脚，46%–54%）。',
      '避免在玻璃上直接使用中灰纯色（如 #808080），因为中灰叠在半透彩色或暖色背景上会产生浑浊“脏泥感”（muddy gray）。',
      '当用户滑动底图明暗位置或开启高对比度模式时，自动关闭混合滤镜并抬升 Secondary/Tertiary 不透明度至 ≥ 82%。',
    ],
    acceptance: [
      '对比「普通死灰文字」与「Vibrancy 活彩文字」时，后者在暖棕砂岩背景上更清透且无浑浊发灰感。',
      '主标题、次级说明与底部胶囊填充层级分明，一眼可辨信息主次。',
    ],
  },
  preview: {
    hint: '切换「Vibrancy 活彩前景」与「反例：普通死灰文字」，对比毛玻璃上的排版通透度。',
    styles: `
      .vib-stage {
        position: relative; display: grid; place-items: center; width: min(100%, 22.5rem); height: 12.25rem;
        border-radius: var(--radius-lg); overflow: hidden; border: 1px solid var(--stage-rule); isolation: isolate;
      }
      .vib-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -1; }
      .vib-card {
        display: grid; gap: 6px; width: min(88%, 18rem); padding: 15px 18px; border-radius: 16px;
        background: rgba(28, 25, 23, 0.52); backdrop-filter: blur(20px) saturate(1.3);
        border: 1px solid rgba(255, 255, 255, 0.28);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.34), 0 14px 30px rgba(0, 0, 0, 0.35);
      }
      .vib-primary { font-size: 1rem; font-weight: 750; color: rgba(255, 255, 255, 0.96); }
      .vib-secondary {
        font-size: 0.8125rem; color: rgba(245, 240, 235, 0.78);
        mix-blend-mode: plus-lighter;
      }
      .vib-rule { height: 1px; background: rgba(255, 255, 255, 0.22); mix-blend-mode: plus-lighter; margin-block: 2px; }
      .vib-tertiary {
        display: flex; justify-content: space-between; font: 600 0.6875rem/1.3 var(--app-mono);
        color: rgba(245, 240, 235, 0.6); mix-blend-mode: plus-lighter;
      }
      .vib-card[data-muddy="true"] .vib-secondary { color: #8c8c8c; mix-blend-mode: normal; }
      .vib-card[data-muddy="true"] .vib-rule { background: #6e6e6e; mix-blend-mode: normal; }
      .vib-card[data-muddy="true"] .vib-tertiary { color: #7a7a7a; mix-blend-mode: normal; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'vib-stage');
      const bg = element('img', 'vib-bg');
      bg.src = canyon;
      bg.alt = '';

      const card = element('div', 'vib-card');
      card.dataset.muddy = 'false';
      const tert = element('div', 'vib-tertiary');
      tert.append(element('span', '', 'TERTIARY · ELEV 1,420M'), element('span', '', '18:42 PM'));
      card.append(
        element('strong', 'vib-primary', 'Primary · 峡谷气象观测站'),
        element('p', 'vib-secondary', 'Secondary · 晴朗微风，能见度极佳，夜间气温预计降至 11°C'),
        element('div', 'vib-rule'),
        tert,
      );
      stage.append(bg, card);

      const toggleBtn = button('当前：Vibrancy 活彩前景（点击对比死灰反例）', 'demo-control demo-control-light');
      stack.append(stage, toggleBtn);
      host.append(stack);

      let muddy = false;
      function toggle(): void {
        muddy = !muddy;
        card.dataset.muddy = String(muddy);
        toggleBtn.textContent = muddy
          ? '当前：普通中灰 #8c8c8c（浑浊发脏，点击切回活彩）'
          : '当前：Vibrancy 活彩前景（点击对比死灰反例）';
      }

      toggleBtn.addEventListener('click', toggle);
      return { replay: toggle };
    },
  },
} satisfies DemoDefinition;
