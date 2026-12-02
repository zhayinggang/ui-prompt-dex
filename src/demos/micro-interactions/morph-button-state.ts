import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { icon } from '../../ui/icons';

export default {
  id: 'morph-button-state',
  categoryId: 'micro-interactions',
  name: '按钮加载成功变形',
  nameEn: 'Loading-to-Success Button Morph',
  order: 110,
  summary: '提交按钮在「待提交 → 旋转加载中 → 绿色勾选成功 → 自动复位」多阶段间平滑变形，避免重复提交。',
  explanation: '像按下咖啡机启动键，按键先变成旋转进度灯提示正在萃取，完成后亮起绿灯打勾，整个流程都在同一颗按钮上闭环完成。',
  tags: ['按钮状态', 'Loading Button', 'Submit Morph', '防重复提交', '异步反馈', 'Success Check'],
  prompt: {
    requirements: [
      '定义清晰的状态机（idle → loading → success / error → idle）：进入 loading 态时锁定按钮防止重复提交（aria-busy="true"），平滑过渡宽度与旋转加载环；成功后切换为绿色底与勾选图标并播报无障碍状态。',
      '在 1.5–2 秒后自动或按需复位至待机态，状态切换过渡控制在 220–280 ms，保持按钮最小高度与中心对齐不跳动。',
      '开启 prefers-reduced-motion 时停止旋转加载圈，以清晰文字「提交中… / 已保存」完整传达状态。',
    ],
    acceptance: [
      '加载期间连续点击不会触发二次提交，最终稳定进入成功态并自动复位。',
      '按钮文字、颜色与图标在各状态间切换顺畅，无高度抖动。',
    ],
  },
  preview: {
    hint: '点击提交按钮，观察待机 → 加载中 → 成功勾选 → 自动复位的完整闭环。',
    styles: `
      .mbtn {
        display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem;
        min-width: 11.5rem; min-height: 3rem; padding: 0 1.375rem; border-radius: 999px;
        border: 1px solid transparent; background: #4f46e5; color: #ffffff;
        font-size: 0.875rem; font-weight: 650;
        box-shadow: 0 10px 24px rgba(79, 70, 229, 0.42);
        transition: background 240ms ease, min-width 260ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 240ms ease;
      }
      .mbtn[data-state="loading"] { min-width: 9.5rem; background: #334155; box-shadow: 0 8px 18px rgba(15, 23, 42, 0.4); cursor: progress; }
      .mbtn[data-state="success"] { min-width: 10.5rem; background: #10b981; box-shadow: 0 10px 24px rgba(16, 185, 129, 0.42); }
      .mbtn-spinner {
        width: 1rem; height: 1rem; border-radius: 50%;
        border: 2px solid rgba(255, 255, 255, 0.3); border-top-color: #ffffff;
        animation: mbtn-spin 0.7s linear infinite;
      }
      @keyframes mbtn-spin { to { transform: rotate(360deg); } }
      @media (prefers-reduced-motion: reduce) { .mbtn-spinner { animation: none; } }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const btn = element('button', 'mbtn');
      btn.type = 'button';
      const status = element('p', 'demo-caption', '点击按钮触发异步提交状态机');
      status.setAttribute('aria-live', 'polite');
      stack.append(btn, status);
      host.append(stack);

      let state: 'idle' | 'loading' | 'success' = 'idle';
      let t1: number | undefined;
      let t2: number | undefined;

      function render(): void {
        btn.dataset.state = state;
        btn.setAttribute('aria-busy', String(state === 'loading'));
        if (state === 'idle') {
          btn.replaceChildren(icon('arrow'), element('span', '', '发布组件更新'));
          status.textContent = '当前状态：待机（可点击触发）';
        } else if (state === 'loading') {
          btn.replaceChildren(element('span', 'mbtn-spinner'), element('span', '', '正在发布…'));
          status.textContent = '当前状态：提交中（已防抖锁定）';
        } else {
          btn.replaceChildren(icon('check'), element('span', '', '发布成功'));
          status.textContent = '当前状态：已成功完成，即将自动复位';
        }
      }

      function trigger(): void {
        if (state !== 'idle') return;
        window.clearTimeout(t1);
        window.clearTimeout(t2);
        state = 'loading';
        render();
        t1 = window.setTimeout(() => {
          state = 'success';
          render();
          t2 = window.setTimeout(() => {
            state = 'idle';
            render();
          }, 1600);
        }, 1000);
      }

      btn.addEventListener('click', trigger);
      render();

      return {
        replay() {
          window.clearTimeout(t1);
          window.clearTimeout(t2);
          state = 'idle';
          trigger();
        },
        destroy() {
          window.clearTimeout(t1);
          window.clearTimeout(t2);
        },
      };
    },
  },
} satisfies DemoDefinition;
