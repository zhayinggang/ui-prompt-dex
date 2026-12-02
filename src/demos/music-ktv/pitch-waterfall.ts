import type { DemoDefinition } from '../../core/types';
import { button, element, setButtonLabel } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

const notes = [
  { start: 0.06, len: 0.16, pitch: 58, word: '晚' },
  { start: 0.25, len: 0.18, pitch: 66, word: '风' },
  { start: 0.46, len: 0.2, pitch: 74, word: '吹' },
  { start: 0.69, len: 0.24, pitch: 52, word: '过' },
  { start: 0.96, len: 0.2, pitch: 64, word: '海' },
  { start: 1.19, len: 0.28, pitch: 78, word: '湾' },
  { start: 1.52, len: 0.22, pitch: 60, word: '灯' },
  { start: 1.78, len: 0.26, pitch: 46, word: '火' },
] as const;

export default {
  id: 'pitch-waterfall',
  categoryId: 'music-ktv',
  name: '音准打分瀑布流',
  nameEn: 'Pitch Track Waterfall',
  order: 15,
  summary: '横向匀速滚动的标准音高横条配合左侧实时人声游标，对准音高区间时点亮音符轨道并累加单句演唱得分。',
  explanation: '像《全民K歌》或《唱吧》顶部的音准练唱条：伴奏走动时标准音高块从右往左滑过来，你的声音高低控制左侧小圆点上下浮动，踩中横条就会亮起加分。',
  tags: ['音准条', '音高轨', '瀑布流打分', 'KTV评分', 'Pitch Track', '全民K歌', '练唱音高'],
  references: {
    web: { keyword: 'Canvas 2D · requestAnimationFrame · Web Audio AnalyserNode (autocorrelation)' },
    flutter: { keyword: 'CustomPainter · Ticker · RepaintBoundary' },
    swiftui: { keyword: 'TimelineView(.animation) · Canvas · AVAudioEngine Pitch Tap' },
    compose: { keyword: 'Canvas · withFrameNanos · rememberInfiniteTransition' },
  },
  prompt: {
    requirements: [
      '构建固定在左侧约 22% 处的垂直判定线与实时音高游标（平滑插值过渡约 80–120 ms，避免原始基频抖动），右侧标准音高胶囊按时间轴自右向左匀速推进。',
      '当判定线穿过音高条且实时音高误差在 ±8% 容差内时，将已唱过部分染为命中高亮色并累计实时得分；偏离时保持中性灰暗态提示偏高或偏低。',
      '提供暂停/重播与键盘或滑杆模拟音高入口；在 prefers-reduced-motion 下停用高频粒子闪烁，仅保留平稳游标位置与命中色反馈。',
    ],
    acceptance: [
      '拖动音高滑杆对齐迎面滑来的标准音高横条时，横条实时点亮且分数连续增长。',
      '切换暂停、继续或销毁组件时，requestAnimationFrame 循环准确释放无后台空转。',
    ],
  },
  preview: {
    hint: '点击「开始练唱」并上下拖动「人声音高」滑块，让左侧游标踩中滑过的音高条拿分。',
    styles: `
      .pitch-card {
        display: grid; gap: var(--space-3); width: min(100%, 23.5rem); padding: var(--space-4);
        border-radius: var(--radius-lg); border: 1px solid var(--stage-rule);
        background: #18181b; color: var(--light);
      }
      .pitch-top { display: flex; justify-content: space-between; align-items: center; font-size: 0.8125rem; }
      .pitch-score { font-family: var(--app-mono); font-weight: 700; font-size: 0.9375rem; color: #fcd34d; font-variant-numeric: tabular-nums; }
      .pitch-canvas {
        width: 100%; height: 7.75rem; display: block; border-radius: var(--radius-sm);
        background: linear-gradient(180deg, #202024, #141417); border: 1px solid rgba(255, 255, 255, 0.1);
      }
      .pitch-controls { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: var(--space-3); }
      .pitch-slider-wrap { display: grid; gap: 2px; font-size: 0.75rem; color: var(--light-muted); }
      .pitch-slider-wrap input { width: 100%; accent-color: #f59e0b; margin: 0; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'pitch-card');
      const top = element('div', 'pitch-top');
      const hitBadge = element('span', '', '准备开唱 · 拖动滑杆瞄准音高');
      const scoreEl = element('span', 'pitch-score', '000 分');
      top.append(hitBadge, scoreEl);

      const canvas = element('canvas', 'pitch-canvas');
      canvas.width = 360;
      canvas.height = 124;
      canvas.setAttribute('aria-label', '音准瀑布流画布');

      const controls = element('div', 'pitch-controls');
      const playBtn = button('开始练唱', 'demo-control demo-control-light', 'play');
      const sliderWrap = element('label', 'pitch-slider-wrap');
      const sliderText = element('span', '', '人声音高：62');
      const slider = element('input');
      slider.type = 'range';
      slider.min = '20';
      slider.max = '90';
      slider.value = '62';
      slider.setAttribute('aria-label', '模拟人声音高');
      sliderWrap.append(sliderText, slider);
      controls.append(playBtn, sliderWrap);

      card.append(top, canvas, controls);
      stack.append(card);
      host.append(stack);

      const ctx = canvas.getContext('2d');
      let running = false;
      let raf = 0;
      let lastTime = 0;
      let progress = 0;
      let score = 0;
      let autoFollow = false;

      function drawFrame(): void {
        if (!ctx) return;
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        for (let row = 1; row <= 4; row++) {
          const y = (h / 5) * row;
          ctx.strokeStyle = 'rgba(255,255,255,0.06)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }

        const judgeX = 76;
        ctx.strokeStyle = 'rgba(248,250,252,0.28)';
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(judgeX, 8);
        ctx.lineTo(judgeX, h - 8);
        ctx.stroke();
        ctx.setLineDash([]);

        const userPitch = Number(slider.value);
        const userY = h - 14 - ((userPitch - 20) / 70) * (h - 28);
        let hittingNow = false;

        for (const n of notes) {
          const x = judgeX + (n.start - progress) * 210;
          const barW = n.len * 210;
          const y = h - 14 - ((n.pitch - 20) / 70) * (h - 28);
          if (x + barW < -10 || x > w + 10) continue;

          const active = progress >= n.start && progress <= n.start + n.len;
          const onPitch = active && Math.abs(userPitch - n.pitch) <= 9;
          if (onPitch) hittingNow = true;

          ctx.fillStyle = 'rgba(255,255,255,0.16)';
          ctx.beginPath();
          ctx.roundRect(x, y - 6, barW, 12, 6);
          ctx.fill();

          if (progress > n.start) {
            const sungW = Math.min(barW, (progress - n.start) * 210);
            ctx.fillStyle = onPitch || Math.abs(userPitch - n.pitch) <= 11 ? '#f59e0b' : 'rgba(248,250,252,0.42)';
            ctx.beginPath();
            ctx.roundRect(x, y - 6, sungW, 12, 6);
            ctx.fill();
          }

          ctx.fillStyle = active ? '#ffffff' : 'rgba(248,250,252,0.65)';
          ctx.font = '600 11px system-ui, sans-serif';
          ctx.fillText(n.word, x + 4, y - 10);
        }

        ctx.fillStyle = hittingNow ? '#fbbf24' : '#f8fafc';
        ctx.beginPath();
        ctx.arc(judgeX, userY, hittingNow ? 7 : 5.5, 0, Math.PI * 2);
        ctx.fill();
        if (hittingNow) {
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
          ctx.lineWidth = 4;
          ctx.stroke();
        }
      }

      function tick(now: number): void {
        if (!running) return;
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        progress += dt * 0.42;
        if (progress > 2.25) progress = 0;

        if (autoFollow) {
          const target = notes.find((n) => progress >= n.start - 0.08 && progress <= n.start + n.len);
          if (target) {
            const cur = Number(slider.value);
            const next = Math.round(cur + (target.pitch - cur) * 0.22);
            slider.value = String(next);
            sliderText.textContent = `人声音高：${next}`;
          }
        }

        const activeNote = notes.find((n) => progress >= n.start && progress <= n.start + n.len);
        if (activeNote) {
          const diff = Math.abs(Number(slider.value) - activeNote.pitch);
          if (diff <= 9) {
            score = Math.min(999, score + Math.ceil(dt * 85));
            hitBadge.textContent = `命中「${activeNote.word}」· Perfect 音准稳定`;
          } else {
            hitBadge.textContent = Number(slider.value) > activeNote.pitch ? '略微偏高 · 请向下微调滑杆' : '略微偏低 · 请向上微调滑杆';
          }
        } else {
          hitBadge.textContent = '换气间隙 · 准备迎接下一拍';
        }
        scoreEl.textContent = `${String(score).padStart(3, '0')} 分`;
        drawFrame();
        raf = requestAnimationFrame(tick);
      }

      function setRunning(next: boolean, follow = false): void {
        cancelAnimationFrame(raf);
        running = next;
        autoFollow = follow;
        setButtonLabel(playBtn, running ? '暂停伴奏' : '开始练唱', running ? 'pause' : 'play');
        if (running && motionEnabled()) {
          lastTime = performance.now();
          raf = requestAnimationFrame(tick);
        } else if (running) {
          progress = 0.52;
          score += 36;
          scoreEl.textContent = `${String(score).padStart(3, '0')} 分`;
          hitBadge.textContent = '减少动态效果模式 · 单帧定位展示';
          drawFrame();
          running = false;
          setButtonLabel(playBtn, '步进一拍', 'play');
        } else {
          hitBadge.textContent = '已暂停 · 可继续拖动滑杆观察游标';
          drawFrame();
        }
      }

      slider.addEventListener('input', () => {
        autoFollow = false;
        sliderText.textContent = `人声音高：${slider.value}`;
        drawFrame();
      });
      playBtn.addEventListener('click', () => setRunning(!running, false));
      drawFrame();

      return {
        replay() {
          progress = 0;
          score = 0;
          setRunning(true, true);
        },
        destroy() {
          running = false;
          cancelAnimationFrame(raf);
        },
      };
    },
  },
} satisfies DemoDefinition;
