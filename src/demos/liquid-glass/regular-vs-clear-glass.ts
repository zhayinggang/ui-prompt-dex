import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'regular-vs-clear-glass',
  categoryId: 'liquid-glass',
  name: 'Regular 柔雾与 Clear 清透双态玻璃',
  nameEn: 'Regular vs Clear Glass Variants',
  order: 8,
  summary: '同台对比承载密集排版的 Regular 自适应柔雾玻璃与面向富媒体底图的 Clear 高透玻璃（自动垫入局部暗角保底可读性）。',
  explanation: '像两块不同配方的光学玻璃：一块带柔和磨砂雾度，放再多小字都稳稳看清；另一块像清澈水晶几乎不挡风景，只在底下垫一层薄薄暗影托住白字。',
  tags: ['Regular Glass', 'Clear Glass', '双态玻璃', 'Liquid Glass', '柔雾与清透', '自适应底色', '可读性垫层'],
  references: {
    web: { keyword: 'backdrop-filter: blur(20px) (Regular) vs blur(8px) + underlay scrim (Clear)' },
    flutter: { keyword: 'BackdropFilter(sigma: 18 vs 7) + DecoratedBox dimming layer' },
    swiftui: { keyword: '.glassEffect(.regular) vs .glassEffect(.clear)' },
    compose: { keyword: 'HazeStyle(blurRadius = 20.dp, tint) vs Clear thin blur + radial scrim' },
  },
  prompt: {
    requirements: [
      '定义两档标准玻璃材质 Token：Regular 态采用 blur(18px–22px) + 中性灰白/炭黑 48%–62% 半透底色，适合导航栏、表单浮层与多行文本；Clear 态采用 blur(6px–10px) + 14%–22% 极低底色，仅用于照片或视频之上的轻量胶囊控件。',
      '使用 Clear 清透态时，必须在容器下方叠加柔和渐变暗角层（dimming scrim，rgba(0,0,0,0.32)），防止高亮照片区域吞没白色图标与标签。',
      '两态均只使用 1px 细腻白色半透高光边（rgba(255,255,255,0.28–0.42)），严禁彩色外发光；支持 prefers-reduced-transparency 一键回退至不透明实底。',
    ],
    acceptance: [
      '切换或并排对比 Regular 与 Clear 时，能直观区分背景纹理保留度与文字承载能力差异。',
      '在高亮砂岩图片区域上方，两档玻璃内的主副文字均清晰锐利不发虚。',
    ],
  },
  preview: {
    hint: '点击下方按钮在「双态同台对比」「独立 Regular 柔雾」「独立 Clear 清透」间切换检视。',
    styles: `
      .rvc-stage {
        position: relative; display: grid; gap: 10px; align-content: center;
        width: min(100%, 23rem); height: 13rem; padding: var(--space-4);
        border-radius: var(--radius-lg); overflow: hidden; border: 1px solid var(--stage-rule);
        isolation: isolate;
      }
      .rvc-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -2; }
      .rvc-scrim {
        position: absolute; inset: 0; z-index: -1;
        background: linear-gradient(180deg, rgba(15, 15, 18, 0.12), rgba(15, 15, 18, 0.46));
      }
      .rvc-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      .rvc-stage[data-mode="regular"] .rvc-grid,
      .rvc-stage[data-mode="clear"] .rvc-grid { grid-template-columns: 1fr; }
      .rvc-stage[data-mode="regular"] .rvc-clear { display: none; }
      .rvc-stage[data-mode="clear"] .rvc-regular { display: none; }
      .rvc-pane {
        display: grid; gap: 4px; padding: 12px 14px; border-radius: 14px; color: #f8fafc;
        transition: transform 220ms ease;
      }
      .rvc-regular {
        background: rgba(24, 24, 27, 0.56);
        backdrop-filter: blur(20px) saturate(1.25);
        border: 1px solid rgba(255, 255, 255, 0.28);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 10px 24px rgba(0, 0, 0, 0.28);
      }
      .rvc-clear {
        background: rgba(255, 255, 255, 0.14);
        backdrop-filter: blur(7px) saturate(1.15);
        border: 1px solid rgba(255, 255, 255, 0.42);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 10px 24px rgba(0, 0, 0, 0.24);
      }
      .rvc-tag { font: 600 0.6875rem/1.2 var(--app-mono); color: rgba(248, 250, 252, 0.78); }
      .rvc-pane strong { font-size: 0.875rem; }
      .rvc-pane p { font-size: 0.75rem; color: rgba(248, 250, 252, 0.88); line-height: 1.45; }
      @media (prefers-reduced-transparency: reduce) {
        .rvc-regular, .rvc-clear { background: #1c1917; backdrop-filter: none; }
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'rvc-stage');
      stage.dataset.mode = 'both';
      const bg = element('img', 'rvc-bg');
      bg.src = canyon;
      bg.alt = '';

      const grid = element('div', 'rvc-grid');
      const reg = element('div', 'rvc-pane rvc-regular');
      reg.append(
        element('span', 'rvc-tag', 'REGULAR · blur(20px)'),
        element('strong', '', '标准柔雾玻璃'),
        element('p', '', '高漫射遮蔽杂乱纹理，适合多行列表与密集控件。'),
      );
      const clr = element('div', 'rvc-pane rvc-clear');
      clr.append(
        element('span', 'rvc-tag', 'CLEAR · blur(7px)'),
        element('strong', '', '清透水晶玻璃'),
        element('p', '', '保留摄影层次与光影，配底层微暗角守护可读性。'),
      );
      grid.append(reg, clr);
      stage.append(bg, element('div', 'rvc-scrim'), grid);

      const actions = element('div', 'demo-actions');
      const modes = [
        { id: 'both', label: '并排对比' },
        { id: 'regular', label: '仅看 Regular' },
        { id: 'clear', label: '仅看 Clear' },
      ] as const;
      let idx = 0;
      const btns = modes.map((m, i) => {
        const b = button(m.label, i === 0 ? 'demo-control demo-control-light' : 'demo-control');
        b.addEventListener('click', () => select(i));
        actions.append(b);
        return b;
      });

      function select(next: number): void {
        idx = next % modes.length;
        const m = modes[idx];
        if (!m) return;
        stage.dataset.mode = m.id;
        btns.forEach((b, i) => {
          b.className = i === idx ? 'demo-control demo-control-light' : 'demo-control';
        });
      }

      stack.append(stage, actions);
      host.append(stack);
      return { replay: () => select(idx + 1) };
    },
  },
} satisfies DemoDefinition;
