import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element, setButtonLabel } from '../../ui/dom';
import { icon } from '../../ui/icons';
import { play } from '../../ui/preview';

export default {
  id: 'circle-reveal',
  categoryId: 'mask-reveal',
  name: '圆形遮罩揭示',
  nameEn: 'Circular Reveal',
  order: 10,
  summary: '让圆形可见区域从点击点或中心向外扩张，平滑揭开目标画面或新主题。',
  explanation: '像把手电筒光圈迅速调大，画面始终停在原位，光圈照到哪里，哪里就清晰显现。',
  tags: ['clip-path', '圆形裁切', '主题切换', '遮罩', 'dark mode', 'circular reveal'],
  prompt: {
    requirements: [
      '以点击坐标（或指定圆心）为原点，使用勾股定理计算到容器最远角的半径，通过 clip-path: circle() 从 0 扩展至最大半径。',
      '新旧两层保持完全一致的布局坐标系，避免揭示过程中出现内容位移或缩放失真。',
      '提供可逆向收起动效；未揭示前对被遮挡区域的交互控件禁用聚焦（inert 或 aria-hidden）。',
    ],
    acceptance: [
      '在任意屏幕宽高比和触发点位置下，圆形遮罩均能完整覆盖容器四个角落。',
      '开启 prefers-reduced-motion 时直接切换显示状态，且按钮的 aria-pressed 与视觉状态同步。',
    ],
  },
  preview: {
    hint: '点击按钮，观察图像从圆心向外扩散显现与收起。',
    styles: `
      .circle-frame {
        position: relative; display: grid; place-items: center; width: min(100%, 23rem);
        height: 12.5rem; overflow: clip; border-radius: var(--radius-md);
        border: 1px solid var(--stage-rule); background: var(--stage-deep);
        box-shadow: 0 14px 28px rgba(2, 6, 23, 0.35);
      }
      .circle-ring { position: absolute; width: 4.5rem; height: 4.5rem; border: 1px dashed rgba(148, 163, 184, 0.4); border-radius: 50%; }
      .circle-ring .ui-icon { position: absolute; inset: 0; margin: auto; color: var(--light-muted); }
      .circle-image { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; clip-path: circle(0% at 50% 50%); transition: clip-path 560ms cubic-bezier(0.2, 0.8, 0.2, 1); }
      .circle-frame[data-visible="true"] .circle-image { clip-path: circle(76% at 50% 50%); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const frame = element('div', 'circle-frame');
      const ring = element('div', 'circle-ring');
      ring.setAttribute('aria-hidden', 'true');
      ring.append(icon('image'));
      const image = element('img', 'circle-image');
      image.src = canyon;
      image.width = 960;
      image.height = 640;
      image.alt = '光照下的风蚀岩壁';
      image.setAttribute('aria-hidden', 'true');
      const toggle = button('揭示图像', 'demo-control demo-control-light', 'scan');
      toggle.setAttribute('aria-pressed', 'false');
      frame.append(ring, image);
      stack.append(frame, toggle);
      host.append(stack);
      let visible = false;
      let animation: Animation | undefined;

      function show(open: boolean): void {
        animation?.cancel();
        visible = open;
        frame.dataset.visible = String(open);
        image.setAttribute('aria-hidden', String(!open));
        toggle.setAttribute('aria-pressed', String(open));
        setButtonLabel(toggle, open ? '收起图像' : '揭示图像', 'scan');
      }

      toggle.addEventListener('click', () => show(!visible));
      return {
        replay() {
          const alreadyVisible = visible;
          show(true);
          if (alreadyVisible) {
            animation = play(image, [{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(76% at 50% 50%)' }],
              { duration: 560, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
          }
        },
        destroy() { animation?.cancel(); },
      };
    },
  },
} satisfies DemoDefinition;
