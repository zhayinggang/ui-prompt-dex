import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { play } from '../../ui/preview';

export default {
  id: 'shake-error',
  categoryId: 'micro-interactions',
  name: '校验错误抖动反馈',
  nameEn: 'Error Shake Feedback',
  order: 80,
  summary: '表单输入错误或密码校验失败时，输入框以衰减振幅左右急促晃动并亮起错误红框与提示文案。',
  explanation: '像人本能地快速摇一下头说「不对」，一眼就能把注意力拉回出错的输入框，无需满屏寻找报错原因。',
  tags: ['错误抖动', 'Shake', '表单校验', '密码错误', 'Validation', '横向晃动', '反馈动画'],
  prompt: {
    requirements: [
      '校验失败时在 360–420 ms 内对目标输入框施加衰减横向位移关键帧（如 0 → -8px → +8px → -5px → +5px → -2px → 0），避免大幅晃动引起不适。',
      '同步将输入框边框切换为警示色，设置 aria-invalid="true" 与关联错误说明（aria-describedby），并保持焦点在错误输入框内以便用户立即修改。',
      '用户重新输入时立即清除错误态；开启 prefers-reduced-motion 时跳过横向晃动，仅高亮边框与错误提示文案。',
    ],
    acceptance: [
      '连续点击提交错误内容时每次都能可靠重播抖动反馈，不会因动画类名残留失效。',
      '读屏器能播报具体错误原因，重新键入正确格式后警示态即时解除。',
    ],
  },
  preview: {
    hint: '直接点击「验证密码」（留空或输入错误值），体验衰减抖动与红框警示。',
    styles: `
      .shake-card {
        display: grid; gap: var(--space-3); width: min(100%, 20.5rem); padding: var(--space-4);
        border-radius: var(--radius-md); border: 1px solid var(--rule);
        background: var(--plate); color: var(--ink); box-shadow: 0 14px 28px rgba(2, 6, 23, 0.36);
      }
      .shake-label { font-size: 0.8125rem; font-weight: 650; }
      .shake-input {
        width: 100%; padding: 0.5625rem 0.75rem; border-radius: var(--radius-sm);
        border: 1.5px solid var(--field-rule); background: var(--well); color: var(--ink);
        font-family: var(--app-mono); font-size: 0.875rem; transition: border-color 150ms ease, box-shadow 150ms ease;
      }
      .shake-input[aria-invalid="true"] { border-color: #e11d48; box-shadow: 0 0 0 3px rgba(225, 29, 72, 0.14); background: #fff1f2; }
      .shake-msg { font-size: 0.75rem; font-weight: 550; color: var(--muted); min-height: 1.125rem; }
      .shake-msg[data-error="true"] { color: #e11d48; }
      .shake-msg[data-ok="true"] { color: #059669; }
      .scene .shake-submit { width: 100%; background: var(--ink); border-color: var(--ink); color: #ffffff; }
    `,
    mount(host) {
      const card = element('form', 'shake-card');
      const label = element('label', 'shake-label', '安全口令（输入 1234 通过）');
      label.htmlFor = 'demo-shake-pin';
      const input = element('input', 'shake-input');
      input.id = 'demo-shake-pin';
      input.type = 'text';
      input.placeholder = '留空或输错直接点验证…';
      input.setAttribute('aria-describedby', 'demo-shake-msg');
      const msg = element('p', 'shake-msg', '输入 1234 可通过校验');
      msg.id = 'demo-shake-msg';
      msg.setAttribute('aria-live', 'polite');
      const submit = button('验证口令', 'demo-control shake-submit');
      submit.type = 'submit';
      card.append(label, input, msg, submit);
      host.append(card);

      let anim: Animation | undefined;

      function triggerShake(): void {
        anim?.cancel();
        input.setAttribute('aria-invalid', 'true');
        msg.dataset.error = 'true';
        delete msg.dataset.ok;
        msg.textContent = '口令不正确，请重新输入（正确口令为 1234）';
        anim = play(input, [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-8px)' },
          { transform: 'translateX(8px)' },
          { transform: 'translateX(-5px)' },
          { transform: 'translateX(5px)' },
          { transform: 'translateX(-2px)' },
          { transform: 'translateX(0)' },
        ], { duration: 380, easing: 'ease-in-out' });
      }

      input.addEventListener('input', () => {
        input.removeAttribute('aria-invalid');
        delete msg.dataset.error;
        delete msg.dataset.ok;
        msg.textContent = '输入 1234 可通过校验';
      });

      card.addEventListener('submit', (e) => {
        e.preventDefault();
        if (input.value.trim() === '1234') {
          input.removeAttribute('aria-invalid');
          delete msg.dataset.error;
          msg.dataset.ok = 'true';
          msg.textContent = '校验通过，身份已确认';
        } else {
          triggerShake();
          input.focus();
        }
      });

      return {
        replay: triggerShake,
        destroy() { anim?.cancel(); },
      };
    },
  },
} satisfies DemoDefinition;
