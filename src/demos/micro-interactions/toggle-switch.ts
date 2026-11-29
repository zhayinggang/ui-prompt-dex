import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';

export default {
  id: 'toggle-switch',
  categoryId: 'micro-interactions',
  name: '开关切换',
  nameEn: 'Toggle Switch',
  order: 20,
  summary: '通过滑块位移动效、轨道变色与语义状态同步，清晰表达二选一开关设置。',
  explanation: '像拨动墙上的物理开关，圆钮滑到另一侧的同时轨道点亮，看位置和颜色一眼就能确认开启状态。',
  tags: ['switch', '设置', '二值', '状态反馈', 'toggle', '滑动开关'],
  prompt: {
    requirements: [
      '使用 role="switch" 与 aria-checked（或原生开关控件）保持无障碍语义同步，开关标签文案保持固定，仅变化状态描述。',
      '滑块平移（180–220 ms 缓出曲线）与轨道背景色过渡同步进行，按压时可加入轻微横向拉伸反馈，确保无滞后感。',
      '保证足够的点击热区（至少 44×44 px），完整支持空格/回车键切换与高对比度聚焦环。',
    ],
    acceptance: [
      '鼠标点击与键盘空格均能可靠切换，读屏器准确播报名称与开关状态。',
      '连续快速切换时滑块平滑折返，最终状态与底层布尔值完全一致。',
    ],
  },
  preview: {
    hint: '点击开关或聚焦后按空格键，体验滑块与轨道的同步反馈。',
    styles: `
      .switch-sample {
        display: flex; align-items: center; justify-content: space-between;
        gap: var(--space-4); width: min(100%, 20rem); padding: var(--space-4);
        border-radius: var(--radius-md); border: 1px solid var(--rule);
        background: var(--plate); color: var(--ink);
        box-shadow: 0 12px 24px rgba(2, 6, 23, 0.35);
      }
      .switch-caption { font-size: 0.8125rem; color: var(--muted); margin-top: 0.125rem; }
      .switch-control {
        position: relative; width: 3.5rem; min-width: 3.5rem; height: 2.125rem;
        border: 1px solid transparent; border-radius: 999px; background: var(--field-rule);
        transition: background 200ms ease;
      }
      .switch-control[aria-checked="true"] { background: var(--rust); }
      .switch-thumb {
        position: absolute; inset-block-start: 50%; inset-inline-start: 0.2rem;
        width: 1.625rem; height: 1.625rem; border-radius: 50%; background: #ffffff;
        box-shadow: 0 2px 6px rgba(15, 23, 42, 0.22);
        transform: translateY(-50%); transition: transform 200ms cubic-bezier(0.2, 0.85, 0.3, 1.1);
      }
      .switch-control[aria-checked="true"] .switch-thumb { transform: translate(1.425rem, -50%); }
      .switch-control:focus-visible { outline: 2px solid var(--rust); outline-offset: 3px; }
    `,
    mount(host) {
      const sample = element('div', 'switch-sample');
      const text = element('div');
      const status = element('p', 'switch-caption', '已关闭');
      text.append(element('strong', '', '桌面实时通知'), status);
      const toggle = element('button', 'switch-control');
      toggle.type = 'button';
      toggle.setAttribute('role', 'switch');
      toggle.setAttribute('aria-label', '桌面实时通知');
      toggle.setAttribute('aria-checked', 'false');
      toggle.append(element('span', 'switch-thumb'));
      sample.append(text, toggle);
      host.append(sample);
      let enabled = false;

      function flip(): void {
        enabled = !enabled;
        toggle.setAttribute('aria-checked', String(enabled));
        status.textContent = enabled ? '已开启' : '已关闭';
      }
      toggle.addEventListener('click', flip);
      return { replay: flip };
    },
  },
} satisfies DemoDefinition;
