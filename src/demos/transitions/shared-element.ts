import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { icon } from '../../ui/icons';
import { motionEnabled, play } from '../../ui/preview';

export default {
  id: 'shared-element',
  categoryId: 'transitions',
  name: '共享元素转场',
  nameEn: 'Shared Element Transition',
  order: 10,
  summary: '让同一张卡片从列表位置平滑过渡到详情位置，返回时沿原路径收起。',
  explanation: '像用手把一张照片从桌面拿到眼前。照片一直在视野里，变的是它的位置和大小，眼睛自然能跟上。',
  tags: ['共享元素', '卡片展开', '详情页', 'FLIP', 'Hero', 'View Transitions', 'shared element'],
  coverImage: canyon,
  prompt: {
    requirements: [
      '使用稳定标识（如 view-transition-name 或 Hero tag）关联列表卡片与详情封面，保持图片比例、圆角与裁切锚点的视觉连续性。',
      '采用 FLIP 或原生 View Transitions 计算起止边界框，以 380–450 ms 的缓出曲线（如 cubic-bezier(0.2, 0.8, 0.2, 1)）完成位移与缩放，详情正文在封面接近终点时淡入。',
      '返回时反向收缩至原卡片并恢复列表滚动位置，正确处理过渡中被打断的反向点击与 prefers-reduced-motion 偏好。',
    ],
    acceptance: [
      '展开与返回过程中封面始终连续可追踪，无重复残影、白屏闪烁或排版跳位。',
      '键盘可触发展开与返回，关闭详情后焦点准确回到原触发卡片。',
      '开启减少动态效果时直接切换视图，状态与内容保持一致。',
    ],
  },
  preview: {
    hint: '点击卡片平滑展开至详情尺寸，再次点击沿原路径收起。',
    styles: `
      .shared-stage { width: 100%; display: grid; justify-items: center; gap: var(--space-4); }
      .shared-card {
        display: grid; width: min(82%, 17.5rem); padding: 0; overflow: clip;
        border-radius: var(--radius-md); border: 1px solid var(--stage-rule);
        background: var(--plate); color: var(--ink);
        text-align: start; box-shadow: 0 16px 32px rgba(2, 6, 23, 0.45);
      }
      .shared-card[aria-expanded="true"] { width: min(100%, 27.5rem); }
      .shared-photo { display: block; width: 100%; height: auto; aspect-ratio: 1.75; object-fit: cover; }
      .shared-card[aria-expanded="true"] .shared-photo { aspect-ratio: 2.16; }
      .shared-info {
        display: flex; align-items: center; justify-content: space-between;
        gap: var(--space-2); padding: var(--space-3) var(--space-4);
      }
      .shared-labels { display: grid; gap: 0.125rem; }
      .shared-name { font-size: 0.9375rem; font-weight: 700; }
      .shared-note { font-size: 0.8125rem; color: var(--muted); }
      .shared-action { display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: var(--radius-full); background: var(--rust-wash); color: var(--rust); }
      .shared-card:hover .shared-action { background: var(--rust); color: #ffffff; }
    `,
    mount(host) {
      const stage = element('div', 'shared-stage');
      const card = element('button', 'shared-card');
      card.type = 'button';
      card.setAttribute('aria-expanded', 'false');
      const photo = element('img', 'shared-photo');
      photo.src = canyon;
      photo.width = 960;
      photo.height = 640;
      photo.alt = '';
      photo.fetchPriority = 'high';
      const info = element('span', 'shared-info');
      const labels = element('span', 'shared-labels');
      const note = element('span', 'shared-note', '地貌图集 · 点击查看');
      const action = element('span', 'shared-action');
      action.append(icon('arrow'));
      labels.append(element('span', 'shared-name', '风蚀峡谷'), note);
      info.append(labels, action);
      card.append(photo, info);
      const status = element('p', 'demo-caption', '当前状态：列表卡片位置');
      status.setAttribute('aria-live', 'polite');
      stage.append(card, status);
      host.append(stage);
      let expanded = false;
      let animation: Animation | undefined;

      function draw(open: boolean): void {
        expanded = open;
        card.setAttribute('aria-expanded', String(open));
        note.textContent = open ? '一束夕光照亮层叠岩壁，再次点击收起' : '地貌图集 · 点击查看';
        status.textContent = open ? '当前状态：详情展开位置' : '当前状态：列表卡片位置';
        action.replaceChildren(icon(open ? 'left' : 'arrow'));
      }

      function animateTo(open: boolean): void {
        const before = card.getBoundingClientRect();
        animation?.cancel();
        draw(open);
        if (!motionEnabled()) return;
        const after = card.getBoundingClientRect();
        if (!after.width || !after.height) return;
        animation = play(card, [
          {
            transformOrigin: 'left top',
            transform: `translate(${before.left - after.left}px, ${before.top - after.top}px) scale(${before.width / after.width}, ${before.height / after.height})`,
          },
          { transformOrigin: 'left top', transform: 'none' },
        ], { duration: 420, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
      }

      card.addEventListener('click', () => animateTo(!expanded));
      return {
        replay() {
          animation?.cancel();
          draw(false);
          animateTo(true);
        },
        destroy() { animation?.cancel(); },
      };
    },
  },
} satisfies DemoDefinition;
