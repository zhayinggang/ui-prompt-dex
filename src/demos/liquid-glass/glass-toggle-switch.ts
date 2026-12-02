import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';

export default {
  id: 'glass-toggle-switch',
  categoryId: 'liquid-glass',
  name: '交互式玻璃变身开关',
  nameEn: 'Liquid Glass Morphing Switch',
  order: 28,
  summary: '静置时为清晰克制的实心胶囊开关，手指按住或拨动瞬间圆钮抬起膨胀为高透折射液态玻璃镜片，落定后柔和归位。',
  explanation: '像一颗平时安安静静的陶瓷拨钮，手指一碰它就变成透明水珠微微拉长并折射底下的轨道状态色，松手又凝结回实心圆扣。',
  tags: ['玻璃开关', 'Liquid Glass Toggle', 'iOS 26 Switch', '水滴变身滑块', '按压折射', 'role=switch', '交互态透镜'],
  references: {
    web: { keyword: 'role="switch" · :active / pointerdown thumb scaleX + backdrop-filter lens' },
    flutter: { keyword: 'CupertinoSwitch / Custom GestureDetector + BackdropFilter thumb' },
    swiftui: { keyword: 'Toggle(.switch) (iOS 26 Liquid Glass thumb)' },
    compose: { keyword: 'Switch + InteractionSource(collectIsPressedAsState) glass thumb' },
  },
  prompt: {
    requirements: [
      '使用 button[role="switch"] 与 aria-checked 提供完整无障碍开关语义；开启态轨道采用克制的深苔绿或暖琥珀中性色，关闭态采用中性石板灰。',
      '按下（pointerdown）或切换瞬间（220 ms 窗口），滑块（thumb）横向微拉长（width 24px → 32px）并切换为透明液态玻璃态（rgba(255,255,255,0.24) + backdrop-filter: blur(6px) + 1.5px 镜面内高光），透过滑块可隐约看见轨道边界。',
      '释放后在 220 ms 内以弹性曲线（cubic-bezier(0.2, 0.9, 0.3, 1.1)）收缩回纯白实心圆钮，在 prefers-reduced-transparency 下始终保持高对比实心滑块。',
    ],
    acceptance: [
      '按住不放或点击切换瞬间，滑块明显呈现透明透镜放大态，松开后稳稳落回实心圆钮。',
      '支持空格键、回车键与点击触发，aria-checked 状态与视觉位置完全一致。',
    ],
  },
  preview: {
    hint: '按住开关圆钮观察它瞬间化作透明玻璃透镜，或点击切换开关状态。',
    styles: `
      .gts-card {
        display: grid; gap: 10px; width: min(100%, 21.5rem); padding: var(--space-4) var(--space-5);
        border-radius: var(--radius-lg); border: 1px solid var(--stage-rule);
        background: #18181b; color: #f4f4f5;
      }
      .gts-row {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        padding-block: 4px;
      }
      .gts-meta { display: grid; gap: 2px; }
      .gts-meta strong { font-size: 0.875rem; }
      .gts-meta span { font-size: 0.75rem; color: #a1a1aa; }
      .gts-switch {
        position: relative; width: 3.5rem; height: 2rem; padding: 0; border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.16); background: #3f3f46;
        transition: background-color 240ms ease;
      }
      .gts-switch[aria-checked="true"] { background: #3d6b58; }
      .gts-thumb {
        position: absolute; top: 3px; left: 3px; width: 1.5rem; height: 1.5rem; border-radius: 999px;
        background: #fafaf9; border: 1px solid rgba(255, 255, 255, 0.92);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.36);
        transition: transform 260ms cubic-bezier(0.2, 0.9, 0.3, 1.08),
          width 180ms ease, background-color 180ms ease, backdrop-filter 180ms ease, box-shadow 180ms ease;
      }
      .gts-switch[aria-checked="true"] .gts-thumb { transform: translateX(1.5rem); }
      .gts-switch[data-liquid="true"] .gts-thumb {
        width: 2.05rem;
        background: rgba(255, 255, 255, 0.22);
        backdrop-filter: blur(5px) brightness(1.15);
        border: 1.5px solid rgba(255, 255, 255, 0.85);
        box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.75), 0 6px 16px rgba(0, 0, 0, 0.45);
      }
      .gts-switch[aria-checked="true"][data-liquid="true"] .gts-thumb {
        transform: translateX(0.95rem);
      }
      @media (prefers-reduced-transparency: reduce) {
        .gts-switch[data-liquid="true"] .gts-thumb { background: #fafaf9; backdrop-filter: none; }
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'gts-card');
      const timers: number[] = [];

      function createSwitchRow(title: string, desc: string, initial: boolean) {
        const row = element('div', 'gts-row');
        const meta = element('div', 'gts-meta');
        meta.append(element('strong', '', title), element('span', '', desc));
        const sw = element('button', 'gts-switch');
        sw.type = 'button';
        sw.setAttribute('role', 'switch');
        sw.setAttribute('aria-label', title);
        sw.setAttribute('aria-checked', String(initial));
        sw.append(element('span', 'gts-thumb'));

        let checked = initial;
        let holdTimer = 0;

        function pulseLiquid(duration = 260): void {
          window.clearTimeout(holdTimer);
          sw.dataset.liquid = 'true';
          holdTimer = window.setTimeout(() => { delete sw.dataset.liquid; }, duration);
          timers.push(holdTimer);
        }

        sw.addEventListener('pointerdown', () => {
          window.clearTimeout(holdTimer);
          sw.dataset.liquid = 'true';
        });
        const release = () => {
          holdTimer = window.setTimeout(() => { delete sw.dataset.liquid; }, 180);
          timers.push(holdTimer);
        };
        sw.addEventListener('pointerup', release);
        sw.addEventListener('pointercancel', release);
        sw.addEventListener('blur', release);
        sw.addEventListener('click', () => {
          checked = !checked;
          sw.setAttribute('aria-checked', String(checked));
          pulseLiquid(280);
        });

        row.append(meta, sw);
        return {
          row,
          toggle() {
            checked = !checked;
            sw.setAttribute('aria-checked', String(checked));
            pulseLiquid(360);
          },
        };
      }

      const r1 = createSwitchRow('空间环境自适应', '按住拨钮查看水滴透镜折射态', true);
      const r2 = createSwitchRow('夜间静默降噪', '松手后凝结回温润实心圆钮', false);
      card.append(r1.row, r2.row);
      stack.append(card);
      host.append(stack);

      return {
        replay() { r1.toggle(); },
        destroy() { timers.forEach((t) => window.clearTimeout(t)); },
      };
    },
  },
} satisfies DemoDefinition;
