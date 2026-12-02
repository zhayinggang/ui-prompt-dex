import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled, play } from '../../ui/preview';

const CODE = '482916';

export default {
  id: 'otp-input',
  categoryId: 'inputs',
  name: '验证码分格输入框',
  nameEn: 'OTP / PIN Code Input',
  order: 45,
  summary: '6 个独立格子，输入自动跳格、退格回退、粘贴整串自动分发；完成后自动校验，错误时整排抖动并清空。',
  explanation: '像输入银行卡密码的小方格：每输一位光标自动跳到下一格，输错了退格能跳回上一格，整段验证码直接粘贴也能一次填满。',
  tags: ['验证码输入', 'OTP', 'PIN', '分格输入框', '短信验证码', 'one-time-code', 'verification code'],
  references: {
    web: { keyword: 'inputmode="numeric" · autocomplete="one-time-code" · paste 事件 · maxlength=1 · WebOTP API' },
    flutter: { keyword: 'pinput 包 · TextField × N + FocusNode · AutofillHints.oneTimeCode' },
    swiftui: { keyword: 'TextField(.textContentType(.oneTimeCode)) + @FocusState · 隐藏单输入映射到格子' },
    compose: { keyword: 'BasicTextField + decorationBox 绘制格子 · KeyboardType.NumberPassword · SMS Retriever' },
  },
  prompt: {
    requirements: [
      '6 个宽 44–48px、高 56px 的格子，间距 8px；当前格 2px 强调色描边。输入数字后自动聚焦下一格；退格在空格时回退并清除上一格；←/→ 可移动；仅接受数字（inputmode="numeric"，autocomplete="one-time-code"）。',
      '支持粘贴：截取前 6 位数字分发到各格并聚焦末格；浏览器/系统短信自动填充同样生效。',
      '填满后自动提交校验：成功时显示勾选并锁定；失败时整排 320 ms 水平抖动（±8px）、清空并回到首格，错误文案通过 aria-live 播报；提供 30–60 s 重新发送倒计时。prefers-reduced-motion 下用边框变色代替抖动。',
    ],
    acceptance: [
      '连续输入、退格、粘贴三种路径均能得到正确的格子状态与焦点位置。',
      '输入错误验证码后整排抖动并被清空，输入正确验证码（演示为 482916）显示成功。',
    ],
  },
  preview: {
    hint: '输入 6 位数字（正确码 482916），或点击「粘贴示例」；错误会抖动清空。',
    styles: `
      .otp-card { width: min(100%, 22rem); padding: 20px; border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); display: grid; gap: 14px; justify-items: center; color: #f4f4f5; }
      .otp-row { display: flex; gap: 8px; }
      .otp-cell { width: 44px; height: 56px; border-radius: 10px; border: 1px solid #71717a; background: transparent; color: #f4f4f5; text-align: center; font: 700 1.375rem var(--app-mono); outline: none; caret-color: #e7e5e4; transition: border-color 120ms; }
      .otp-cell:focus { border: 2px solid #e7e5e4; }
      .otp-row[data-state="error"] .otp-cell { border-color: #e0786b; }
      .otp-row[data-state="ok"] .otp-cell { border-color: #86b79c; color: #bbf7d0; }
      .otp-msg { font-size: .75rem; color: #a1a1aa; min-height: 1rem; }
      .otp-msg[data-kind="error"] { color: #e0786b; } .otp-msg[data-kind="ok"] { color: #86b79c; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'otp-card');
      const row = element('div', 'otp-row');
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', '6 位验证码');
      const msg = element('p', 'otp-msg', '验证码已发送，请输入 6 位数字');
      msg.setAttribute('aria-live', 'polite');
      const cells = Array.from({ length: 6 }, (_, i) => {
        const c = element('input', 'otp-cell');
        c.type = 'text'; c.inputMode = 'numeric'; c.maxLength = 1; c.autocomplete = 'one-time-code';
        c.setAttribute('aria-label', `第 ${i + 1} 位`);
        row.append(c);
        return c;
      });
      const resend = button('重新发送（30s）', 'demo-control');
      const paste = button('粘贴示例 482916', 'demo-control');
      const actions = element('div', 'demo-actions');
      actions.append(paste, resend);
      card.append(row, msg, actions);
      stack.append(card);
      host.append(stack);

      let locked = false;
      let anim: Animation | undefined;
      let timer = 0;
      let sec = 30;
      const value = () => cells.map((c) => c.value).join('');
      function fill(str: string): void {
        const d = str.replace(/\D/g, '').slice(0, 6);
        cells.forEach((c, i) => { c.value = d[i] ?? ''; });
        cells[Math.min(d.length, 5)]?.focus();
        if (d.length === 6) verify();
      }
      function verify(): void {
        if (value() === CODE) {
          locked = true; row.dataset.state = 'ok'; msg.textContent = '验证成功 ✓'; msg.dataset.kind = 'ok';
          cells.forEach((c) => { c.readOnly = true; });
        } else {
          row.dataset.state = 'error'; msg.textContent = '验证码不正确，请重新输入'; msg.dataset.kind = 'error';
          if (motionEnabled()) anim = play(row, [{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 320 });
          window.setTimeout(() => { if (locked) return; cells.forEach((c) => { c.value = ''; }); delete row.dataset.state; cells[0]?.focus(); }, 380);
        }
      }
      cells.forEach((c, i) => {
        c.addEventListener('input', () => {
          c.value = c.value.replace(/\D/g, '').slice(-1);
          if (c.value && i < 5) cells[i + 1]?.focus();
          if (value().length === 6) verify();
        });
        c.addEventListener('keydown', (e) => {
          if (e.key === 'Backspace' && !c.value && i > 0) { const p = cells[i - 1]; if (p) { p.value = ''; p.focus(); } }
          else if (e.key === 'ArrowLeft' && i > 0) cells[i - 1]?.focus();
          else if (e.key === 'ArrowRight' && i < 5) cells[i + 1]?.focus();
        });
        c.addEventListener('paste', (e) => { e.preventDefault(); fill(e.clipboardData?.getData('text') ?? ''); });
        c.addEventListener('focus', () => c.select());
      });
      function reset(): void {
        locked = false; delete row.dataset.state; delete msg.dataset.kind;
        cells.forEach((c) => { c.value = ''; c.readOnly = false; });
        msg.textContent = '验证码已发送，请输入 6 位数字';
        cells[0]?.focus();
      }
      function countdown(): void {
        window.clearInterval(timer);
        sec = 30; resend.disabled = true;
        timer = window.setInterval(() => {
          sec -= 1;
          resend.textContent = sec > 0 ? `重新发送（${sec}s）` : '重新发送';
          if (sec <= 0) { window.clearInterval(timer); resend.disabled = false; }
        }, 1000);
      }
      paste.addEventListener('click', () => { reset(); fill(CODE); });
      resend.addEventListener('click', () => { reset(); countdown(); });
      countdown();
      return {
        replay() { reset(); fill('123456'); },
        destroy() { window.clearInterval(timer); anim?.cancel(); },
      };
    },
  },
} satisfies DemoDefinition;
