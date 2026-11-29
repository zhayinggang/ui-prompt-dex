import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { icon } from '../../ui/icons';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'magnetic-button',
  categoryId: 'micro-interactions',
  name: '磁吸悬停按钮',
  nameEn: 'Magnetic Hover Button',
  order: 30,
  summary: '鼠标靠近或划过按钮时，按钮向指针方向轻微吸附偏移，移开后柔和弹回原位。',
  explanation: '像一块带微弱磁性的精致金属键帽，指针一靠近它就会微微迎上来，松开后顺滑归位，提升关键 CTA 的触感。',
  tags: ['磁吸', 'magnetic', '悬停交互', 'CTA', 'cursor follow', '微交互', '弹性归位'],
  prompt: {
    requirements: [
      '仅在支持精细指针（@media (hover: hover) and (pointer: fine)）的桌面端启用：监听 pointermove 计算指针相对按钮中心的偏移量，按 0.2–0.35 的阻尼系数限制最大位移（如 ±12 px）。',
      '仅使用 transform: translate3d() 驱动位移；指针移出（pointerleave）时以 350–450 ms 弹性曲线平滑归位至 translate3d(0, 0, 0)。',
      '避免偏移过大导致按钮逃离点击热区；开启 prefers-reduced-motion 或触屏设备时禁用磁吸位移，保留标准悬停与按压反馈。',
    ],
    acceptance: [
      '鼠标在按钮区域移动时按钮细腻跟手，移出后稳妥回到原坐标且不遮挡相邻元素。',
      '键盘聚焦与点击行为完全正常，快速划过不会残留偏移状态。',
    ],
  },
  preview: {
    hint: '将鼠标移动到按钮上并轻缓晃动，感受轻微磁吸与移出回弹效果。',
    styles: `
      .mag-zone { display: grid; place-items: center; padding: 1.75rem 2.5rem; }
      .mag-btn {
        display: inline-flex; align-items: center; gap: 0.625rem;
        min-height: 3.125rem; padding: 0 1.5rem; border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.25);
        background: linear-gradient(135deg, #4f46e5, #6366f1); color: #ffffff;
        font-size: 0.9375rem; font-weight: 650;
        box-shadow: 0 12px 28px rgba(79, 70, 229, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.3);
        transition: transform 360ms cubic-bezier(0.2, 0.9, 0.3, 1.25), box-shadow 200ms ease;
      }
      .mag-btn[data-active="true"] { transition: transform 80ms linear; box-shadow: 0 16px 34px rgba(79, 70, 229, 0.6); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const zone = element('div', 'mag-zone');
      const btn = element('button', 'mag-btn');
      btn.type = 'button';
      btn.append(icon('pointer'), element('span', '', '探索交互词典'));
      zone.append(btn);
      const status = element('p', 'demo-caption', '悬停在按钮附近即可触发磁吸吸附');
      status.setAttribute('aria-live', 'polite');
      stack.append(zone, status);
      host.append(stack);

      let timer: number | undefined;

      const onMove = (event: PointerEvent) => {
        if (!motionEnabled() || event.pointerType !== 'mouse') return;
        const rect = zone.getBoundingClientRect();
        const dx = (event.clientX - (rect.left + rect.width / 2)) * 0.28;
        const dy = (event.clientY - (rect.top + rect.height / 2)) * 0.28;
        const clamp = (v: number) => Math.max(-14, Math.min(14, v));
        btn.dataset.active = 'true';
        btn.style.transform = `translate3d(${clamp(dx).toFixed(1)}px, ${clamp(dy).toFixed(1)}px, 0)`;
      };

      const onLeave = () => {
        delete btn.dataset.active;
        btn.style.transform = 'translate3d(0, 0, 0)';
      };

      zone.addEventListener('pointermove', onMove);
      zone.addEventListener('pointerleave', onLeave);
      btn.addEventListener('click', () => {
        status.textContent = '已触发点击操作';
      });

      return {
        replay() {
          window.clearTimeout(timer);
          if (!motionEnabled()) return;
          btn.dataset.active = 'true';
          btn.style.transform = 'translate3d(12px, -6px, 0)';
          timer = window.setTimeout(() => {
            onLeave();
          }, 420);
        },
        destroy() {
          window.clearTimeout(timer);
          zone.removeEventListener('pointermove', onMove);
          zone.removeEventListener('pointerleave', onLeave);
        },
      };
    },
  },
} satisfies DemoDefinition;
