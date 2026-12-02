import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';

export default {
  id: 'range-slider',
  categoryId: 'inputs',
  name: '双端区间滑块',
  nameEn: 'Range Slider (Dual Thumb)',
  order: 35,
  summary: '一条轨道上有最小、最大两个滑块，选中区间高亮；两滑块不可交叉且保持最小间距，拖动时显示数值浮标。',
  explanation: '像给价格划范围：左边的把手是“最低”，右边是“最高”，两个把手之间那段变亮，就是你选的区间，它们互相不能越界。',
  tags: ['区间滑块', 'Range Slider', '双滑块', '价格筛选', 'Dual Thumb', 'min max', 'RangeSlider'],
  references: {
    web: { keyword: '两个 <input type="range"> 叠放 + pointer-events 控制 · 或 role="slider" 自绘 · aria-valuemin/max/now' },
    flutter: { keyword: 'RangeSlider(values: RangeValues, onChanged, divisions, labels)' },
    swiftui: { keyword: '无原生双端滑块：自绘 DragGesture 或 Slider × 2 · 第三方 RangeSlider' },
    compose: { keyword: 'RangeSlider(value: ClosedFloatingPointRange<Float>, onValueChange, steps)' },
  },
  prompt: {
    requirements: [
      '轨道高 4–6px，选中区间用强调色填充，两端滑块直径 20–24px（触控热区 ≥ 44px）；拖动时显示数值浮标（tabular-nums），支持 step 与最小间距（如 ≥ 1 个 step）。',
      '两个滑块通过 clamp 保证 min ≤ max − gap，重叠时优先移动被拖动的那个；点击轨道时移动最近的滑块；每个滑块独立可聚焦，←/→ 步进，PageUp/PageDown 大步进，Home/End 到极值。',
      '使用 role="slider" 与 aria-valuemin / aria-valuemax / aria-valuenow / aria-label（“最低价”“最高价”）；提供数值格式化（如 ¥）与重置按钮。',
    ],
    acceptance: [
      '拖动任一滑块都不会越过另一个，选中高亮区间始终位于两个滑块之间。',
      '键盘可分别调整最小与最大值，读屏可读出当前值。',
    ],
  },
  preview: {
    hint: '拖动两个滑块，或聚焦后用方向键调整价格区间。',
    styles: `
      .rs-card { width: min(100%, 21rem); padding: 22px 24px 18px; border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); color: #f4f4f5; display: grid; gap: 18px; }
      .rs-head { display: flex; justify-content: space-between; font-size: .8125rem; color: #a1a1aa; }
      .rs-head strong { color: #f4f4f5; font-variant-numeric: tabular-nums; }
      .rs-track { position: relative; height: 28px; touch-action: none; cursor: pointer; }
      .rs-rail { position: absolute; left: 0; right: 0; top: 12px; height: 4px; border-radius: 2px; background: rgba(255,255,255,.14); }
      .rs-fill { position: absolute; top: 12px; height: 4px; border-radius: 2px; background: #e7e5e4; }
      .rs-thumb { position: absolute; top: 4px; width: 20px; height: 20px; margin-left: -10px; border-radius: 50%; background: #fafaf9; box-shadow: 0 2px 6px rgba(0,0,0,.5); cursor: grab; outline: none; }
      .rs-thumb:focus-visible { outline: 2px solid #a8a29e; outline-offset: 3px; }
      .rs-tip { position: absolute; bottom: calc(100% + 6px); left: 50%; transform: translateX(-50%) scale(.8); padding: 2px 7px; border-radius: 6px; background: #fafaf9; color: #18181b; font: 700 .6875rem var(--app-mono); opacity: 0; transition: opacity 120ms, transform 120ms; white-space: nowrap; }
      .rs-thumb[data-active="true"] .rs-tip, .rs-thumb:focus-visible .rs-tip { opacity: 1; transform: translateX(-50%) scale(1); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'rs-card');
      const head = element('div', 'rs-head');
      const range = element('strong');
      head.append(element('span', '', '价格区间'), range);
      const track = element('div', 'rs-track');
      track.append(element('div', 'rs-rail'));
      const fill = element('div', 'rs-fill');
      track.append(fill);
      card.append(head, track);
      stack.append(card);
      host.append(stack);

      const MIN = 0, MAX = 1000, STEP = 10, GAP = 50;
      const v = [200, 700];
      const thumbs = [0, 1].map((i) => {
        const t = element('div', 'rs-thumb');
        t.tabIndex = 0;
        t.setAttribute('role', 'slider');
        t.setAttribute('aria-label', i === 0 ? '最低价' : '最高价');
        t.setAttribute('aria-valuemin', String(MIN));
        t.setAttribute('aria-valuemax', String(MAX));
        const tip = element('span', 'rs-tip');
        t.append(tip);
        track.append(t);
        t.addEventListener('keydown', (e) => {
          const d: Record<string, number> = { ArrowRight: STEP, ArrowUp: STEP, ArrowLeft: -STEP, ArrowDown: -STEP, PageUp: STEP * 10, PageDown: -STEP * 10 };
          if (e.key === 'Home') { e.preventDefault(); set(i, MIN); }
          else if (e.key === 'End') { e.preventDefault(); set(i, MAX); }
          else if (d[e.key] !== undefined) { e.preventDefault(); set(i, (v[i] ?? 0) + (d[e.key] ?? 0)); }
        });
        t.addEventListener('pointerdown', (e) => { e.stopPropagation(); drag = i; t.setPointerCapture(e.pointerId); t.dataset.active = 'true'; });
        t.addEventListener('pointermove', (e) => { if (drag === i) set(i, fromX(e.clientX)); });
        const end = () => { drag = -1; delete t.dataset.active; };
        t.addEventListener('pointerup', end);
        t.addEventListener('pointercancel', end);
        return { t, tip };
      });
      let drag = -1;
      const fromX = (x: number) => {
        const r = track.getBoundingClientRect();
        return MIN + ((x - r.left) / (r.width || 1)) * (MAX - MIN);
      };
      function set(i: number, val: number): void {
        let n = Math.round(val / STEP) * STEP;
        n = Math.max(MIN, Math.min(MAX, n));
        if (i === 0) n = Math.min(n, (v[1] ?? MAX) - GAP);
        else n = Math.max(n, (v[0] ?? MIN) + GAP);
        v[i] = n;
        render();
      }
      function render(): void {
        const p = v.map((x) => ((x - MIN) / (MAX - MIN)) * 100);
        fill.style.left = `${p[0]}%`;
        fill.style.width = `${(p[1] ?? 0) - (p[0] ?? 0)}%`;
        thumbs.forEach(({ t, tip }, i) => {
          t.style.left = `${p[i]}%`;
          t.setAttribute('aria-valuenow', String(v[i]));
          tip.textContent = `¥${v[i]}`;
        });
        range.textContent = `¥${v[0]} – ¥${v[1]}`;
      }
      track.addEventListener('pointerdown', (e) => {
        const x = fromX(e.clientX);
        const i = Math.abs(x - (v[0] ?? 0)) <= Math.abs(x - (v[1] ?? 0)) ? 0 : 1;
        set(i, x);
        thumbs[i]?.t.focus();
      });
      render();
      return { replay() { v[0] = 200; v[1] = 700; render(); const next = (v[0] === 200 ? 300 : 200); set(0, next); set(1, next + 400); } };
    },
  },
} satisfies DemoDefinition;
