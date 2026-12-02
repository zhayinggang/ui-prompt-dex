import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element, setButtonLabel } from '../../ui/dom';

export default {
  id: 'vinyl-player',
  categoryId: 'music-ktv',
  name: '黑胶唱片旋转与唱针抬落',
  nameEn: 'Vinyl Disc & Tonearm',
  order: 30,
  summary: '播放音乐时唱针平滑落盘、黑胶唱片匀速旋转并点亮暖调氛围微光，暂停时原地定格当前旋转角度绝不跳回 0°。',
  explanation: '像真实的老式黑胶唱机，按下播放唱针轻轻搭上盘面、唱片开始转动，按下暂停则就地停住，下次接着这个角度继续转。',
  tags: ['黑胶唱片', '唱针抬落', 'vinyl', '音乐播放器', '暂停保持角度', '网易云黑胶', 'animation-play-state'],
  references: {
    web: { keyword: 'animation-play-state: running | paused · transform-origin (tonearm pivot)' },
    flutter: { keyword: 'AnimationController.repeat() / .stop(canceled: false) · RotationTransition' },
    swiftui: { keyword: 'TimelineView / PhaseAnimator · Angle accumulation on pause' },
    compose: { keyword: 'Animatable(currentRotation) + animateTo(LinearEasing) · graphicsLayer(rotationZ)' },
  },
  prompt: {
    requirements: [
      '使用 CSS animation-play-state: running / paused（或客户端持久累加旋转角）驱动黑胶盘面 14–18 s/圈匀速旋转，确保暂停瞬间定格当前角度而不重置回 0°。',
      '唱针（tonearm）以右上角轴承中心为 transform-origin，在 340 ms 内以 cubic-bezier(0.2, 0.8, 0.2, 1) 在停靠角（-28°）与落盘角（12°）之间摆动。',
      '保持克制暖调氛围光晕与清晰同心黑胶沟槽纹理；在 prefers-reduced-motion 下停止盘面持续旋转，仅以唱针落盘位与按钮语义表达播放态。',
    ],
    acceptance: [
      '反复点击播放与暂停时，唱片从上次停住的角度无缝续转，无回弹跳帧。',
      '唱针旋转支点稳固不漂移，抬落姿态与播放状态严格同步。',
    ],
  },
  preview: {
    hint: '点击「播放唱片」观察唱针落盘、唱片旋转与暂停原地定格效果。',
    styles: `
      .vinyl-stage { position: relative; display: grid; place-items: center; width: 13.5rem; height: 11.5rem; }
      .vinyl-glow {
        position: absolute; width: 9.5rem; height: 9.5rem; border-radius: 50%;
        background: radial-gradient(circle, rgba(217, 119, 6, 0.36), transparent 70%);
        opacity: 0.22; transform: scale(0.92); transition: opacity 400ms ease, transform 400ms ease;
      }
      .vinyl-stage[data-playing="true"] .vinyl-glow { opacity: 0.85; transform: scale(1.1); }
      .vinyl-disc {
        position: relative; display: grid; place-items: center; width: 9.25rem; height: 9.25rem;
        border-radius: 50%; border: 1.5px solid rgba(255, 255, 255, 0.16);
        background:
          repeating-radial-gradient(circle at center, #141417 0 3px, #232329 3px 4px),
          #09090b;
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.55);
        animation: vinyl-spin 14s linear infinite paused;
      }
      .vinyl-stage[data-playing="true"] .vinyl-disc { animation-play-state: running; }
      @keyframes vinyl-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      @media (prefers-reduced-motion: reduce) { .vinyl-disc { animation: none; } }
      .vinyl-cover { width: 4.5rem; height: 4.5rem; border-radius: 50%; object-fit: cover; border: 2px solid #18181b; }
      .vinyl-pin { position: absolute; width: 0.625rem; height: 0.625rem; border-radius: 50%; background: #f8fafc; border: 2px solid #18181b; }
      .vinyl-arm {
        position: absolute; top: 0.5rem; right: 1rem; width: 0.3125rem; height: 5.5rem;
        border-radius: 999px; background: linear-gradient(180deg, #e4e4e7, #a1a1aa);
        transform-origin: top center; transform: rotate(-28deg);
        transition: transform 360ms cubic-bezier(0.2, 0.8, 0.2, 1);
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.45);
      }
      .vinyl-arm::before {
        content: ""; position: absolute; top: -0.375rem; left: 50%; transform: translateX(-50%);
        width: 1rem; height: 1rem; border-radius: 50%; background: #f4f4f5; border: 2px solid #52525b;
      }
      .vinyl-arm::after {
        content: ""; position: absolute; bottom: -0.25rem; left: 50%; transform: translateX(-50%);
        width: 0.625rem; height: 0.875rem; border-radius: 0.2rem; background: #d97706;
      }
      .vinyl-stage[data-playing="true"] .vinyl-arm { transform: rotate(12deg); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'vinyl-stage');
      stage.setAttribute('aria-hidden', 'true');
      const disc = element('div', 'vinyl-disc');
      const cover = element('img', 'vinyl-cover');
      cover.src = canyon;
      cover.alt = '';
      disc.append(cover, element('span', 'vinyl-pin'));
      stage.append(element('div', 'vinyl-glow'), disc, element('div', 'vinyl-arm'));

      const toggle = button('播放唱片', 'demo-control demo-control-light', 'play');
      const status = element('p', 'demo-caption', '唱针已抬起 · 当前暂停');
      status.setAttribute('aria-live', 'polite');
      stack.append(stage, toggle, status);
      host.append(stack);

      let playing = false;

      function setPlaying(next: boolean): void {
        playing = next;
        stage.dataset.playing = String(playing);
        setButtonLabel(toggle, playing ? '暂停唱片' : '播放唱片', playing ? 'pause' : 'play');
        status.textContent = playing ? '唱针已落盘 · 正在匀速播放' : '唱针已抬起 · 定格在当前角度';
      }

      toggle.addEventListener('click', () => setPlaying(!playing));
      return {
        replay() { setPlaying(!playing); },
      };
    },
  },
} satisfies DemoDefinition;
