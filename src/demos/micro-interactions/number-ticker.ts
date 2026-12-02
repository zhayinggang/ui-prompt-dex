import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'number-ticker',
  categoryId: 'micro-interactions',
  name: '数字滚动计数器',
  nameEn: 'Number Ticker / Counter',
  order: 30,
  summary: '关键指标数值更新时，以缓出插值平滑滚动过渡至目标数字，并保持等宽数字对齐不抖动。',
  explanation: '像汽车里程表或看板大屏上的翻牌数字，从旧数字顺滑地滚到新数字，让增长或变化更有分量。',
  tags: ['数字滚动', '计数器', 'number ticker', 'odometer', 'count up', 'KPI', 'tabular-nums'],
  prompt: {
    requirements: [
      '使用 font-variant-numeric: tabular-nums 锁定等宽数字字形，确保滚动过程中小数点、千分位逗号和单位位置完全不左右晃动。',
      '通过 requestAnimationFrame 与 easeOutExpo / easeOutCubic 曲线在 600–900 ms 内从当前值插值到目标值，支持增减双向过渡与千分位格式化。',
      '新数值到来时立即中断上一次滚动并从当前中间值衔接；prefers-reduced-motion 下直接渲染最终数值，并为读屏器提供最终值播报。',
    ],
    acceptance: [
      '连续点击加减或切换目标值时，数字平滑衔接且最终精确停在目标值。',
      '滚动过程中整行文字宽度稳定，不引起旁边图标或单位的横向抖动。',
    ],
  },
  preview: {
    hint: '点击切换不同指标数值，观察等宽数字的缓出滚动效果。',
    styles: `
      .ticker-card {
        display: grid; justify-items: center; gap: 0.25rem; width: min(100%, 19rem);
        padding: var(--space-5); border-radius: var(--radius-lg);
        border: 1px solid var(--stage-rule); background: rgba(2, 6, 23, 0.55);
      }
      .ticker-label { font-size: 0.75rem; font-weight: 600; color: var(--light-muted); letter-spacing: 0.04em; text-transform: uppercase; }
      .ticker-value {
        font-size: 2.5rem; font-weight: 800; letter-spacing: -0.03em; color: #ffffff;
        font-variant-numeric: tabular-nums; line-height: 1.1;
      }
      .ticker-delta { font-size: 0.8125rem; font-weight: 600; color: #34d399; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'ticker-card');
      const valueEl = element('p', 'ticker-value', '1,280');
      valueEl.setAttribute('aria-live', 'polite');
      const deltaEl = element('p', 'ticker-delta', '本月活跃组件调用');
      card.append(element('span', 'ticker-label', 'Active Prompts'), valueEl, deltaEl);

      const actions = element('div', 'demo-actions');
      const addBtn = button('+ 350', 'demo-control demo-control-light');
      const surgeBtn = button('跃升至 9,840', 'demo-control');
      const resetBtn = button('重置', 'demo-control');
      actions.append(addBtn, surgeBtn, resetBtn);
      stack.append(card, actions);
      host.append(stack);

      let current = 1280;
      let target = 1280;
      let frameId = 0;

      const format = (num: number) => Math.round(num).toLocaleString('en-US');

      function animateTo(nextTarget: number): void {
        cancelAnimationFrame(frameId);
        const startVal = current;
        target = nextTarget;
        deltaEl.textContent = nextTarget >= startVal ? `目标 +${format(nextTarget - startVal)}` : `回落至 ${format(nextTarget)}`;
        if (!motionEnabled()) {
          current = target;
          valueEl.textContent = format(current);
          return;
        }
        const startTime = performance.now();
        const duration = 760;
        function tick(now: number): void {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          current = startVal + (target - startVal) * eased;
          valueEl.textContent = format(current);
          if (progress < 1) frameId = requestAnimationFrame(tick);
          else {
            current = target;
            valueEl.textContent = format(target);
          }
        }
        frameId = requestAnimationFrame(tick);
      }

      addBtn.addEventListener('click', () => animateTo(target + 350));
      surgeBtn.addEventListener('click', () => animateTo(9840));
      resetBtn.addEventListener('click', () => animateTo(1280));

      return {
        replay() {
          current = 0;
          animateTo(target || 2560);
        },
        destroy() { cancelAnimationFrame(frameId); },
      };
    },
  },
} satisfies DemoDefinition;
