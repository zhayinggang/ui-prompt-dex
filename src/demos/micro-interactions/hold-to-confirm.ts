import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { icon } from '../../ui/icons';

export default {
  id: 'hold-to-confirm',
  categoryId: 'micro-interactions',
  name: '长按确认按钮',
  nameEn: 'Hold-to-Confirm Button',
  order: 40,
  summary: '执行删除或重置等高风险操作时，要求按住按钮约 1 秒填满进度条后再触发，中途松手自动取消。',
  explanation: '像按下需要持续蓄力的安全发射键，进度条从左向右填满，防止手指误触导致不可逆损失，比二次弹窗更利落。',
  tags: ['长按确认', 'hold to confirm', '防误触', '高危操作', 'press and hold', '进度按钮', 'destructive'],
  prompt: {
    requirements: [
      '按下（pointerdown）或按住键盘 Space/Enter 键开始蓄力，按钮内部背景在 800–1200 ms 内从左向右平滑填充进度，同时微缩按压态（scale 0.98）。',
      '中途松手（pointerup / pointerleave / keyup）或失焦立即中断计时，进度条快速回退至 0%，不触发目标操作。',
      '蓄力满后触发回调、切换至已确认反馈态并同步播报无障碍状态；在按钮文案或辅助提示中明确告知需要长按的时长。',
    ],
    acceptance: [
      '短按不会触发高危动作，长按满规定时长后稳定触发一次且不重复执行。',
      '支持鼠标、触摸屏与键盘长按，指针滑出按钮区域时能够安全取消。',
    ],
  },
  preview: {
    hint: '长按下方红色按钮约 1 秒填满进度，中途松手会立即回退取消。',
    styles: `
      .hold-btn {
        position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem;
        min-width: 12.5rem; min-height: 3rem; padding: 0 var(--space-5); overflow: hidden;
        border-radius: var(--radius-md); border: 1px solid rgba(251, 113, 133, 0.45);
        background: rgba(225, 29, 72, 0.16); color: #fecdd3; font-size: 0.875rem; font-weight: 650;
        user-select: none; -webkit-user-select: none;
        transition: transform 140ms ease, border-color 140ms ease;
      }
      .hold-btn[data-holding="true"] { transform: scale(0.98); border-color: #fb7185; }
      .hold-btn[data-done="true"] { background: #10b981; border-color: #34d399; color: #ffffff; }
      .hold-fill {
        position: absolute; inset: 0; width: var(--progress, 0%); background: rgba(225, 29, 72, 0.72);
        pointer-events: none;
      }
      .hold-label { position: relative; z-index: 1; display: inline-flex; align-items: center; gap: 0.5rem; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const btn = element('button', 'hold-btn');
      btn.type = 'button';
      const fill = element('span', 'hold-fill');
      fill.setAttribute('aria-hidden', 'true');
      const label = element('span', 'hold-label');
      const text = element('span', '', '长按清除缓存');
      label.append(icon('trash'), text);
      btn.append(fill, label);
      const status = element('p', 'demo-caption', '按住约 1 秒确认，松手即取消');
      status.setAttribute('aria-live', 'polite');
      stack.append(btn, status);
      host.append(stack);

      const duration = 950;
      let frameId = 0;
      let resetTimer: number | undefined;
      let holding = false;

      function cancelHold(): void {
        if (!holding) return;
        holding = false;
        cancelAnimationFrame(frameId);
        delete btn.dataset.holding;
        btn.style.setProperty('--progress', '0%');
        if (btn.dataset.done !== 'true') status.textContent = '已松手取消，未执行操作';
      }

      function finish(): void {
        holding = false;
        cancelAnimationFrame(frameId);
        delete btn.dataset.holding;
        btn.dataset.done = 'true';
        btn.style.setProperty('--progress', '0%');
        label.replaceChildren(icon('check'), element('span', '', '已确认清除'));
        status.textContent = '长按确认成功，2 秒后自动复位';
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          delete btn.dataset.done;
          label.replaceChildren(icon('trash'), element('span', '', '长按清除缓存'));
          status.textContent = '按住约 1 秒确认，松手即取消';
        }, 2000);
      }

      function startHold(): void {
        if (holding || btn.dataset.done === 'true') return;
        holding = true;
        btn.dataset.holding = 'true';
        status.textContent = '蓄力确认中，继续按住…';
        const start = performance.now();
        function step(now: number): void {
          const progress = Math.min((now - start) / duration, 1);
          btn.style.setProperty('--progress', `${(progress * 100).toFixed(1)}%`);
          if (progress >= 1) finish();
          else frameId = requestAnimationFrame(step);
        }
        frameId = requestAnimationFrame(step);
      }

      btn.addEventListener('pointerdown', startHold);
      btn.addEventListener('pointerup', cancelHold);
      btn.addEventListener('pointerleave', cancelHold);
      btn.addEventListener('pointercancel', cancelHold);
      btn.addEventListener('keydown', (e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      });
      btn.addEventListener('keyup', (e) => {
        if (e.key === ' ' || e.key === 'Enter') cancelHold();
      });
      btn.addEventListener('blur', cancelHold);

      return {
        replay() {
          delete btn.dataset.done;
          label.replaceChildren(icon('trash'), element('span', '', '长按清除缓存'));
          startHold();
        },
        destroy() {
          cancelAnimationFrame(frameId);
          window.clearTimeout(resetTimer);
        },
      };
    },
  },
} satisfies DemoDefinition;
