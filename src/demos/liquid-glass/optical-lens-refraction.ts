import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'optical-lens-refraction',
  categoryId: 'liquid-glass',
  name: '光学透镜折射与微色散',
  nameEn: 'Optical Lens Refraction & Subtle Dispersion',
  order: 48,
  summary: '可自由拖拽的中性凸透镜圆片，对经过底层的文字与标尺网格产生局部光学放大弯曲及边缘 <1px 克制微色散。',
  explanation: '像把一枚干净的圆形玻璃镇纸平放在报纸上慢慢推着走：镇纸中心的字被轻微放大托起，玻璃圆边有一丝丝极淡的棱镜折光，但绝不会花里胡哨影响读字。',
  tags: ['光学折射', '透镜放大', '微色散', 'Optical Refraction', 'Chromatic Dispersion', 'SVG feDisplacementMap', '玻璃镇纸'],
  references: {
    web: { keyword: 'Magnified twin layer clipped to circle + subtle RGB text-shadow (<0.8px) rim' },
    flutter: { keyword: 'RawMagnifier(magnificationScale: 1.18) · FragmentShader lens distortion' },
    swiftui: { keyword: '.layerEffect(ShaderLibrary.lensRefraction) · .glassEffect()' },
    compose: { keyword: 'Modifier.magnifier() · RuntimeShader barrel refraction' },
  },
  prompt: {
    requirements: [
      '采用同坐标镜像放大层（scale 1.16–1.22）裁剪进圆形透镜视口，使透镜移动到任何位置都能真实折射放大正下方的网格与排版细节，而非单纯贴一张静态模糊图。',
      '严格控制边缘色散幅度在 0.6px–1px 以内且仅出现在透镜最外圈 12% 弧边，保持中心 88% 视场绝对清澈锐利，坚决杜绝夸张故障风红蓝重影。',
      '支持指针拖拽与键盘方向键移动镜片位置，prefers-reduced-motion 与 prefers-reduced-transparency 下停用折射位移。',
    ],
    acceptance: [
      '拖动圆形透镜扫过网格标尺与字母时，镜片内部图像实时同步放大对齐无迟滞。',
      '镜片中心区域清晰无重影，外沿呈细腻弧面水晶高光。',
    ],
  },
  preview: {
    hint: '按住圆形光学玻璃透镜在标尺排版稿上自由拖动，观察局部折射放大与高光边。',
    styles: `
      .olr-stage {
        position: relative; width: min(100%, 22.5rem); height: 12rem; border-radius: var(--radius-lg);
        overflow: hidden; border: 1px solid #d6d3d1; background: #f5f5f4; color: #1c1917;
        user-select: none; touch-action: none; cursor: grab;
      }
      .olr-sheet {
        position: absolute; inset: 0; display: grid; align-content: center; gap: 6px; padding: 20px 24px;
        background:
          linear-gradient(to right, rgba(28, 25, 23, 0.06) 1px, transparent 1px) 0 0 / 20px 20px,
          linear-gradient(to bottom, rgba(28, 25, 23, 0.06) 1px, transparent 1px) 0 0 / 20px 20px,
          #f5f5f4;
      }
      .olr-sheet small { font: 600 0.6875rem/1.2 var(--app-mono); color: #78716c; letter-spacing: 0.08em; }
      .olr-sheet strong { font-size: 1.0625rem; letter-spacing: -0.02em; }
      .olr-sheet p { font-size: 0.75rem; color: #57534e; line-height: 1.5; }
      .olr-lens {
        position: absolute; width: 6.75rem; height: 6.75rem; border-radius: 50%; overflow: hidden;
        transform: translate(-50%, -50%); pointer-events: none;
        border: 1.5px solid rgba(255, 255, 255, 0.92);
        box-shadow:
          inset 0 2px 6px rgba(255, 255, 255, 0.9),
          inset -1px 0 2px rgba(56, 189, 248, 0.22),
          inset 1px 0 2px rgba(251, 191, 36, 0.22),
          0 12px 26px rgba(28, 25, 23, 0.2);
      }
      .olr-magnified {
        position: absolute; top: 0; left: 0; transform-origin: 0 0;
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'olr-stage');
      stage.tabIndex = 0;
      stage.setAttribute('aria-label', '光学透镜折射画布，可用方向键移动透镜');

      function buildSheet(): HTMLElement {
        const s = element('div', 'olr-sheet');
        s.append(
          element('small', '', 'OPTICAL GRID · IOR 1.52 CROWN GLASS'),
          element('strong', '', '精密光学折射与克制边缘色散'),
          element('p', '', '拖动水滴镇纸扫过这段文字与背景坐标格，中心保持 1.22x 清澈放大，仅在弧面边缘呈现细腻棱镜折光。'),
        );
        return s;
      }

      const baseSheet = buildSheet();
      const lens = element('div', 'olr-lens');
      const magWrap = element('div', 'olr-magnified');
      const cloneSheet = buildSheet();
      cloneSheet.setAttribute('aria-hidden', 'true');
      magWrap.append(cloneSheet);
      lens.append(magWrap);
      stage.append(baseSheet, lens);

      const sweepBtn = button('自动巡航扫过版面', 'demo-control demo-control-light', 'replay');
      stack.append(stage, sweepBtn);
      host.append(stack);

      let lx = 175;
      let ly = 96;
      let dragging = false;
      let raf = 0;
      const zoom = 1.24;

      function updateLens(x: number, y: number): void {
        const w = stage.clientWidth || 350;
        const h = stage.clientHeight || 192;
        lx = Math.max(44, Math.min(w - 44, x));
        ly = Math.max(44, Math.min(h - 44, y));
        lens.style.left = `${lx}px`;
        lens.style.top = `${ly}px`;
        const radius = 54;
        cloneSheet.style.width = `${w}px`;
        cloneSheet.style.height = `${h}px`;
        magWrap.style.transform = `translate(${radius - lx * zoom}px, ${radius - ly * zoom}px) scale(${zoom})`;
      }

      stage.addEventListener('pointerdown', (e) => {
        cancelAnimationFrame(raf);
        dragging = true;
        stage.setPointerCapture(e.pointerId);
        const r = stage.getBoundingClientRect();
        updateLens(e.clientX - r.left, e.clientY - r.top);
      });
      stage.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const r = stage.getBoundingClientRect();
        updateLens(e.clientX - r.left, e.clientY - r.top);
      });
      const stop = () => { dragging = false; };
      stage.addEventListener('pointerup', stop);
      stage.addEventListener('pointercancel', stop);

      stage.addEventListener('keydown', (e) => {
        const step = 14;
        if (e.key === 'ArrowRight') { e.preventDefault(); updateLens(lx + step, ly); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); updateLens(lx - step, ly); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); updateLens(lx, ly + step); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); updateLens(lx, ly - step); }
      });

      function runSweep(): void {
        cancelAnimationFrame(raf);
        const w = stage.clientWidth || 350;
        const h = stage.clientHeight || 192;
        if (!motionEnabled()) {
          updateLens(w * 0.62, h * 0.5);
          return;
        }
        const t0 = performance.now();
        function step(now: number): void {
          const p = Math.min(1, (now - t0) / 1100);
          const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          updateLens(68 + (w - 136) * eased, h * 0.5 + Math.sin(p * Math.PI * 2) * 18);
          if (p < 1) raf = requestAnimationFrame(step);
        }
        raf = requestAnimationFrame(step);
      }

      sweepBtn.addEventListener('click', runSweep);
      requestAnimationFrame(() => updateLens(165, 96));

      return {
        replay: runSweep,
        destroy() { cancelAnimationFrame(raf); },
      };
    },
  },
} satisfies DemoDefinition;
