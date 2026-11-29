import type { DemoDefinition } from '../../core/types';
import { button, element, setButtonLabel } from '../../ui/dom';
import { play } from '../../ui/preview';

export default {
  id: 'favorite-feedback',
  categoryId: 'micro-interactions',
  name: '收藏点赞反馈',
  nameEn: 'Favorite / Like Feedback',
  order: 10,
  summary: '点击收藏或点赞时即时切换填充态与计数，配合短促弹性缩放强化正向确认感。',
  explanation: '像在喜欢的书页夹进一枚书签，轻轻弹一下告诉你已经收好，点亮的图标留作长期状态提示。',
  tags: ['收藏', '点赞', '按压', '状态反馈', '星标', 'like', 'heart pulse', 'optimistic UI'],
  prompt: {
    requirements: [
      '采用乐观更新（Optimistic UI）立即切换图标填充态、文案与 aria-pressed 语义，无需等待网络返回。',
      '激活时对图标施加 200–250 ms 的轻微压缩再弹大（如 scale 0.8 → 1.24 → 1）动效；取消时平滑退回描边态，不播放多余弹跳。',
      '若异步保存失败，自动回滚至原状态并给出非阻塞提示与重试入口；快速连点需防抖或以最终意图为准。',
    ],
    acceptance: [
      '连续快速点击后，最终图标、文案、无障碍状态与持久化结果完全一致。',
      '在关闭动效或纯键盘操作时，仍能通过颜色、填充和文案明确区分已收藏与未收藏。',
    ],
  },
  preview: {
    hint: '点击按钮切换收藏状态，对比「收藏」时的弹跳与「取消」时的克制反馈。',
    styles: `
      .scene .favorite-example {
        min-width: min(100%, 10.5rem); gap: var(--space-3); padding: var(--space-3) var(--space-5);
        border-radius: var(--radius-full); background: var(--plate); color: var(--ink); border-color: var(--rule);
        box-shadow: 0 8px 20px rgba(2, 6, 23, 0.32);
      }
      .scene .favorite-example:hover:enabled { background: #f8fafc; }
      .favorite-example .ui-icon { width: 1.35rem; height: 1.35rem; color: var(--muted); }
      .favorite-example[aria-pressed="true"] { background: #fffbeb; border-color: #fde68a; color: #b45309; }
      .favorite-example[aria-pressed="true"] .ui-icon { fill: #fbbf24; stroke: #f59e0b; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const star = button('收藏此条', 'demo-control favorite-example', 'star');
      const status = element('p', 'demo-caption');
      status.setAttribute('aria-live', 'polite');
      stack.append(star, status);
      host.append(stack);
      let saved = false;
      let animation: Animation | undefined;

      function update(value: boolean, animate = true): void {
        animation?.cancel();
        saved = value;
        setButtonLabel(star, saved ? '已收藏' : '收藏此条', 'star');
        star.setAttribute('aria-pressed', String(saved));
        status.textContent = saved ? '已加入收藏（播放正向弹性反馈）' : '已取消收藏（直接恢复描边态）';
        const glyph = star.querySelector('svg');
        if (saved && animate && glyph) {
          animation = play(glyph, [
            { transform: 'scale(0.78)' }, { transform: 'scale(1.26)' }, { transform: 'none' },
          ], { duration: 240, easing: 'cubic-bezier(0.2, 0.85, 0.3, 1.15)' });
        }
      }
      update(false, false);
      star.addEventListener('click', () => update(!saved));
      return { replay: () => update(true), destroy: () => animation?.cancel() };
    },
  },
} satisfies DemoDefinition;
