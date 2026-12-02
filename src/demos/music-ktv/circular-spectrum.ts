import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element, setButtonLabel } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'circular-spectrum',
  categoryId: 'music-ktv',
  name: '圆环音频频谱可视化',
  nameEn: 'Circular Audio Spectrum Ring',
  order: 45,
  summary: '围绕圆形专辑封面边缘呈极坐标放射排布的多频段能量柱，随低频鼓点与中高频旋律对称律动起伏。',
  explanation: '像给圆形唱片套上一圈会随音乐呼吸跳动的光束皇冠，鼓点重时整圈向外舒展，间奏轻柔时收拢成安静细环。',
  tags: ['圆环频谱', '音频可视化', 'Circular Spectrum', 'Radial Visualizer', 'FFT频谱', '律动光环', '极坐标'],
  references: {
    web: { keyword: 'Web Audio API AnalyserNode.getByteFrequencyData · Canvas 2D polar coordinates' },
    flutter: { keyword: 'CustomPainter (cos/sin radial bars) · Ticker · RepaintBoundary' },
    swiftui: { keyword: 'TimelineView(.animation) · Canvas · Accelerate vDSP FFT' },
    compose: { keyword: 'Canvas · rotate(degrees) + drawRoundRect · Visualizer API' },
  },
  prompt: {
    requirements: [
      '将 FFT 频域数据重采样为 36–64 根环形对称柱（左右镜像排布避免首尾高度断层），由圆周基准半径 R0 沿法线方向向外延伸 R0 + amp * maxLen。',
      '对相邻帧振幅做指数平滑（attack 快 0.45、decay 慢 0.16），让鼓点爆发干脆而回落柔顺不刺眼；色彩采用克制的暖金或银白半透渐变。',
      '暂停播放时所有频谱柱在 300 ms 内平滑回落至最小静态基线圆点；prefers-reduced-motion 下展示静态声学装饰环。',
    ],
    acceptance: [
      '开启律动时环形频谱首尾镜像闭合无断口，切换不同曲风预设可观察到明显的包络差异。',
      '暂停或销毁时动画帧立即停止并回落至干净的最小基线环。',
    ],
  },
  preview: {
    hint: '点击「开启频谱律动」并切换抒情/鼓点模式，观察极坐标环形声波变化。',
    styles: `
      .cspec-stage {
        position: relative; display: grid; place-items: center; width: 13.5rem; height: 13.5rem;
      }
      .cspec-canvas { width: 13.5rem; height: 13.5rem; display: block; }
      .cspec-cover {
        position: absolute; width: 5.5rem; height: 5.5rem; border-radius: 50%; object-fit: cover;
        border: 2px solid rgba(255, 255, 255, 0.25); box-shadow: 0 8px 22px rgba(0, 0, 0, 0.45);
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'cspec-stage');
      const canvas = element('canvas', 'cspec-canvas');
      canvas.width = 240;
      canvas.height = 240;
      const cover = element('img', 'cspec-cover');
      cover.src = canyon;
      cover.alt = '';
      stage.append(canvas, cover);

      const actions = element('div', 'demo-actions');
      const toggleBtn = button('开启频谱律动', 'demo-control demo-control-light', 'play');
      const modeBtn = button('曲风：轻柔原声', 'demo-control');
      actions.append(toggleBtn, modeBtn);
      stack.append(stage, actions);
      host.append(stack);

      const ctx = canvas.getContext('2d');
      const count = 48;
      const values = new Float32Array(count);
      let playing = false;
      let energetic = false;
      let raf = 0;

      function renderRing(time: number): void {
        if (!ctx) return;
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const baseR = 54;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < count; i++) {
          const mirror = i < count / 2 ? i : count - 1 - i;
          let target = 0.08;
          if (playing && motionEnabled()) {
            const waveA = Math.sin(time * (energetic ? 0.009 : 0.004) + mirror * 0.45) * 0.5 + 0.5;
            const waveB = Math.cos(time * (energetic ? 0.014 : 0.006) - mirror * 0.28) * 0.5 + 0.5;
            const bassBoost = mirror < 7 ? (energetic ? 1.25 : 0.8) : 0.55;
            target = Math.min(1, (waveA * 0.6 + waveB * 0.4) * bassBoost);
          } else if (playing) {
            target = 0.25 + (mirror % 4) * 0.12;
          }
          const prev = values[i] ?? 0.08;
          const rate = target > prev ? 0.38 : 0.14;
          const cur = prev + (target - prev) * rate;
          values[i] = cur;

          const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
          const len = 4 + cur * (energetic ? 34 : 22);
          const x1 = cx + Math.cos(angle) * baseR;
          const y1 = cy + Math.sin(angle) * baseR;
          const x2 = cx + Math.cos(angle) * (baseR + len);
          const y2 = cy + Math.sin(angle) * (baseR + len);

          ctx.strokeStyle = energetic
            ? `rgba(251, 191, 36, ${(0.38 + cur * 0.58).toFixed(2)})`
            : `rgba(248, 250, 252, ${(0.32 + cur * 0.55).toFixed(2)})`;
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }

      function loop(now: number): void {
        renderRing(now);
        const active = playing && motionEnabled();
        const stillSettling = !playing && values.some((v) => v > 0.09);
        if (active || stillSettling) raf = requestAnimationFrame(loop);
      }

      function setPlaying(next: boolean): void {
        cancelAnimationFrame(raf);
        playing = next;
        setButtonLabel(toggleBtn, playing ? '暂停律动' : '开启频谱律动', playing ? 'pause' : 'play');
        raf = requestAnimationFrame(loop);
      }

      toggleBtn.addEventListener('click', () => setPlaying(!playing));
      modeBtn.addEventListener('click', () => {
        energetic = !energetic;
        setButtonLabel(modeBtn, energetic ? '曲风：鼓点摇滚' : '曲风：轻柔原声');
        if (!playing) setPlaying(true);
      });
      renderRing(0);

      return {
        replay() { setPlaying(!playing); },
        destroy() {
          playing = false;
          cancelAnimationFrame(raf);
        },
      };
    },
  },
} satisfies DemoDefinition;
