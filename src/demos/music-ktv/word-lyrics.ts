import type { DemoDefinition } from '../../core/types';
import { button, element, setButtonLabel } from '../../ui/dom';

export default {
  id: 'word-lyrics',
  categoryId: 'music-ktv',
  name: '逐字卡拉 OK 歌词',
  nameEn: 'Word-by-word Karaoke Lyrics',
  order: 10,
  summary: '按音频播放时间轴平滑填亮每个字的进度，拖动或跳转进度后立即精准同步。',
  explanation: '像有人用荧光笔跟着节拍实时划过歌词，唱到哪个字的几分之几，高亮就推进到哪里。',
  tags: ['KTV', '歌词', 'karaoke', '时间轴', '高亮', 'Apple Music', '逐字歌词', 'LRC'],
  prompt: {
    requirements: [
      '为每个字/词片段记录开始时间（start）与持续时长（duration），基于播放器统一时钟（currentTime）实时计算 0%–100% 填充比例，通过 background-clip: text 渐变绘制扫色效果。',
      '播放、暂停、拖动跳转（seek）与重播共享同一时间源；若歌词源缺少逐字时间戳，自动降级为逐行高亮与平滑居中滚动。',
      '进度条提供清晰的无障碍时间读数（aria-valuetext），在 forced-colors 或 prefers-reduced-motion 环境下改为整字跳变高亮。',
    ],
    acceptance: [
      '拖动进度滑块至任意时间点时，字级高亮状态即时精确匹配，无残留或错位。',
      '暂停时冻结在当前字内百分比，继续播放后无缝衔接；离开页面时正确释放 requestAnimationFrame。',
    ],
  },
  preview: {
    hint: '点击播放或拖动时间轴滑块，体验逐字渐变填色与实时跳转同步。',
    styles: `
      .lyrics-stack { max-width: 24rem; }
      .lyric-line {
        display: flex; flex-wrap: wrap; justify-content: center; gap: 0.06em;
        color: var(--light-muted); font-size: clamp(1.35rem, 3.6vw, 2.25rem);
        font-weight: 750; line-height: 1.4; text-align: center;
      }
      .lyric-letter {
        --fill: 0%; color: transparent;
        background: linear-gradient(90deg, #fbbf24 var(--fill), rgba(148, 163, 184, 0.42) var(--fill));
        background-clip: text;
        -webkit-background-clip: text;
      }
      .lyric-accessible { position: absolute; width: 1px; height: 1px; clip-path: inset(50%); }
      @media (forced-colors: active) { .lyric-letter { background: none; color: CanvasText; } }
      .lyric-clock { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-3); width: min(100%, 19rem); }
      .lyric-clock input { min-width: 0; width: 100%; min-height: 2rem; margin: 0; accent-color: #fbbf24; }
      .lyric-clock output { color: var(--light-muted); font-size: 0.8125rem; font-variant-numeric: tabular-nums; font-family: var(--app-mono); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack lyrics-stack');
      const text = '晚风擦亮城市的灯';
      const line = element('p', 'lyric-line');
      line.append(element('span', 'lyric-accessible', text));
      const letters = Array.from(text, (character) => {
        const letter = element('span', 'lyric-letter', character);
        letter.setAttribute('aria-hidden', 'true');
        return letter;
      });
      line.append(...letters);
      const clock = element('div', 'lyric-clock');
      const progress = element('input');
      progress.type = 'range';
      progress.min = '0';
      progress.step = '20';
      progress.setAttribute('aria-label', '歌词播放进度');
      const time = element('output');
      time.setAttribute('aria-hidden', 'true');
      const toggle = button('播放', 'demo-control demo-control-light', 'play');
      clock.append(progress, time);
      stack.append(line, clock, toggle);
      host.append(stack);

      const beats = [0, 500, 920, 1500, 2080, 2660, 3220, 3740, 4600];
      const duration = 4600;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      progress.max = String(duration);
      let position = 0;
      let playing = false;
      let start = 0;
      let request = 0;

      function draw(at: number): void {
        position = at;
        progress.value = String(Math.round(at));
        const seconds = (at / 1000).toFixed(1);
        progress.setAttribute('aria-valuetext', `${seconds} 秒`);
        time.textContent = `${seconds}s`;
        letters.forEach((letter, index) => {
          const from = beats[index] ?? 0;
          const end = beats[index + 1] ?? duration;
          const fraction = reducedMotion.matches ? Number(at >= end) : Math.min(1, Math.max(0, (at - from) / (end - from)));
          letter.style.setProperty('--fill', `${fraction * 100}%`);
        });
      }

      function stop(): void {
        playing = false;
        cancelAnimationFrame(request);
        setButtonLabel(toggle, '播放', 'play');
      }

      function step(now: number): void {
        draw(Math.min(duration, now - start));
        if (position >= duration) stop();
        else request = requestAnimationFrame(step);
      }

      function playFromCurrent(): void {
        if (position >= duration) draw(0);
        start = performance.now() - position;
        playing = true;
        setButtonLabel(toggle, '暂停', 'pause');
        request = requestAnimationFrame(step);
      }

      toggle.addEventListener('click', () => {
        if (playing) stop();
        else playFromCurrent();
      });
      progress.addEventListener('input', () => {
        draw(progress.valueAsNumber);
        if (playing) start = performance.now() - position;
      });
      draw(0);
      return {
        replay() {
          stop();
          draw(0);
          playFromCurrent();
        },
        destroy: stop,
      };
    },
  },
} satisfies DemoDefinition;
