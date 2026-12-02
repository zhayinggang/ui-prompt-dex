import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

const states = ['Idle', 'Hover', 'Press', 'Success'] as const;
const faces: Record<(typeof states)[number], { eyes: string; mouth: string; bg: string }> = {
  Idle: { eyes: '• •', mouth: '—', bg: '#52525b' },
  Hover: { eyes: '◉ ◉', mouth: '◡', bg: '#57534e' },
  Press: { eyes: '> <', mouth: '▃', bg: '#44403c' },
  Success: { eyes: '^ ^', mouth: '◡', bg: '#3f6b58' },
};

export default {
  id: 'lottie-rive-guide',
  categoryId: 'expressive-fx',
  name: 'Lottie 与 Rive 状态机矢量动效选型',
  nameEn: 'Lottie vs Rive Vector Animation',
  order: 85,
  summary: '对比「线性时间轴回放（Lottie）」与「输入驱动状态机（Rive）」两类矢量动效：前者适合一次性插画/图标，后者适合需随交互实时响应的角色与控件。',
  explanation: '像看电影和玩游戏的差别：Lottie 是一段做好的短片，只能播放、暂停、拖进度；Rive 更像带遥控器的角色，你按哪个键它就进入哪个动作。',
  tags: ['Lottie', 'Rive', '矢量动画', '状态机', 'State Machine', 'After Effects', '动效选型'],
  references: {
    web: { keyword: 'lottie-web / @lottiefiles/dotlottie-web · @rive-app/canvas (StateMachine inputs)' },
    flutter: { keyword: 'lottie 包 · rive 包 (StateMachineController, SMIInput)' },
    swiftui: { keyword: 'lottie-ios (LottieView) · RiveRuntime (RiveViewModel)' },
    compose: { keyword: 'lottie-compose (rememberLottieComposition) · rive-android (RiveAnimationView)' },
  },
  prompt: {
    requirements: [
      '选型准则：一次性/循环、无需响应用户输入的动画（加载、空状态插画、成功对勾）选 Lottie（dotLottie 压缩，单文件 < 50KB）；需要按钮悬停/按下/成功等多状态切换、吸附手势或数据驱动参数的选 Rive 状态机。',
      'Lottie 播放器需暴露 play / pause / seek(progress) / setSpeed，并按可见性（IntersectionObserver）暂停离屏动画；Rive 通过命名输入（Trigger / Boolean / Number）驱动状态，禁止在业务代码中硬编码时间点。',
      '为两类资源提供静态降级图（prefers-reduced-motion 或加载失败时显示最后一帧），并限制同屏同时运行的动画实例数（≤ 3）以控制 CPU/GPU 占用。',
    ],
    acceptance: [
      '拖动 Lottie 进度条时画面与进度严格对应；Rive 状态按钮切换后表情/颜色即时变化。',
      '离屏或减少动态效果时动画自动停止，且仍展示有意义的静态画面。',
    ],
  },
  preview: {
    hint: '在「Lottie 时间轴」标签拖动进度条；在「Rive 状态机」标签切换输入状态。',
    styles: `
      .lr-card { width: min(100%, 22rem); padding: var(--space-4); border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); color: #f4f4f5; display: grid; gap: 12px; }
      .lr-tabs { display: flex; gap: 6px; }
      .lr-tab { padding: 5px 12px; border-radius: 999px; border: 1px solid rgba(255,255,255,.16); background: transparent; color: #a1a1aa; font-size: .75rem; }
      .lr-tab[aria-pressed="true"] { background: #f4f4f5; color: #18181b; border-color: #f4f4f5; }
      .lr-stage { display: grid; place-items: center; height: 8rem; border-radius: 14px; background: #27272a; }
      .lr-check { width: 84px; height: 84px; }
      .lr-check circle { fill: none; stroke: #52525b; stroke-width: 6; }
      .lr-check path { fill: none; stroke: #bbf7d0; stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; }
      .lr-face { width: 96px; height: 96px; border-radius: 50%; display: grid; place-content: center; text-align: center; gap: 2px; transition: background-color 200ms, transform 200ms; font-size: 1.125rem; letter-spacing: 2px; }
      .lr-ctrl { display: flex; gap: 8px; align-items: center; font-size: .75rem; color: #a1a1aa; flex-wrap: wrap; }
      .lr-ctrl input { flex: 1; accent-color: #f4f4f5; min-width: 8rem; }
      .lr-state { padding: 5px 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,.16); background: #27272a; color: #e4e4e7; font-size: .75rem; }
      .lr-state[aria-pressed="true"] { background: #f4f4f5; color: #18181b; }
      .lr-note { font-size: .75rem; color: #a1a1aa; line-height: 1.5; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'lr-card');
      const tabs = element('div', 'lr-tabs');
      const tabL = button('Lottie 时间轴', 'lr-tab');
      const tabR = button('Rive 状态机', 'lr-tab');
      tabs.append(tabL, tabR);
      const stage = element('div', 'lr-stage');
      const lottieView = element('div');
      lottieView.innerHTML = '<svg class="lr-check" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40"/><path d="M30 52 L45 66 L72 36" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>';
      const path = lottieView.querySelector<SVGPathElement>('path');
      const riveView = element('div', 'lr-face');
      const eyes = element('span');
      const mouth = element('span');
      riveView.append(eyes, mouth);
      stage.append(lottieView, riveView);
      const lottieCtrl = element('label', 'lr-ctrl');
      const progText = element('span', '', '进度 0%');
      const slider = element('input');
      slider.type = 'range'; slider.min = '0'; slider.max = '100'; slider.value = '0';
      slider.setAttribute('aria-label', 'Lottie 播放进度');
      const playBtn = button('播放', 'lr-state');
      lottieCtrl.append(progText, slider);
      const riveCtrl = element('div', 'lr-ctrl');
      const stateBtns = states.map((s) => {
        const b = button(s, 'lr-state');
        b.addEventListener('click', () => setState(s));
        riveCtrl.append(b);
        return b;
      });
      const note = element('p', 'lr-note');
      card.append(tabs, stage, lottieCtrl, playBtn, riveCtrl, note);
      stack.append(card);
      host.append(stack);

      let mode: 'lottie' | 'rive' = 'lottie';
      let raf = 0;
      let state: (typeof states)[number] = 'Idle';
      function setProgress(p: number): void {
        slider.value = String(Math.round(p));
        progText.textContent = `进度 ${Math.round(p)}%`;
        path?.setAttribute('stroke-dashoffset', String(100 - p));
      }
      function setState(s: (typeof states)[number]): void {
        state = s;
        const f = faces[s];
        eyes.textContent = f.eyes;
        mouth.textContent = f.mouth;
        riveView.style.background = f.bg;
        riveView.style.transform = s === 'Press' ? 'scale(.92)' : s === 'Success' ? 'scale(1.06)' : 'scale(1)';
        stateBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(states[i] === s)));
        note.textContent = `Rive 输入：state = "${s}" → 状态机即时过渡，无需知道时间点。`;
      }
      function setMode(m: 'lottie' | 'rive'): void {
        mode = m;
        cancelAnimationFrame(raf);
        lottieView.hidden = m !== 'lottie';
        riveView.hidden = m !== 'rive';
        lottieCtrl.hidden = m !== 'lottie';
        playBtn.hidden = m !== 'lottie';
        riveCtrl.hidden = m !== 'rive';
        tabL.setAttribute('aria-pressed', String(m === 'lottie'));
        tabR.setAttribute('aria-pressed', String(m === 'rive'));
        if (m === 'lottie') note.textContent = 'Lottie：线性时间轴，适合一次性插画/图标；可 play / pause / seek。';
        else setState(state);
      }
      function playLottie(): void {
        cancelAnimationFrame(raf);
        const t0 = performance.now();
        const from = Number(slider.value) >= 100 ? 0 : Number(slider.value);
        const step = (now: number) => {
          const p = Math.min(100, from + ((now - t0) / 900) * 100);
          setProgress(p);
          if (p < 100) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      }
      slider.addEventListener('input', () => { cancelAnimationFrame(raf); setProgress(slider.valueAsNumber); });
      playBtn.addEventListener('click', playLottie);
      tabL.addEventListener('click', () => setMode('lottie'));
      tabR.addEventListener('click', () => setMode('rive'));
      setMode('lottie');
      return {
        replay() {
          if (mode === 'lottie') playLottie();
          else setState(states[(states.indexOf(state) + 1) % states.length] ?? 'Idle');
        },
        destroy() { cancelAnimationFrame(raf); },
      };
    },
  },
} satisfies DemoDefinition;
