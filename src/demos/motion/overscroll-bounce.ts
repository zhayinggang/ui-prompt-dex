import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'overscroll-bounce',
  categoryId: 'motion',
  name: '越界阻尼回弹',
  nameEn: 'Overscroll Damping & Bounce',
  order: 65,
  summary: '内容拖过边界时位移按阻尼递减（越拉越难拉），松手后以弹簧曲线回弹到边界。',
  explanation: '像拉一根橡皮筋：刚拉很轻松，越拉越费劲，一松手它自己“啵”地弹回原位。',
  tags: ['越界回弹', 'Overscroll', '橡皮筋', 'Rubber Band', '阻尼', 'Bounce', 'Stretch Overscroll'],
  references: {
    web: { keyword: 'overscroll-behavior · pointer drag with rubber-band formula · spring rAF' },
    flutter: { keyword: 'BouncingScrollPhysics · StretchingOverscrollIndicator (Android 12+)' },
    swiftui: { keyword: 'ScrollView bounces by default · .scrollBounceBehavior(.basedOnSize)' },
    compose: { keyword: 'OverscrollEffect · rememberOverscrollEffect() · Modifier.overscroll' },
  },
  prompt: {
    requirements: [
      '越界位移使用阻尼公式 y = limit × (1 - 1 / (dx / limit × c + 1))（c≈0.55，limit 取容器高度 35%），保证位移单调增长但趋于上限。',
      '松手后用弹簧（stiffness 220、damping ratio 0.8）将位移回归 0，期间若用户再次按下则打断动画并以当前位移接管。',
      '触控平台可采用拉伸（Stretch）代替整体位移；prefers-reduced-motion 下禁用回弹，位移立即归零。',
    ],
    acceptance: [
      '连续向下拖动 300px 时，实际位移明显小于 300px 且趋于饱和。',
      '松手后内容平滑回弹且无抖动残留，再次按下可立即接管。',
    ],
  },
  preview: {
    hint: '在列表上向下或向上拖动并松手，观察阻尼与回弹；也可点击「模拟下拉」。',
    styles: `
      .ob-view { position: relative; width: min(100%, 20rem); height: 13rem; overflow: hidden; border-radius: var(--radius-lg); border: 1px solid var(--stage-rule); background: #09090b; touch-action: none; cursor: grab; user-select: none; }
      .ob-list { display: grid; gap: 8px; padding: 12px; will-change: transform; }
      .ob-item { padding: 10px 12px; border-radius: 10px; background: #27272a; color: #f4f4f5; font-size: .8125rem; border: 1px solid rgba(255,255,255,.08); }
      .ob-gauge { position: absolute; right: 8px; top: 8px; padding: 2px 8px; border-radius: 999px; background: rgba(250,250,249,.12); color: #e4e4e7; font: .6875rem var(--app-mono); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const view = element('div', 'ob-view');
      const list = element('div', 'ob-list');
      for (let i = 1; i <= 3; i++) list.append(element('div', 'ob-item', `列表项 ${i} · 拖过边界试试`));
      const gauge = element('div', 'ob-gauge', '位移 0px');
      view.append(list, gauge);
      const sim = button('模拟下拉', 'demo-control demo-control-light', 'down');
      stack.append(view, sim);
      host.append(stack);

      const limit = 130;
      let offset = 0;
      let velocity = 0;
      let raf = 0;
      let startY = 0;
      let dragging = false;

      const damp = (d: number) => Math.sign(d) * limit * (1 - 1 / ((Math.abs(d) / limit) * 0.55 + 1));
      function set(y: number): void {
        offset = y;
        list.style.transform = `translateY(${y.toFixed(1)}px)`;
        gauge.textContent = `位移 ${Math.round(y)}px`;
      }
      function spring(): void {
        cancelAnimationFrame(raf);
        if (!motionEnabled()) { set(0); return; }
        let last = performance.now();
        const step = (now: number) => {
          const dt = Math.min(0.032, (now - last) / 1000);
          last = now;
          const force = -220 * offset - 2 * 0.8 * Math.sqrt(220) * velocity;
          velocity += force * dt;
          set(offset + velocity * dt);
          if (Math.abs(offset) > 0.2 || Math.abs(velocity) > 2) raf = requestAnimationFrame(step);
          else { velocity = 0; set(0); }
        };
        raf = requestAnimationFrame(step);
      }
      view.addEventListener('pointerdown', (e) => {
        cancelAnimationFrame(raf);
        dragging = true;
        view.setPointerCapture(e.pointerId);
        startY = e.clientY;
        velocity = 0;
      });
      view.addEventListener('pointermove', (e) => { if (dragging) set(damp(e.clientY - startY)); });
      const end = () => { if (!dragging) return; dragging = false; spring(); };
      view.addEventListener('pointerup', end);
      view.addEventListener('pointercancel', end);
      sim.addEventListener('click', () => { set(damp(260)); spring(); });
      return {
        replay() { set(damp(260)); spring(); },
        destroy() { cancelAnimationFrame(raf); },
      };
    },
  },
} satisfies DemoDefinition;
