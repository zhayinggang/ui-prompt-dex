import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

const levels = [
  { n: 0, shadow: 'none', tint: 0 },
  { n: 1, shadow: '0 1px 2px rgba(0,0,0,.3), 0 1px 3px 1px rgba(0,0,0,.15)', tint: 0.05 },
  { n: 2, shadow: '0 1px 2px rgba(0,0,0,.3), 0 2px 6px 2px rgba(0,0,0,.15)', tint: 0.08 },
  { n: 3, shadow: '0 1px 3px rgba(0,0,0,.3), 0 4px 8px 3px rgba(0,0,0,.15)', tint: 0.11 },
  { n: 4, shadow: '0 2px 3px rgba(0,0,0,.3), 0 6px 10px 4px rgba(0,0,0,.15)', tint: 0.12 },
  { n: 5, shadow: '0 4px 4px rgba(0,0,0,.3), 0 8px 12px 6px rgba(0,0,0,.15)', tint: 0.14 },
] as const;

export default {
  id: 'elevation-surfaces',
  categoryId: 'feedback-visual',
  name: '层级阴影与色调表面',
  nameEn: 'Elevation: Shadow & Tonal Surface',
  order: 40,
  summary: '用 0–5 级海拔表达层级：浅色模式主要靠阴影，深色模式靠表面叠加主色色调（Tonal Elevation）变亮来体现“更靠近用户”。',
  explanation: '像叠纸：越靠上的那张离你越近。亮色主题里靠投影显出“浮起来”，暗色主题里投影看不见，就改成越高的表面颜色越亮一点。',
  tags: ['层级阴影', 'Elevation', 'Tonal Elevation', 'Surface Tint', 'box-shadow', '深色模式层级', 'Material 3 Surface'],
  references: {
    web: { keyword: 'box-shadow 多层 token · color-mix(in oklab, surface, primary N%) · CSS custom properties --elev-n' },
    flutter: { keyword: 'Material(elevation, surfaceTintColor) · Card(elevation) · ColorScheme.surfaceContainer*' },
    swiftui: { keyword: '.shadow(color:radius:x:y:) · .background(.regularMaterial) · 层叠 secondarySystemBackground' },
    compose: { keyword: 'Surface(tonalElevation, shadowElevation) · MaterialTheme.colorScheme.surfaceContainerHigh' },
  },
  prompt: {
    requirements: [
      '定义 0–5 级 elevation token：每级对应一组双层阴影（关键光 + 环境光）与 tonal overlay 比例（0%, 5%, 8%, 11%, 12%, 14%）；组件默认级别：卡片 1、菜单 2、FAB 3、对话框 3、导航抽屉 1。',
      '浅色模式：表面色不变，仅用阴影；深色模式：阴影减弱（opacity ≤ 0.35），同时用 color-mix 将主色按比例叠加到表面色，使高层级表面更亮；两种模式切换需 200 ms 过渡且对比度保持。',
      '交互抬升：悬停 +1 级、拖拽 +3 级、按下恢复，过渡 150 ms；禁止在大面积同时使用 ≥ 4 级阴影；尊重 prefers-contrast，增加 1px 描边辅助区分层级。',
    ],
    acceptance: [
      '切换 0–5 级时卡片阴影与亮度单调变化，深色模式下高层级表面明显更亮。',
      '浅/深模式切换后各层级仍可区分，文字对比度达标。',
    ],
  },
  preview: {
    hint: '拖动「海拔」滑块并切换浅 / 深色模式，比较阴影与色调表面的差异。',
    styles: `
      .el-stage { width: min(100%, 22rem); padding: 20px; border-radius: var(--radius-lg); border: 1px solid var(--stage-rule); display: grid; gap: 16px; transition: background 200ms; }
      .el-stage[data-theme="light"] { background: #e7e5e4; --surface: #fafaf9; --ink: #1c1917; --tint: 28, 25, 23; }
      .el-stage[data-theme="dark"] { background: #09090b; --surface: #1c1c1f; --ink: #f4f4f5; --tint: 231, 229, 228; }
      .el-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; align-items: end; min-height: 7rem; }
      .el-card { height: 5rem; border-radius: 14px; display: grid; place-content: center; text-align: center; font-size: .75rem; color: var(--ink); background: color-mix(in oklab, var(--surface), rgb(var(--tint)) calc(var(--tint-amt, 0) * 100%)); box-shadow: var(--shadow, none); transition: box-shadow 180ms, background 180ms, transform 180ms; }
      .el-card small { opacity: .65; font-family: var(--app-mono); font-size: .625rem; }
      .el-stage[data-theme="dark"] .el-card { box-shadow: var(--shadow-dark, none); }
      .el-ctrl { display: flex; gap: 10px; align-items: center; font-size: .75rem; color: #78716c; }
      .el-stage[data-theme="dark"] .el-ctrl { color: #a1a1aa; }
      .el-ctrl input { flex: 1; accent-color: #44403c; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'el-stage');
      stage.dataset.theme = 'light';
      const row = element('div', 'el-row');
      const cards = [0, 1, 2].map(() => {
        const c = element('div', 'el-card');
        row.append(c);
        return c;
      });
      const ctrl = element('label', 'el-ctrl');
      const readout = element('span', '', '海拔 L2');
      const slider = element('input');
      slider.type = 'range'; slider.min = '0'; slider.max = '5'; slider.step = '1'; slider.value = '2';
      slider.setAttribute('aria-label', '海拔等级');
      ctrl.append(readout, slider);
      stage.append(row, ctrl);
      const toggle = button('切换为深色模式', 'demo-control demo-control-light');
      stack.append(stage, toggle);
      host.append(stack);

      let dark = false;
      function render(): void {
        const base = slider.valueAsNumber;
        readout.textContent = `海拔 L${base}`;
        cards.forEach((c, i) => {
          const lv = levels[Math.min(5, Math.max(0, base + (i - 1)))] ?? levels[0];
          if (!lv) return;
          c.style.setProperty('--shadow', lv.shadow);
          c.style.setProperty('--shadow-dark', lv.n === 0 ? 'none' : lv.shadow.replace(/\.3\)/g, '.2)').replace(/\.15\)/g, '.1)'));
          c.style.setProperty('--tint-amt', dark ? String(lv.tint) : '0');
          c.replaceChildren(document.createTextNode(`L${lv.n}`), element('small', '', `${(lv.tint * 100).toFixed(0)}% tint`));
        });
      }
      slider.addEventListener('input', render);
      toggle.addEventListener('click', () => {
        dark = !dark;
        stage.dataset.theme = dark ? 'dark' : 'light';
        toggle.textContent = dark ? '切换为浅色模式' : '切换为深色模式';
        render();
      });
      render();
      return {
        replay() { slider.value = String((slider.valueAsNumber + 1) % 6); render(); },
      };
    },
  },
} satisfies DemoDefinition;
