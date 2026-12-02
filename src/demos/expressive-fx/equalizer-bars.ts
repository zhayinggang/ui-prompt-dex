import type { DemoDefinition } from '../../core/types';
import { button, element, setButtonLabel } from '../../ui/dom';

export default {
  id: 'equalizer-bars',
  categoryId: 'expressive-fx',
  name: '声波律动均衡器竖条',
  nameEn: 'Equalizer Bars',
  order: 35,
  summary: '一组竖条以各自不同的周期和相位上下起伏，用于表示“正在播放 / 正在录音”，暂停时回落并保持静止。',
  explanation: '像音响面板上的跳动灯柱：音乐一响，每一根柱子随机地一高一低；音乐停了，柱子就乖乖落到底。',
  tags: ['均衡器', 'Equalizer', '声波竖条', '播放中指示', 'audio bars', '音乐律动', 'now playing'],
  references: {
    web: { keyword: 'CSS keyframes scaleY + animation-delay/duration 随机 · animation-play-state' },
    flutter: { keyword: 'AnimatedContainer / TweenAnimationBuilder 高度 · audio_waveforms' },
    swiftui: { keyword: 'PhaseAnimator · TimelineView · Image(systemName: "waveform").symbolEffect(.variableColor)' },
    compose: { keyword: 'rememberInfiniteTransition().animateFloat(infiniteRepeatable(reverse))' },
  },
  prompt: {
    requirements: [
      '使用 5–7 根圆角竖条，transform: scaleY() 在 0.2–1.0 之间往复（transform-origin: bottom），每根设置不同时长（0.7–1.3 s）与负延迟，避免整齐划一的机械感。',
      '暂停时通过 animation-play-state: paused 并在 200 ms 内过渡到 scaleY(0.2) 的静止形态；播放中保持低对比单色，不使用闪烁彩色。',
      '该指示仅作装饰，需标注 aria-hidden 并由相邻文本表达“正在播放”；prefers-reduced-motion 下改为静态三档高度。',
    ],
    acceptance: [
      '各竖条节奏明显不同步，切换播放/暂停时无跳变。',
      '组件卸载或暂停后不再有持续动画占用主线程。',
    ],
  },
  preview: {
    hint: '点击「播放 / 暂停」切换律动，滑动条调整速度。',
    styles: `
      .eq-card { display: grid; gap: 12px; justify-items: center; width: min(100%, 19rem); padding: var(--space-5); border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); color: #f4f4f5; }
      .eq-bars { display: flex; align-items: flex-end; gap: 6px; height: 64px; }
      .eq-bar { width: 9px; height: 100%; border-radius: 5px; background: #e7e5e4; transform-origin: bottom; transform: scaleY(.2); transition: transform 200ms ease-out; animation: eq-bounce var(--dur, 1s) ease-in-out infinite alternate var(--delay, 0s) paused; }
      .eq-card[data-play="true"] .eq-bar { animation-play-state: running; }
      @keyframes eq-bounce { from { transform: scaleY(.2); } to { transform: scaleY(var(--peak, 1)); } }
      @media (prefers-reduced-motion: reduce) { .eq-bar { animation: none; } .eq-card[data-play="true"] .eq-bar:nth-child(odd) { transform: scaleY(.9); } .eq-card[data-play="true"] .eq-bar:nth-child(even) { transform: scaleY(.5); } }
      .eq-speed { display: flex; gap: 8px; align-items: center; font-size: .75rem; color: #a1a1aa; width: 100%; }
      .eq-speed input { flex: 1; accent-color: #f4f4f5; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'eq-card');
      card.dataset.play = 'false';
      const bars = element('div', 'eq-bars');
      bars.setAttribute('aria-hidden', 'true');
      const dur = [0.9, 1.15, 0.75, 1.3, 0.85, 1.05, 0.7];
      const peak = [1, 0.7, 0.9, 0.6, 1, 0.8, 0.55];
      dur.forEach((d, i) => {
        const b = element('span', 'eq-bar');
        b.style.setProperty('--dur', `${d}s`);
        b.style.setProperty('--delay', `-${(i * 0.23).toFixed(2)}s`);
        b.style.setProperty('--peak', String(peak[i]));
        bars.append(b);
      });
      const toggle = button('播放', 'demo-control demo-control-light', 'play');
      const speed = element('label', 'eq-speed');
      const speedText = element('span', '', '速度 1.0×');
      const slider = element('input');
      slider.type = 'range'; slider.min = '0.5'; slider.max = '2'; slider.step = '0.1'; slider.value = '1';
      slider.setAttribute('aria-label', '律动速度');
      speed.append(speedText, slider);
      const status = element('p', 'demo-caption', '已暂停');
      status.setAttribute('aria-live', 'polite');
      card.append(bars, toggle, speed, status);
      stack.append(card);
      host.append(stack);

      let playing = false;
      function sync(): void {
        card.dataset.play = String(playing);
        setButtonLabel(toggle, playing ? '暂停' : '播放', playing ? 'pause' : 'play');
        status.textContent = playing ? '正在播放' : '已暂停';
      }
      slider.addEventListener('input', () => {
        const s = slider.valueAsNumber;
        speedText.textContent = `速度 ${s.toFixed(1)}×`;
        bars.querySelectorAll<HTMLElement>('.eq-bar').forEach((b, i) => b.style.setProperty('--dur', `${((dur[i] ?? 1) / s).toFixed(2)}s`));
      });
      toggle.addEventListener('click', () => { playing = !playing; sync(); });
      return { replay() { playing = !playing; sync(); } };
    },
  },
} satisfies DemoDefinition;
