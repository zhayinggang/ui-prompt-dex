import type { DemoDefinition } from '../../core/types';
import { button, element, setButtonLabel } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

const heights = [
  24, 38, 52, 44, 68, 84, 60, 46, 72, 92, 78, 54, 36, 48, 80, 96,
  86, 62, 40, 58, 74, 88, 66, 42, 30, 50, 76, 90, 82, 56, 44, 64,
  70, 52, 34, 26, 42, 68, 78, 50,
] as const;

export default {
  id: 'waveform-scrubber',
  categoryId: 'music-ktv',
  name: '音频波形进度条',
  nameEn: 'Audio Waveform Scrubber',
  order: 22,
  summary: '将全曲响度包络绘制成密集竖柱波形，已播区与未播区分层染色，支持指针悬停预览时间点及点击拖拽精准擦除跳转。',
  explanation: '像 SoundCloud 或播客剪辑器里的声波进度条，哪一段副歌高潮、哪一段安静前奏一眼就能看出来，直接按住声波左右拖就能跳到高潮位。',
  tags: ['波形进度条', 'Waveform Scrubber', '声波拖拽', 'SoundCloud', '音频擦除', 'Seek Bar', '响度包络'],
  references: {
    web: { keyword: 'OfflineAudioContext decodeAudioData · Pointer Capture · aria-valuenow (role="slider")' },
    flutter: { keyword: 'CustomPainter · GestureDetector(onHorizontalDragUpdate) · Semantics(slider: true)' },
    swiftui: { keyword: 'Canvas · DragGesture(minimumDistance: 0) · accessibilityAdjustableAction' },
    compose: { keyword: 'Canvas · detectHorizontalDragGestures · Modifier.progressSemantics' },
  },
  prompt: {
    requirements: [
      '预先对音频做固定桶数（如 40–80 根）峰值归一化采样，渲染圆角竖条；通过裁剪遮罩或逐柱染色区分已播放进度、悬停预览区间与未播放底色。',
      '支持 pointerdown + setPointerCapture 横向连续拖拽擦除（scrubbing），并同步显示跟随指针的精确时间戳浮标（tabular-nums 等宽数字防抖动）。',
      '提供等效原生 slider 键盘语义（左右方向键每次步进 ±5%），确保无鼠标用户同样可精准定位播放进度。',
    ],
    acceptance: [
      '点击任意波形位置或按住左右拖动时，染色分界线与时间读数零延迟同步跟随。',
      '支持键盘左右方向键微调进度，播放状态下进度自然向前推进。',
    ],
  },
  preview: {
    hint: '直接在波形上悬停、点击或按住左右拖动跳转进度，也可点击播放自动推进。',
    styles: `
      .wf-card {
        display: grid; gap: var(--space-3); width: min(100%, 23rem); padding: var(--space-4);
        border-radius: var(--radius-lg); border: 1px solid var(--stage-rule);
        background: #18181b; color: var(--light);
      }
      .wf-head { display: flex; justify-content: space-between; align-items: baseline; font-size: 0.8125rem; }
      .wf-time { font-family: var(--app-mono); font-size: 0.75rem; color: var(--light-muted); font-variant-numeric: tabular-nums; }
      .wf-track {
        position: relative; display: grid; grid-template-columns: repeat(40, minmax(0, 1fr));
        align-items: center; gap: 3px; height: 4.5rem; padding: 6px 2px; cursor: pointer;
        touch-action: none; user-select: none; border-radius: var(--radius-sm);
      }
      .wf-bar {
        width: 100%; border-radius: 999px; background: rgba(255, 255, 255, 0.2);
        transition: background-color 90ms ease, transform 120ms ease;
      }
      .wf-bar[data-preview="true"] { background: rgba(248, 250, 252, 0.45); }
      .wf-bar[data-played="true"] { background: #f59e0b; }
      .wf-tip {
        position: absolute; top: -6px; transform: translate(-50%, -100%);
        padding: 2px 6px; border-radius: 4px; background: #f8fafc; color: #18181b;
        font: 600 0.6875rem/1.2 var(--app-mono); pointer-events: none; opacity: 0;
        transition: opacity 120ms ease;
      }
      .wf-track[data-hover="true"] .wf-tip { opacity: 1; }
      .wf-foot { display: flex; justify-content: space-between; align-items: center; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'wf-card');
      const head = element('div', 'wf-head');
      const timeEl = element('span', 'wf-time', '01:18 / 03:40');
      head.append(element('strong', '', '落日海湾 (Live Session)'), timeEl);

      const track = element('div', 'wf-track');
      track.tabIndex = 0;
      track.setAttribute('role', 'slider');
      track.setAttribute('aria-label', '音频波形播放进度');
      track.setAttribute('aria-valuemin', '0');
      track.setAttribute('aria-valuemax', '100');

      const tip = element('span', 'wf-tip', '00:00');
      const bars = heights.map((h) => {
        const b = element('span', 'wf-bar');
        b.style.height = `${h}%`;
        track.append(b);
        return b;
      });
      track.append(tip);

      const foot = element('div', 'wf-foot');
      const playBtn = button('播放推进', 'demo-control demo-control-light', 'play');
      const caption = element('span', 'demo-caption', '高潮段位于 01:25–02:10');
      foot.append(playBtn, caption);
      card.append(head, track, foot);
      stack.append(card);
      host.append(stack);

      const totalSec = 220;
      let ratio = 0.355;
      let hoverRatio: number | null = null;
      let dragging = false;
      let playing = false;
      let timer = 0;

      function fmt(r: number): string {
        const s = Math.round(Math.max(0, Math.min(1, r)) * totalSec);
        return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
      }

      function render(): void {
        const pct = Math.round(ratio * 100);
        track.setAttribute('aria-valuenow', String(pct));
        timeEl.textContent = `${fmt(ratio)} / ${fmt(1)}`;
        bars.forEach((bar, i) => {
          const pos = (i + 0.5) / bars.length;
          bar.dataset.played = String(pos <= ratio);
          bar.dataset.preview = String(hoverRatio !== null && pos > ratio && pos <= hoverRatio);
        });
      }

      function ratioFromEvent(e: PointerEvent): number {
        const rect = track.getBoundingClientRect();
        return Math.max(0, Math.min(1, (e.clientX - rect.left) / (rect.width || 1)));
      }

      track.addEventListener('pointerenter', () => { track.dataset.hover = 'true'; });
      track.addEventListener('pointerleave', () => {
        if (!dragging) {
          delete track.dataset.hover;
          hoverRatio = null;
          render();
        }
      });
      track.addEventListener('pointermove', (e) => {
        const r = ratioFromEvent(e);
        hoverRatio = r;
        tip.style.left = `${r * 100}%`;
        tip.textContent = fmt(r);
        if (dragging) ratio = r;
        render();
      });
      track.addEventListener('pointerdown', (e) => {
        dragging = true;
        track.setPointerCapture(e.pointerId);
        track.dataset.hover = 'true';
        ratio = ratioFromEvent(e);
        tip.style.left = `${ratio * 100}%`;
        tip.textContent = fmt(ratio);
        render();
      });
      const stopDrag = () => { dragging = false; };
      track.addEventListener('pointerup', stopDrag);
      track.addEventListener('pointercancel', stopDrag);

      track.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          e.preventDefault();
          ratio = Math.min(1, ratio + 0.05);
          render();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          e.preventDefault();
          ratio = Math.max(0, ratio - 0.05);
          render();
        }
      });

      function setPlaying(next: boolean): void {
        window.clearInterval(timer);
        playing = next;
        setButtonLabel(playBtn, playing ? '暂停' : '播放推进', playing ? 'pause' : 'play');
        if (playing) {
          timer = window.setInterval(() => {
            ratio = ratio >= 0.99 ? 0 : ratio + (motionEnabled() ? 0.012 : 0.05);
            render();
          }, motionEnabled() ? 120 : 500);
        }
      }

      playBtn.addEventListener('click', () => setPlaying(!playing));
      render();

      return {
        replay() {
          ratio = 0.12;
          render();
          setPlaying(true);
        },
        destroy() { window.clearInterval(timer); },
      };
    },
  },
} satisfies DemoDefinition;
