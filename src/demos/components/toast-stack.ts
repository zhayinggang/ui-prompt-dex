import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { icon } from '../../ui/icons';

export default {
  id: 'toast-stack',
  categoryId: 'components',
  name: '堆叠轻提示',
  nameEn: 'Stacked Toast Notifications',
  order: 40,
  summary: '多条通知在角落以景深叠放方式依次弹入，鼠标悬停时自动展开全部条目，并支持自动消失与手动关闭。',
  explanation: '像桌面角落一摞整齐叠放的便签，最新的永远在最上面，平时不挡视线，鼠标放上去就会自动摊开让你逐条查看。',
  tags: ['轻提示', 'Toast', 'Snackbar', 'Sonner', '堆叠通知', '消息提示', 'Notification'],
  prompt: {
    requirements: [
      '新通知从边缘以 240–300 ms 弹簧缓出曲线滑入，最多保留 3 条可见；旧通知按层数向后微缩（scale 递减约 0.05）并错开纵向偏移，形成自然景深。',
      '鼠标悬停或键盘聚焦通知区时暂停自动倒计时并将堆叠卡片展开为等距列表，移开后恢复自动关闭（默认 3.5–5 秒）。',
      '使用 role="status" / aria-live="polite"（错误通知用 assertive）播报内容，每条通知保留显式关闭按钮，不抢夺用户当前输入焦点。',
    ],
    acceptance: [
      '连续触发多条提示时层叠顺序清晰、不重叠遮挡文字，超过上限时平滑移除最旧一条。',
      '悬停展开后可准确点击单条关闭按钮，不影响主页面其余区域的正常操作。',
    ],
  },
  preview: {
    hint: '连续点击「发送通知」查看景深堆叠，将鼠标悬停在通知卡片上展开全部。',
    styles: `
      .toast-stage {
        position: relative; width: min(100%, 22rem); height: 11.5rem; padding: var(--space-3);
        border-radius: var(--radius-md); border: 1px solid var(--stage-rule);
        background: rgba(2, 6, 23, 0.45); overflow: hidden;
      }
      .toast-list {
        position: absolute; inset-inline: var(--space-3); bottom: var(--space-3);
        height: 9.5rem; margin: 0; padding: 0; list-style: none;
      }
      .toast-card {
        position: absolute; inset-inline: 0; bottom: 0;
        display: flex; align-items: center; justify-content: space-between; gap: var(--space-2);
        padding: 0.6875rem 0.875rem; border-radius: var(--radius-sm);
        border: 1px solid var(--rule); background: var(--plate); color: var(--ink);
        box-shadow: 0 10px 24px rgba(2, 6, 23, 0.32);
        transform: translateY(calc(var(--idx) * -10px)) scale(calc(1 - var(--idx) * 0.05));
        opacity: calc(1 - var(--idx) * 0.16);
        z-index: calc(10 - var(--idx));
        transition: transform 260ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 240ms ease;
      }
      .toast-list:hover .toast-card,
      .toast-list:focus-within .toast-card {
        transform: translateY(calc(var(--idx) * -3.35rem)) scale(1);
        opacity: 1;
      }
      .toast-main { display: flex; align-items: center; gap: 0.5rem; font-size: 0.8125rem; font-weight: 600; min-width: 0; }
      .toast-main .ui-icon { color: #10b981; }
      .scene .toast-close { min-height: 1.75rem; min-width: 1.75rem; padding: 0; background: transparent; border-color: transparent; color: var(--muted); }
      .scene .toast-close:hover { background: var(--well); color: var(--ink); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'toast-stage');
      const list = element('ol', 'toast-list');
      list.setAttribute('aria-live', 'polite');
      stage.append(list);

      const trigger = button('发送新通知', 'demo-control demo-control-light', 'plus');
      stack.append(stage, trigger);
      host.append(stack);

      const samples = ['提示词已复制到剪贴板', '词条收藏状态已同步', '自定义词条已保存到本地', '单文件构建打包完成'];
      let seq = 0;
      let items: { id: number; text: string }[] = [];

      function render(): void {
        list.replaceChildren();
        items.forEach((entry, idx) => {
          const li = element('li', 'toast-card');
          li.style.setProperty('--idx', String(idx));
          const main = element('span', 'toast-main');
          main.append(icon('check'), element('span', '', entry.text));
          const close = button('关闭提示', 'demo-control toast-close', 'close', true);
          close.addEventListener('click', () => {
            items = items.filter((item) => item.id !== entry.id);
            render();
          });
          li.append(main, close);
          list.append(li);
        });
      }

      function pushToast(): void {
        const text = samples[seq % samples.length] ?? '操作已完成';
        seq += 1;
        items = [{ id: seq, text }, ...items].slice(0, 3);
        render();
      }

      trigger.addEventListener('click', pushToast);
      pushToast();
      pushToast();

      return {
        replay: pushToast,
      };
    },
  },
} satisfies DemoDefinition;
