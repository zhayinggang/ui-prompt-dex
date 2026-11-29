import type { DemoDefinition } from '../../core/types';
import { button, element, setButtonLabel } from '../../ui/dom';

export default {
  id: 'beat-wave',
  categoryId: 'music-ktv',
  name: '音频节拍波形',
  nameEn: 'Audio Beat Waveform',
  order: 20,
  summary: '一组律动音柱随音频振幅或节拍实时起伏，直观反馈当前音乐或语音的播放状态。',
  explanation: '像控制台上一排跟着鼓点跳动的能量柱，有高有低、错落呼应，不看进度条也能瞬间感知声音正在流动。',
  tags: ['波形', '均衡器', '播放状态', 'audio', '节奏', 'visualizer', 'equalizer', '频谱'],
  prompt: {
    requirements: [
      '优先接入 Web Audio API（AnalyserNode）或原生音频频谱数据映射各柱条的 scaleY 高度；若无音频权限则采用多相位模拟节拍并明确标示。',
      '仅动画化 transform: scaleY() 以保证 GPU 合成流畅；暂停时平滑停稳，组件卸载或页面隐藏（visibilitychange）时释放定时器和动画帧。',
      '同步提供可读的文字/图标播放状态，并在 prefers-reduced-motion 模式下显示静态波形替代持续律动。',
    ],
    acceptance: [
      '切换播放与暂停时波形即时响应，暂停状态下无后台渲染消耗。',
      '开启减少动态效果后仍能通过文案与按钮状态清楚判断播放进度。',
    ],
  },
  preview: {
    hint: '点击播放或暂停，观察多相位柱条的律动与暂停态切换。',
    styles: `
      .beat-wave {
        display: flex; justify-content: center; align-items: center; gap: clamp(0.2rem, 1vw, 0.5rem);
        width: min(100%, 23rem); height: 9.5rem; padding: var(--space-3);
        border-radius: var(--radius-md); border: 1px solid var(--stage-rule);
        background: rgba(2, 6, 23, 0.45);
      }
      .beat-bar {
        width: 0.45rem; height: 6.5rem; border-radius: 999px; transform: scaleY(var(--rest));
        background: linear-gradient(180deg, #818cf8, #4f46e5);
        animation: beat var(--pace) var(--offset) ease-in-out infinite paused;
      }
      .beat-bar:nth-child(3n) { background: linear-gradient(180deg, #34d399, #10b981); }
      .beat-wave[data-playing="true"] .beat-bar { animation-play-state: running; }
      .beat-wave[data-reset="true"] .beat-bar { animation: none; }
      @keyframes beat { 0%, 100% { transform: scaleY(var(--rest)); } 45% { transform: scaleY(var(--peak)); } }
      @media (prefers-reduced-motion: reduce) { .beat-bar { animation: none; } }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const wave = element('div', 'beat-wave');
      wave.setAttribute('aria-hidden', 'true');
      const levels = [23, 44, 61, 36, 80, 63, 95, 71, 100, 69, 82, 54, 41, 65, 34, 19, 30];
      for (const [index, level] of levels.entries()) {
        const bar = element('span', 'beat-bar');
        bar.style.setProperty('--rest', String(level / 220));
        bar.style.setProperty('--peak', String(level / 100));
        bar.style.setProperty('--offset', `${-50 * index}ms`);
        bar.style.setProperty('--pace', `${540 + (index % 5) * 95}ms`);
        wave.append(bar);
      }
      const toggle = button('播放节拍', 'demo-control demo-control-light', 'play');
      const status = element('p', 'demo-caption', '模拟节拍已暂停');
      status.setAttribute('aria-live', 'polite');
      stack.append(wave, toggle, status);
      host.append(stack);
      let playing = false;

      function setPlaying(active: boolean): void {
        playing = active;
        wave.dataset.playing = String(active);
        setButtonLabel(toggle, active ? '暂停节拍' : '播放节拍', active ? 'pause' : 'play');
        status.textContent = active ? '模拟节拍律动中' : '模拟节拍已暂停';
      }
      toggle.addEventListener('click', () => setPlaying(!playing));
      return {
        replay() {
          wave.dataset.reset = 'true';
          wave.getBoundingClientRect();
          delete wave.dataset.reset;
          setPlaying(true);
        },
      };
    },
  },
} satisfies DemoDefinition;
