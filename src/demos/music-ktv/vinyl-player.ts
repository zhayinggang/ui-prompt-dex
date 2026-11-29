import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element, setButtonLabel } from '../../ui/dom';

export default {
  id: 'vinyl-player',
  categoryId: 'music-ktv',
  name: '黑胶唱片旋转播放',
  nameEn: 'Vinyl Disc & Tonearm',
  order: 30,
  summary: '播放音乐时唱针平滑落盘、黑胶唱片匀速旋转并点亮氛围光晕，暂停时定格当前旋转角度不跳回原点。',
  explanation: '像真实的老式黑胶唱机，按下播放唱针轻轻搭上盘面、唱片开始转动，按下暂停则就地停住，下次接着这个角度继续转。',
  tags: ['黑胶', '唱片', 'vinyl', '播放器', 'music player', '唱针', '网易云', '氛围光晕'],
  prompt: {
    requirements: [
      '使用 CSS animation-play-state: running / paused 控制圆形封面与黑胶纹路匀速旋转（约 12–18 s/圈），确保暂停时停留在当前角度而不重置为 0°。',
      '唱针（tonearm）以右上角支点为 transform-origin，在 320–400 ms 内在停靠位（如 -24°）与播放落盘位（0°）之间平滑摆动，配合唱片背后柔和的封面氛围光晕。',
      '同步更新播放按钮文案与无障碍状态；在 prefers-reduced-motion 下保持封面静止，仅通过唱针位置与按钮状态表达播放中。',
    ],
    acceptance: [
      '反复点击播放与暂停时，唱片从上次停住的角度无缝续转，无瞬间回弹跳帧。',
      '唱针旋转支点准确，落盘与抬起状态与播放状态严格一致。',
    ],
  },
  preview: {
    hint: '点击「播放唱片」观察唱针落盘、唱片旋转与暂停定格效果。',
    styles: `
      .vinyl-stage { position: relative; display: grid; place-items: center; width: 13.5rem; height: 11.5rem; }
      .vinyl-glow {
        position: absolute; width: 9.5rem; height: 9.5rem; border-radius: 50%;
        background: radial-gradient(circle, rgba(99, 102, 241, 0.55), transparent 70%);
        opacity: 0.25; transform: scale(0.92); transition: opacity 400ms ease, transform 400ms ease;
      }
      .vinyl-stage[data-playing="true"] .vinyl-glow { opacity: 0.9; transform: scale(1.12); }
      .vinyl-disc {
        position: relative; display: grid; place-items: center; width: 9.25rem; height: 9.25rem;
        border-radius: 50%; border: 2px solid rgba(255, 255, 255, 0.14);
        background:
          repeating-radial-gradient(circle at center, #0f172a 0 3px, #1e293b 3px 4px),
          #020617;
        box-shadow: 0 14px 32px rgba(2, 6, 23, 0.55);
        animation: vinyl-spin 12s linear infinite paused;
      }
      .vinyl-stage[data-playing="true"] .vinyl-disc { animation-play-state: running; }
      @keyframes vinyl-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      @media (prefers-reduced-motion: reduce) { .vinyl-disc { animation: none; } }
      .vinyl-cover { width: 4.5rem; height: 4.5rem; border-radius: 50%; object-fit: cover; border: 2px solid #0f172a; }
      .vinyl-pin { position: absolute; width: 0.625rem; height: 0.625rem; border-radius: 50%; background: #f8fafc; border: 2px solid #0f172a; }
      .vinyl-arm {
        position: absolute; top: 0.5rem; right: 1rem; width: 0.375rem; height: 5.5rem;
        border-radius: 999px; background: linear-gradient(180deg, #e2e8f0, #94a3b8);
        transform-origin: top center; transform: rotate(-28deg);
        transition: transform 360ms cubic-bezier(0.2, 0.8, 0.2, 1);
        box-shadow: 0 4px 10px rgba(2, 6, 23, 0.45);
      }
      .vinyl-arm::before {
        content: ""; position: absolute; top: -0.375rem; left: 50%; transform: translateX(-50%);
        width: 1rem; height: 1rem; border-radius: 50%; background: #f8fafc; border: 2px solid #475569;
      }
      .vinyl-arm::after {
        content: ""; position: absolute; bottom: -0.25rem; left: 50%; transform: translateX(-50%);
        width: 0.625rem; height: 0.9rem; border-radius: 0.2rem; background: #4f46e5;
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
        status.textContent = playing ? '唱针已落盘 · 正在匀速播放' : '唱针已抬起 · 停格在当前角度';
      }

      toggle.addEventListener('click', () => setPlaying(!playing));
      return {
        replay() { setPlaying(!playing); },
      };
    },
  },
} satisfies DemoDefinition;
