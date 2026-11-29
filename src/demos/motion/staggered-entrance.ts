import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { icon } from '../../ui/icons';
import { play } from '../../ui/preview';

export default {
  id: 'staggered-entrance',
  categoryId: 'motion',
  name: '交错入场',
  nameEn: 'Staggered Entrance',
  order: 20,
  summary: '为同组列表或卡片设置递增延迟，让元素按视觉阅读顺序如波浪般依次浮现。',
  explanation: '像接力起跑一样，第一项先动，后面每一项隔一小拍跟上，自然引导视线从上到下扫过重点。',
  tags: ['stagger', '列表', '入场', '节奏', 'cascade', '瀑布入场', 'Bento Reveal'],
  prompt: {
    requirements: [
      '按视觉阅读顺序为子项分配 40–80 ms 的递增延迟，配合 12–16 px 的短距离位移与透明度淡入（280–360 ms）。',
      '为整组动画设置总时长上限（如不超过 600 ms），长列表仅对首屏可见的前 6–8 项施加交错延迟，避免后续元素等待过久。',
      '保持容器布局尺寸稳定不抖动，重复触发时取消未完成的旧动画；prefers-reduced-motion 下直接全部呈现。',
    ],
    acceptance: [
      '元素出现顺序严格符合阅读顺序，过渡流畅不卡顿。',
      '入场期间不会引发外部容器高度跳动，快速重复点击可立即重新播放。',
    ],
  },
  preview: {
    hint: '点击「依次入场」，观察列表项的节奏延迟与轻微浮起。',
    styles: `
      .stagger-list { display: grid; gap: var(--space-2); padding: 0; margin: 0; width: min(100%, 18rem); list-style: none; }
      .stagger-row {
        display: flex; gap: var(--space-3); align-items: center; padding: 0.75rem var(--space-4);
        border-radius: var(--radius-sm); border: 1px solid var(--rule);
        background: var(--plate); color: var(--ink); font-size: 0.875rem; font-weight: 600;
        box-shadow: 0 4px 12px rgba(2, 6, 23, 0.25);
      }
      .stagger-row .ui-icon { color: var(--rust); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const list = element('ul', 'stagger-list');
      const rows = [
        { label: '核心收藏夹', glyph: 'star' },
        { label: '最近浏览记录', glyph: 'replay' },
        { label: '全部设计素材', glyph: 'image' },
      ] as const;
      const items = rows.map(({ label, glyph }) => {
        const item = element('li', 'stagger-row');
        item.append(icon(glyph), element('span', '', label));
        return item;
      });
      list.append(...items);
      const start = button('依次入场', 'demo-control demo-control-light', 'play');
      stack.append(list, start);
      host.append(stack);
      let animations: Animation[] = [];

      function cancel(): void {
        for (const animation of animations) animation.cancel();
        animations = [];
      }

      function replay(): void {
        cancel();
        items.forEach((item, index) => {
          const animation = play(item, [
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'none' },
          ], { duration: 320, delay: index * 70, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'backwards' });
          if (animation) animations.push(animation);
        });
      }
      start.addEventListener('click', replay);
      return { replay, destroy: cancel };
    },
  },
} satisfies DemoDefinition;
