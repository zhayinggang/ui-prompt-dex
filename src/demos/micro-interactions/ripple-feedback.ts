import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'ripple-feedback',
  categoryId: 'micro-interactions',
  name: '水波纹点击反馈',
  nameEn: 'Ripple Touch Feedback',
  order: 5,
  summary: '点击位置生成一圈从触点扩散的半透明圆形波纹，扩散至覆盖整个控件后淡出，确认触摸已被接收。',
  explanation: '像往水面轻点一下，涟漪从你点的地方一圈圈散开，告诉你“我收到了”。',
  tags: ['水波纹', 'Ripple', 'Material Ink', '点击反馈', 'InkWell', '触点扩散', 'touch feedback'],
  references: {
    web: { keyword: 'pointerdown 坐标 + span scale 动画 · overflow: hidden · @property' },
    flutter: { keyword: 'InkWell / InkResponse · Material splashFactory: InkRipple.splashFactory' },
    swiftui: { keyword: 'ButtonStyle + DragGesture(minimumDistance: 0) · Circle().scaleEffect' },
    compose: { keyword: 'Modifier.clickable(indication = ripple()) · rememberRipple' },
  },
  prompt: {
    requirements: [
      'pointerdown 时在触点创建圆形层，直径取控件对角线的 2 倍，transform scale(0→1) 与 opacity(0.32→0) 同步，时长 450–600 ms，缓动 cubic-bezier(0.2, 0, 0, 1)；容器设置 overflow: hidden 与自身圆角一致。',
      '键盘激活（Enter / Space）时从控件中心发出波纹；按住期间保持第一阶段扩散，抬起后再淡出。',
      '波纹节点动画结束立即移除；波纹颜色取前景色 12%–16% 不透明度，prefers-reduced-motion 下改为静态高亮 120 ms。',
    ],
    acceptance: [
      '点击控件不同位置，波纹起点与指针位置一致并被控件圆角裁切。',
      '快速连点不会堆积残留节点，键盘回车同样有反馈。',
    ],
  },
  preview: {
    hint: '点击或用键盘激活下方控件，观察波纹从触点扩散。',
    styles: `
      .rp-wrap { display: grid; gap: 14px; justify-items: center; width: min(100%, 20rem); }
      .rp-surface { position: relative; overflow: hidden; border: 0; border-radius: 14px; padding: 0 22px; min-height: 3.5rem; width: 100%; font-weight: 650; font-size: .875rem; cursor: pointer; isolation: isolate; }
      .rp-dark { background: #3f3f46; color: #fafaf9; }
      .rp-light { background: #fafaf9; color: #18181b; }
      .rp-wave { position: absolute; border-radius: 50%; background: currentColor; opacity: .3; pointer-events: none; transform: scale(0); z-index: -1; }
      .rp-card { position: relative; overflow: hidden; width: 100%; padding: 14px; border-radius: 16px; background: #27272a; color: #f4f4f5; text-align: left; border: 1px solid rgba(255,255,255,.1); cursor: pointer; }
      .rp-card small { color: #a1a1aa; display: block; margin-top: 2px; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const wrap = element('div', 'rp-wrap');
      const a = element('button', 'rp-surface rp-dark', '深色按钮 · 点击任意位置');
      const b = element('button', 'rp-surface rp-light', '浅色按钮 · 键盘 Enter 从中心扩散');
      const c = element('button', 'rp-card');
      c.append(element('strong', '', '可点击卡片'), element('small', '', '大面积控件的波纹覆盖整张卡片'));
      for (const t of [a, b, c]) t.type = 'button';
      wrap.append(a, b, c);
      const caption = element('p', 'demo-caption', '已触发波纹 0 次');
      caption.setAttribute('aria-live', 'polite');
      stack.append(wrap, caption);
      host.append(stack);

      let count = 0;
      const anims = new Set<Animation>();
      function ripple(target: HTMLElement, x: number, y: number): void {
        count += 1;
        caption.textContent = `已触发波纹 ${count} 次`;
        if (!motionEnabled()) return;
        const r = target.getBoundingClientRect();
        const size = Math.hypot(r.width, r.height) * 2;
        const wave = element('span', 'rp-wave');
        wave.style.width = wave.style.height = `${size}px`;
        wave.style.left = `${x - size / 2}px`;
        wave.style.top = `${y - size / 2}px`;
        target.append(wave);
        const anim = wave.animate(
          [{ transform: 'scale(0)', opacity: 0.32 }, { transform: 'scale(1)', opacity: 0 }],
          { duration: 520, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
        );
        anims.add(anim);
        anim.onfinish = () => { anims.delete(anim); wave.remove(); };
      }
      for (const t of [a, b, c]) {
        t.addEventListener('pointerdown', (e) => {
          const r = t.getBoundingClientRect();
          ripple(t, e.clientX - r.left, e.clientY - r.top);
        });
        t.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') ripple(t, t.clientWidth / 2, t.clientHeight / 2);
        });
      }
      return {
        replay() { ripple(a, a.clientWidth * (0.2 + Math.random() * 0.6), a.clientHeight / 2); },
        destroy() { anims.forEach((x) => x.cancel()); anims.clear(); },
      };
    },
  },
} satisfies DemoDefinition;
