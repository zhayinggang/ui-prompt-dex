import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';

export default {
  id: 'touch-illumination',
  categoryId: 'liquid-glass',
  name: '触控点邻域白光传导',
  nameEn: 'Touch-Point Neighborhood Illumination',
  order: 22,
  summary: '手指或指针按压玻璃控件组中的某一项时，触点中心泛起柔和中性白光，并穿过共享光场照亮紧邻玻璃按钮的靠近侧边沿。',
  explanation: '像一排并排摆在暗桌上的磨砂水晶键：你按下中间那一颗时，它自己亮起温润白光，连带左右两颗邻居靠近它的那条边也被微微照亮。',
  tags: ['触控点亮', '邻域白光传导', 'Touch Illumination', 'GlassEffectContainer', '光场共享', '高光扩散', 'iOS 26'],
  references: {
    web: { keyword: 'Shared pointer coordinates (--tx, --ty) across sibling glass buttons + radial-gradient border' },
    flutter: { keyword: 'Listener(onPointerMove) + ShaderMask radial highlight across Row' },
    swiftui: { keyword: 'GlassEffectContainer + .glassEffect(.regular.interactive())' },
    compose: { keyword: 'pointerInput + Brush.radialGradient(center = touchOffset) shared across siblings' },
  },
  prompt: {
    requirements: [
      '外层容器统一监听指针坐标（clientX / clientY），计算相对于每个子玻璃按钮局部左上角的偏移量 (--lx, --ly)，驱动按钮内部与边框的径向白光遮罩。',
      '严格采用纯净中性白光 rgba(255, 255, 255, 0.28–0.48) 衰减半径 110–140px，严禁彩色跑马灯式霓虹边框。',
      '按下（pointerdown）时局部光强提升并伴随微弱内凹缩放 scale(0.97)，抬起或移出后在 260 ms 内柔和消散。',
    ],
    acceptance: [
      '悬停或按住任意一颗玻璃键时，紧邻左右按键靠近触点的一侧边框同步泛起柔和白光。',
      '移开指针或开启减少动态效果后，无残留高亮斑块。',
    ],
  },
  preview: {
    hint: '在四颗并排玻璃按键上滑动或按住不放，观察柔和中性白光向相邻按键边框传导的效果。',
    styles: `
      .till-stage {
        display: grid; place-items: center; width: min(100%, 23rem); height: 11.5rem;
        border-radius: var(--radius-lg); border: 1px solid var(--stage-rule);
        background: #18181b;
      }
      .till-group {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px;
        width: min(92%, 20.5rem); padding: 10px;
      }
      .till-btn {
        --lx: -200px; --ly: -200px; --boost: 0;
        position: relative; min-height: 3.5rem; border-radius: 14px; border: 1px solid rgba(255, 255, 255, 0.14);
        background:
          radial-gradient(95px circle at var(--lx) var(--ly), rgba(255, 255, 255, calc(0.18 + var(--boost) * 0.22)), transparent 70%),
          rgba(39, 39, 42, 0.65);
        backdrop-filter: blur(14px);
        color: #f4f4f5; font-size: 0.8125rem; font-weight: 650;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18);
        transition: transform 160ms ease, border-color 180ms ease;
        overflow: hidden;
      }
      .till-btn::after {
        content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none;
        background: radial-gradient(110px circle at var(--lx) var(--ly), rgba(255, 255, 255, 0.72), transparent 68%);
        -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
        -webkit-mask-composite: xor;
        mask-composite: exclude;
      }
      .till-btn:active { transform: scale(0.96); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'till-stage');
      const group = element('div', 'till-group');
      const names = ['降噪', '通透', '空间', '自适应'];
      const buttons = names.map((label) => {
        const b = element('button', 'till-btn', label);
        b.type = 'button';
        group.append(b);
        return b;
      });
      stage.append(group);
      const caption = element('p', 'demo-caption', '共享白光场已就绪 · 在按键间移动或按压体验传导');
      caption.setAttribute('aria-live', 'polite');
      stack.append(stage, caption);
      host.append(stack);

      let raf = 0;

      function lightAt(clientX: number, clientY: number, pressed: boolean): void {
        for (const btn of buttons) {
          const r = btn.getBoundingClientRect();
          btn.style.setProperty('--lx', `${(clientX - r.left).toFixed(1)}px`);
          btn.style.setProperty('--ly', `${(clientY - r.top).toFixed(1)}px`);
          btn.style.setProperty('--boost', pressed ? '1' : '0');
        }
      }

      function clearLight(): void {
        for (const btn of buttons) {
          btn.style.setProperty('--lx', '-200px');
          btn.style.setProperty('--ly', '-200px');
          btn.style.setProperty('--boost', '0');
        }
      }

      group.addEventListener('pointermove', (e) => lightAt(e.clientX, e.clientY, e.buttons > 0));
      group.addEventListener('pointerdown', (e) => lightAt(e.clientX, e.clientY, true));
      group.addEventListener('pointerup', (e) => lightAt(e.clientX, e.clientY, false));
      group.addEventListener('pointerleave', clearLight);
      buttons.forEach((btn, i) => {
        btn.addEventListener('click', () => {
          caption.textContent = `已点选「${names[i] ?? ''}」· 邻近玻璃边沿同步泛光`;
        });
      });

      return {
        replay() {
          cancelAnimationFrame(raf);
          const r = group.getBoundingClientRect();
          const t0 = performance.now();
          function sweep(now: number): void {
            const p = Math.min(1, (now - t0) / 850);
            lightAt(r.left + r.width * p, r.top + r.height * 0.5, true);
            if (p < 1) raf = requestAnimationFrame(sweep);
            else clearLight();
          }
          raf = requestAnimationFrame(sweep);
        },
        destroy() { cancelAnimationFrame(raf); },
      };
    },
  },
} satisfies DemoDefinition;
