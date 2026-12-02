import type { DemoDefinition } from '../../core/types';
import { button, element, setButtonLabel } from '../../ui/dom';

export default {
  id: 'infinite-marquee',
  categoryId: 'expressive-fx',
  name: '无限无缝跑马灯',
  nameEn: 'Infinite Seamless Marquee',
  order: 60,
  summary: '品牌徽标、标签流或合作列表沿水平轨道首尾相接匀速循环滚动，边缘柔和渐隐且支持悬停暂停。',
  explanation: '像机场行李传送带或新闻底部滚动条，一圈接一圈无缝循环，鼠标指上去它就贴心停住方便你仔细看。',
  tags: ['跑马灯', 'Marquee', '无限滚动', 'Logo Wall', 'mask-image', '悬停暂停', 'Seamless Loop'],
  prompt: {
    requirements: [
      '将同一组内容复制一份拼接在同一水平轨道中，通过 CSS @keyframes 将轨道从 translateX(0) 匀速平移至 translateX(-50%)，实现像素级首尾无缝循环。',
      '容器左右边缘使用 mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent) 柔和渐隐；复制的辅助轨道需标注 aria-hidden="true" 避免读屏重复朗读。',
      '支持鼠标悬停（:hover）、键盘聚焦（:focus-within）或显式开关暂停滚动；prefers-reduced-motion 下停止自动滚动并允许横向手动滑动。',
    ],
    acceptance: [
      '循环衔接处无跳帧或空白断层，边缘渐隐过渡自然。',
      '悬停或点击暂停按钮可立即定格当前滚动位置，恢复后从原位继续滑动。',
    ],
  },
  preview: {
    hint: '将鼠标悬停在滚动条上即可自动暂停，或点击下方按钮手动控制启停。',
    styles: `
      .mq-wrap {
        width: min(100%, 24rem); overflow: hidden; padding-block: var(--space-3);
        mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
        -webkit-mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
      }
      .mq-track {
        display: flex; gap: 0.625rem; width: max-content;
        animation: mq-scroll 14s linear infinite;
      }
      .mq-wrap:hover .mq-track,
      .mq-wrap[data-paused="true"] .mq-track { animation-play-state: paused; }
      @keyframes mq-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
      @media (prefers-reduced-motion: reduce) { .mq-track { animation: none; } }
      .mq-pill {
        display: inline-flex; align-items: center; gap: 0.375rem;
        padding: 0.5rem 0.875rem; border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.08); color: #f8fafc;
        font-size: 0.8125rem; font-weight: 600; white-space: nowrap;
      }
      .mq-dot { width: 0.4375rem; height: 0.4375rem; border-radius: 50%; background: #818cf8; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const wrap = element('div', 'mq-wrap');
      const track = element('div', 'mq-track');
      const labels = ['Liquid Glass', 'View Transitions', 'Spring Physics', 'Command ⌘K', 'Bento Grid', 'Micro UI'];

      function buildGroup(hidden: boolean): HTMLElement[] {
        return labels.map((text) => {
          const pill = element('span', 'mq-pill');
          if (hidden) pill.setAttribute('aria-hidden', 'true');
          pill.append(element('span', 'mq-dot'), element('span', '', text));
          return pill;
        });
      }

      track.append(...buildGroup(false), ...buildGroup(true));
      wrap.append(track);

      const toggle = button('暂停滚动', 'demo-control demo-control-light', 'pause');
      const status = element('p', 'demo-caption', '悬停在标签上也会自动暂停');
      status.setAttribute('aria-live', 'polite');
      stack.append(wrap, toggle, status);
      host.append(stack);

      let paused = false;
      function setPaused(next: boolean): void {
        paused = next;
        wrap.dataset.paused = String(paused);
        setButtonLabel(toggle, paused ? '继续滚动' : '暂停滚动', paused ? 'play' : 'pause');
        status.textContent = paused ? '跑马灯已手动暂停' : '正在匀速无缝循环（悬停可暂停）';
      }

      toggle.addEventListener('click', () => setPaused(!paused));
      return {
        replay() { setPaused(false); },
      };
    },
  },
} satisfies DemoDefinition;
