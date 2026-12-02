import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';

export default {
  id: 'floating-label-input',
  categoryId: 'inputs',
  name: '浮动标签描边输入框',
  nameEn: 'Outlined Floating-Label Text Field',
  order: 25,
  summary: '空闲时标签作为占位符居中显示，聚焦或有内容时标签上浮缩小并嵌入边框缺口，边框加粗并染强调色，错误态显示辅助文字。',
  explanation: '像表格里的填空线：没写字时提示语躺在框里，一开始写它就缩小跳到框的上边沿，让出位置给你的字，永远不会和输入内容打架。',
  tags: ['浮动标签', 'Floating Label', 'Outlined TextField', '输入框', '描边输入', 'Material 3', 'Text Field'],
  references: {
    web: { keyword: ':placeholder-shown + :focus-within + label transform · <input> 与 <label for> 绑定 · aria-invalid / aria-describedby' },
    flutter: { keyword: 'TextField(decoration: InputDecoration(labelText, border: OutlineInputBorder, errorText))' },
    swiftui: { keyword: 'TextField + 自定义 FloatingLabel ViewModifier · @FocusState' },
    compose: { keyword: 'OutlinedTextField(label = { Text }, isError, supportingText)' },
  },
  prompt: {
    requirements: [
      '高度 56px，描边 1px（聚焦 2px，强调色）；标签空闲态 16px 垂直居中，聚焦/有值时 transform: translateY(-28px) scale(0.75)（150 ms standard），背景与页面一致以“切断”上边框。',
      '标签必须与 input 通过 for/id 关联，不可仅靠 placeholder；支持前后缀图标、字数计数与辅助/错误文案（aria-describedby），错误态边框与标签变暖红色并设置 aria-invalid="true"。',
      '浏览器自动填充时标签自动上浮；禁用态 38% 不透明度；提供表单提交校验与实时校验两种触发时机。',
    ],
    acceptance: [
      '点击、Tab 聚焦或自动填充后标签均不遮挡输入文字，失焦且为空时标签回落。',
      '输入非法邮箱失焦后进入错误态，修正后错误消失。',
    ],
  },
  preview: {
    hint: '点击输入框观察标签上浮，输入非法邮箱再失焦查看错误态。',
    styles: `
      .fl-card { width: min(100%, 20rem); padding: 20px; border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); display: grid; gap: 16px; }
      .fl-field { position: relative; display: grid; gap: 4px; }
      .fl-box { position: relative; }
      .fl-input { width: 100%; height: 56px; padding: 18px 16px 0; border-radius: 6px; border: 1px solid #71717a; background: transparent; color: #f4f4f5; font-size: 1rem; outline: none; transition: border-color 150ms; }
      .fl-input:focus { border: 2px solid #e7e5e4; padding: 17px 15px 0; }
      .fl-label { position: absolute; left: 12px; top: 16px; padding: 0 4px; color: #a1a1aa; font-size: 1rem; pointer-events: none; transform-origin: left top; transition: transform 150ms cubic-bezier(.2,0,0,1), color 150ms, background 150ms; }
      .fl-input:focus + .fl-label, .fl-input:not(:placeholder-shown) + .fl-label { transform: translateY(-26px) scale(.75); background: #18181b; color: #e7e5e4; }
      .fl-field[data-error="true"] .fl-input { border-color: #e0786b; }
      .fl-field[data-error="true"] .fl-input:focus + .fl-label, .fl-field[data-error="true"] .fl-input:not(:placeholder-shown) + .fl-label, .fl-field[data-error="true"] .fl-help { color: #e0786b; }
      .fl-help { font-size: .75rem; color: #a1a1aa; padding-left: 16px; min-height: 1rem; display: flex; justify-content: space-between; padding-right: 4px; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'fl-card');
      function field(label: string, id: string, type: string, help: string, validate?: (v: string) => string) {
        const wrap = element('div', 'fl-field');
        const box = element('div', 'fl-box');
        const input = element('input', 'fl-input');
        input.id = id; input.type = type; input.placeholder = ' ';
        input.setAttribute('aria-describedby', `${id}-help`);
        const lab = element('label', 'fl-label', label);
        lab.htmlFor = id;
        box.append(input, lab);
        const helpEl = element('div', 'fl-help');
        helpEl.id = `${id}-help`;
        const msg = element('span', '', help);
        helpEl.append(msg);
        wrap.append(box, helpEl);
        function check(): void {
          const err = validate && input.value ? validate(input.value) : '';
          wrap.dataset.error = String(!!err);
          input.setAttribute('aria-invalid', String(!!err));
          msg.textContent = err || help;
        }
        input.addEventListener('blur', check);
        input.addEventListener('input', () => { if (wrap.dataset.error === 'true') check(); });
        return { wrap, input, check };
      }
      const email = field('邮箱地址', 'fl-email', 'email', '用于接收登录验证码', (v) => (/^\S+@\S+\.\S+$/.test(v) ? '' : '请输入有效的邮箱，如 name@example.com'));
      const name = field('昵称', 'fl-name', 'text', '2–12 个字符', (v) => (v.length < 2 ? '昵称至少 2 个字符' : ''));
      card.append(email.wrap, name.wrap);
      stack.append(card);
      host.append(stack);
      let step = 0;
      return {
        replay() {
          step = (step + 1) % 3;
          if (step === 1) { email.input.value = 'name@'; email.check(); }
          else if (step === 2) { email.input.value = 'name@example.com'; email.check(); name.input.value = 'Lin'; name.check(); }
          else { email.input.value = ''; name.input.value = ''; email.check(); name.check(); }
        },
      };
    },
  },
} satisfies DemoDefinition;
