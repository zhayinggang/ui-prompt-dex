import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'quantity-stepper',
  categoryId: 'inputs',
  name: '数量步进加减器',
  nameEn: 'Quantity Stepper',
  order: 55,
  summary: '「−  数量  +」结构的紧凑步进器：点击增减，长按连续加速，到达上下限时按钮禁用，数字变化带滚动动效。',
  explanation: '像购物车里的“− 1 +”：点一下加一，按住不放会越加越快，减到 1 或加到库存上限时按钮自己变灰。',
  tags: ['数量步进', 'Stepper', '加减器', 'Quantity Selector', '长按加速', '购物车数量', 'NumberInput'],
  references: {
    web: { keyword: 'role="spinbutton" · aria-valuenow/min/max · pointerdown 定时器 · <input type="number">' },
    flutter: { keyword: '自定义 Row(IconButton, Text, IconButton) + GestureDetector.onLongPress · number_inc_dec' },
    swiftui: { keyword: 'Stepper(value:in:step:) · Button(action:) + LongPressGesture' },
    compose: { keyword: 'Row(IconButton, AnimatedContent(count), IconButton) · detectTapGestures(onPress)' },
  },
  prompt: {
    requirements: [
      '结构：减号按钮 + 可编辑数值 + 加号按钮，控件高 36–44px，圆角 999px，每个按钮热区 ≥ 44px；到达 min 禁用「−」，到达 max 禁用「+」，并通过 aria-label 说明（“减少数量”“增加数量”）。',
      '长按加速：按住 400 ms 后以 120 ms 间隔连续步进，持续 1.2 s 后加速到 60 ms；松手、移出或失焦立即停止并清理定时器。',
      '数值变化使用 120 ms 纵向滚动过渡（旧数字上移淡出、新数字下方滑入）；直接输入时校验范围并钳制，失焦后格式化；到达上限给出行内提示“最多购买 10 件”。',
    ],
    acceptance: [
      '长按 + 号数字持续并加速增加，在上限处自动停止且按钮禁用。',
      '手动输入越界数值失焦后被钳制到合法范围。',
    ],
  },
  preview: {
    hint: '点击或按住 − / + 按钮，也可直接在数字框中输入。',
    styles: `
      .qs-card { width: min(100%, 20rem); padding: 18px; border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); color: #f4f4f5; display: grid; gap: 12px; justify-items: center; }
      .qs-title { font-size: .875rem; font-weight: 650; }
      .qs-box { display: inline-flex; align-items: center; gap: 4px; padding: 4px; border-radius: 999px; background: #27272a; border: 1px solid rgba(255,255,255,.1); }
      .qs-btn { width: 40px; height: 40px; border-radius: 50%; border: 0; background: #3f3f46; color: #f4f4f5; font-size: 1.25rem; line-height: 1; touch-action: manipulation; }
      .qs-btn:disabled { opacity: .35; cursor: not-allowed; }
      .qs-btn:not(:disabled):active { background: #52525b; }
      .qs-val { width: 3rem; height: 40px; border: 0; background: transparent; color: #f4f4f5; text-align: center; font: 700 1rem var(--app-mono); outline: none; font-variant-numeric: tabular-nums; }
      .qs-val:focus-visible { outline: 2px solid #a8a29e; border-radius: 8px; }
      .qs-hint { font-size: .75rem; color: #a1a1aa; min-height: 1rem; }
      .qs-hint[data-warn="true"] { color: #e0b068; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'qs-card');
      const MIN = 1, MAX = 10;
      let n = 3;
      const box = element('div', 'qs-box');
      const dec = button('减少数量', 'qs-btn', undefined, true);
      dec.textContent = '−';
      dec.setAttribute('aria-label', '减少数量');
      const inc = button('增加数量', 'qs-btn', undefined, true);
      inc.textContent = '+';
      inc.setAttribute('aria-label', '增加数量');
      const val = element('input', 'qs-val');
      val.type = 'text'; val.inputMode = 'numeric';
      val.setAttribute('role', 'spinbutton');
      val.setAttribute('aria-label', '数量');
      val.setAttribute('aria-valuemin', String(MIN));
      val.setAttribute('aria-valuemax', String(MAX));
      box.append(dec, val, inc);
      const hint = element('p', 'qs-hint');
      hint.setAttribute('aria-live', 'polite');
      card.append(element('p', 'qs-title', '砂岩陶瓷杯 · 单价 ¥68'), box, hint);
      stack.append(card);
      host.append(stack);

      let hold = 0;
      let rep = 0;
      let step = 0;
      function render(dir = 0): void {
        val.value = String(n);
        val.setAttribute('aria-valuenow', String(n));
        dec.disabled = n <= MIN;
        inc.disabled = n >= MAX;
        hint.dataset.warn = String(n >= MAX);
        hint.textContent = n >= MAX ? '最多购买 10 件' : `小计 ¥${n * 68}`;
        if (dir && motionEnabled()) val.animate([{ transform: `translateY(${dir * 10}px)`, opacity: 0.2 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 120, easing: 'ease-out' });
      }
      function bump(d: number): boolean {
        const nn = Math.max(MIN, Math.min(MAX, n + d));
        if (nn === n) return false;
        n = nn; render(d > 0 ? 1 : -1); return true;
      }
      function stop(): void { window.clearTimeout(hold); window.clearInterval(rep); }
      function press(d: number): void {
        stop();
        if (!bump(d)) return;
        step = 0;
        hold = window.setTimeout(() => {
          const tick = (ms: number) => {
            rep = window.setInterval(() => {
              step += 1;
              if (!bump(d)) { stop(); return; }
              if (step === 8) { window.clearInterval(rep); tick(60); }
            }, ms);
          };
          tick(120);
        }, 400);
      }
      for (const [b, d] of [[dec, -1], [inc, 1]] as const) {
        b.addEventListener('pointerdown', (e) => { if (e.button === 0) press(d); });
        for (const ev of ['pointerup', 'pointerleave', 'pointercancel', 'blur'] as const) b.addEventListener(ev, stop);
        b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bump(d); } });
      }
      val.addEventListener('keydown', (e) => { if (e.key === 'ArrowUp') { e.preventDefault(); bump(1); } else if (e.key === 'ArrowDown') { e.preventDefault(); bump(-1); } });
      val.addEventListener('change', () => { const x = parseInt(val.value, 10); n = Number.isNaN(x) ? n : Math.max(MIN, Math.min(MAX, x)); render(); });
      render();
      return {
        replay() { n = n >= MAX ? MIN : n + 3 > MAX ? MAX : n + 3; render(1); },
        destroy: stop,
      };
    },
  },
} satisfies DemoDefinition;
