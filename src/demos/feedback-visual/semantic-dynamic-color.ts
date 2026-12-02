import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

const seeds = [
  { name: '砂岩', seed: [166, 106, 74] },
  { name: '苔绿', seed: [88, 125, 104] },
  { name: '海蓝', seed: [84, 112, 148] },
  { name: '石墨', seed: [112, 112, 118] },
] as const;

function mix(a: readonly number[], b: readonly number[], t: number): string {
  return `rgb(${[0, 1, 2].map((i) => Math.round((a[i] ?? 0) * (1 - t) + (b[i] ?? 0) * t)).join(',')})`;
}

export default {
  id: 'semantic-dynamic-color',
  categoryId: 'feedback-visual',
  name: '语义化动态取色与深色模式适配',
  nameEn: 'Semantic Dynamic Color & Dark Mode',
  order: 50,
  summary: '由一个种子色派生出 primary / secondary / surface / on-surface 等语义角色，组件只引用角色名，深浅色模式切换时整套角色同步映射。',
  explanation: '像给界面换皮肤：设计师只选一个主色，系统自动算出一整套按钮色、背景色、文字色；切到深色模式时同一批名字（比如“主色”）自动换成适合暗背景的值。',
  tags: ['动态取色', 'Dynamic Color', '语义色', 'Design Tokens', '深色模式', 'Dark Mode', 'Material You'],
  references: {
    web: { keyword: 'CSS custom properties 语义 token · color-mix() · @media (prefers-color-scheme) · light-dark()' },
    flutter: { keyword: 'ColorScheme.fromSeed(seedColor, brightness) · DynamicColorBuilder (dynamic_color)' },
    swiftui: { keyword: 'Color("Primary") Asset Catalog 浅/深变体 · @Environment(\\.colorScheme) · .tint' },
    compose: { keyword: 'dynamicLightColorScheme / dynamicDarkColorScheme (Android 12+) · MaterialTheme.colorScheme.primary' },
  },
  prompt: {
    requirements: [
      '定义语义角色而非具体色值：primary / on-primary / primary-container / secondary / surface / surface-container / on-surface / on-surface-variant / outline / error；组件样式只允许引用角色（var(--c-primary)），禁止硬编码十六进制。',
      '深色模式映射：primary 提亮（HCT tone 80）、container 压暗（tone 30）、surface 取近黑中性（tone 6–10）、on-surface 取高亮灰（tone 90）；浅色相反（primary tone 40、surface tone 98）；所有 on-* 与其底色对比度 ≥ 4.5:1（大字 ≥ 3:1）。',
      '提供种子色切换与系统 / 浅 / 深三态主题开关（持久化到存储，并在首屏前应用以避免闪烁）；切换时 200 ms 过渡背景与文字色；图片与插画在深色模式下降低 10–20% 亮度。',
    ],
    acceptance: [
      '更换种子色后按钮、标签、强调元素同步变色，且深浅模式下文字对比度均达标。',
      '刷新页面后保持上次选择的主题，首屏无白闪。',
    ],
  },
  preview: {
    hint: '点击色块切换种子色，点击按钮切换浅 / 深色模式，观察语义角色同步映射。',
    styles: `
      .dc-card { width: min(100%, 22rem); padding: 16px; border-radius: var(--radius-lg); border: 1px solid var(--stage-rule); background: var(--c-surface); color: var(--c-on-surface); display: grid; gap: 14px; transition: background 200ms, color 200ms; }
      .dc-seeds { display: flex; gap: 8px; }
      .dc-seed { width: 28px; height: 28px; border-radius: 50%; border: 2px solid transparent; padding: 0; }
      .dc-seed[aria-pressed="true"] { border-color: var(--c-on-surface); }
      .dc-panel { padding: 14px; border-radius: 14px; background: var(--c-container); color: var(--c-on-container); display: grid; gap: 8px; transition: background 200ms, color 200ms; }
      .dc-panel p { margin: 0; font-size: .8125rem; line-height: 1.5; }
      .dc-btns { display: flex; gap: 8px; }
      .dc-btn { padding: 8px 16px; border-radius: 999px; border: 0; font-size: .8125rem; font-weight: 700; background: var(--c-primary); color: var(--c-on-primary); }
      .dc-btn-o { background: transparent; color: var(--c-primary); border: 1px solid var(--c-outline); }
      .dc-roles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; font: .5625rem var(--app-mono); }
      .dc-role { height: 2.25rem; border-radius: 8px; display: grid; place-items: end start; padding: 3px 5px; border: 1px solid var(--c-outline); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'dc-card');
      const seeds$ = element('div', 'dc-seeds');
      const panel = element('div', 'dc-panel');
      panel.append(element('strong', '', '语义角色预览'), element('p', '', '组件只引用 primary / container / surface 等角色名，不写死色值。'));
      const btns = element('div', 'dc-btns');
      btns.append(element('button', 'dc-btn', '主要操作'), element('button', 'dc-btn dc-btn-o', '次要操作'));
      (btns.children[0] as HTMLButtonElement).type = 'button';
      (btns.children[1] as HTMLButtonElement).type = 'button';
      panel.append(btns);
      const roles = element('div', 'dc-roles');
      const roleDefs: [string, string, string][] = [['primary', '--c-primary', '--c-on-primary'], ['container', '--c-container', '--c-on-container'], ['surface', '--c-surface', '--c-on-surface'], ['outline', '--c-outline', '--c-on-surface']];
      for (const [n, bg, fg] of roleDefs) {
        const r = element('div', 'dc-role', n);
        r.style.background = `var(${bg})`; r.style.color = `var(${fg})`;
        roles.append(r);
      }
      card.append(seeds$, panel, roles);
      const toggle = button('切换为深色模式', 'demo-control demo-control-light');
      const status = element('p', 'demo-caption');
      stack.append(card, toggle, status);
      host.append(stack);

      let idx = 0;
      let dark = false;
      const seedBtns = seeds.map((s, i) => {
        const b = element('button', 'dc-seed');
        b.type = 'button';
        b.setAttribute('aria-label', `种子色 ${s.name}`);
        b.style.background = `rgb(${s.seed.join(',')})`;
        b.addEventListener('click', () => { idx = i; apply(); });
        seeds$.append(b);
        return b;
      });
      function apply(): void {
        const s = seeds[idx];
        if (!s) return;
        const seed = s.seed;
        const white = [255, 255, 255];
        const black = [16, 16, 18];
        const set = (k: string, v: string) => card.style.setProperty(k, v);
        if (dark) {
          set('--c-surface', 'rgb(20,20,22)'); set('--c-on-surface', 'rgb(235,235,236)');
          set('--c-primary', mix(seed, white, 0.55)); set('--c-on-primary', mix(seed, black, 0.8));
          set('--c-container', mix(seed, black, 0.62)); set('--c-on-container', mix(seed, white, 0.82));
          set('--c-outline', 'rgba(255,255,255,.2)');
        } else {
          set('--c-surface', 'rgb(250,250,249)'); set('--c-on-surface', 'rgb(28,28,30)');
          set('--c-primary', mix(seed, black, 0.25)); set('--c-on-primary', 'rgb(255,255,255)');
          set('--c-container', mix(seed, white, 0.8)); set('--c-on-container', mix(seed, black, 0.75));
          set('--c-outline', 'rgba(0,0,0,.2)');
        }
        seedBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === idx)));
        toggle.textContent = dark ? '切换为浅色模式' : '切换为深色模式';
        status.textContent = `种子色「${s.name}」· ${dark ? '深色' : '浅色'}映射（primary tone ${dark ? 80 : 40}）`;
      }
      toggle.addEventListener('click', () => { dark = !dark; apply(); });
      apply();
      return { replay() { idx = (idx + 1) % seeds.length; dark = !dark; apply(); } };
    },
  },
} satisfies DemoDefinition;
