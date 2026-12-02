import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { icon } from '../../ui/icons';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'tilt-3d-parallax',
  categoryId: 'motion',
  name: '3D 视差悬浮倾角卡',
  nameEn: '3D Parallax Tilt Card',
  order: 120,
  summary: '鼠标在卡片上移动时，卡片绕中心轴产生细腻的三维倾斜，内部悬浮图层沿 Z 轴错层浮起。',
  explanation: '像把一枚印有浮雕图案的金属徽章拿在手里微微晃动，底板与前景徽标产生立体视差，松手后平稳回正。',
  tags: ['3D 倾斜', 'Tilt Card', '视差悬浮', 'translateZ', 'Vanilla Tilt', '立体卡片', 'Apple TV'],
  prompt: {
    requirements: [
      '仅在支持悬停的桌面指针设备上监听 pointermove，将指针相对中心的归一化坐标映射为克制的倾角（rotateX / rotateY 控制在 ±10° 以内），并启用 transform-style: preserve-3d。',
      '卡片内部前景徽标、标题等分层设置不同 translateZ（如 16px / 32px）以呈现立体浮雕感；指针移出时以 380 ms 缓出曲线平稳回正至 0°。',
      '开启 prefers-reduced-motion 或在触屏设备上禁用三维倾斜，保持清晰的平面卡片交互。',
    ],
    acceptance: [
      '鼠标划过四个角落时卡片朝向自然跟手，移出后不残留歪斜角度。',
      '前景元素与底板视差层次清晰，文字渲染锐利无发糊。',
    ],
  },
  preview: {
    hint: '将鼠标在卡片四个角落缓慢移动，感受底板倾斜与内部元素的立体浮起。',
    styles: `
      .tilt-wrap { perspective: 900px; padding: var(--space-2); }
      .tilt-card {
        position: relative; width: min(100%, 19.5rem); padding: var(--space-5);
        border-radius: var(--radius-lg); border: 1px solid rgba(255, 255, 255, 0.22);
        background: linear-gradient(135deg, #1e1b4b, #312e81 55%, #4f46e5);
        color: #ffffff; transform-style: preserve-3d;
        box-shadow: 0 20px 38px rgba(2, 6, 23, 0.5);
        transition: transform 360ms cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .tilt-card[data-active="true"] { transition: transform 70ms linear; }
      .tilt-badge {
        display: inline-flex; align-items: center; gap: 0.375rem;
        padding: 0.3rem 0.65rem; border-radius: 999px;
        background: rgba(255, 255, 255, 0.16); border: 1px solid rgba(255, 255, 255, 0.28);
        font-size: 0.75rem; font-weight: 650; transform: translateZ(28px);
      }
      .tilt-title { margin-top: var(--space-4); font-size: 1.25rem; font-weight: 800; letter-spacing: -0.02em; transform: translateZ(36px); }
      .tilt-desc { margin-top: 0.375rem; font-size: 0.8125rem; color: rgba(224, 231, 255, 0.85); line-height: 1.55; transform: translateZ(18px); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const wrap = element('div', 'tilt-wrap');
      const card = element('div', 'tilt-card');
      const badge = element('span', 'tilt-badge');
      badge.append(icon('layers'), element('span', '', '3D Parallax Layer'));
      card.append(
        badge,
        element('h3', 'tilt-title', '立体悬浮特性卡'),
        element('p', 'tilt-desc', '前景徽章、标题与底板分处不同 Z 轴深度，倾斜时形成真实空间错位。'),
      );
      wrap.append(card);
      const caption = element('p', 'demo-caption', '悬停并移动指针体验 3D 视差倾角');
      stack.append(wrap, caption);
      host.append(stack);

      let timer: number | undefined;

      const onMove = (e: PointerEvent) => {
        if (!motionEnabled() || e.pointerType !== 'mouse') return;
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        card.dataset.active = 'true';
        card.style.transform = `rotateX(${(-ny * 18).toFixed(1)}deg) rotateY(${(nx * 18).toFixed(1)}deg)`;
      };

      const onLeave = () => {
        delete card.dataset.active;
        card.style.transform = 'rotateX(0deg) rotateY(0deg)';
      };

      card.addEventListener('pointermove', onMove);
      card.addEventListener('pointerleave', onLeave);

      return {
        replay() {
          window.clearTimeout(timer);
          if (!motionEnabled()) return;
          card.style.transform = 'rotateX(10deg) rotateY(-12deg)';
          timer = window.setTimeout(onLeave, 520);
        },
        destroy() {
          window.clearTimeout(timer);
          card.removeEventListener('pointermove', onMove);
          card.removeEventListener('pointerleave', onLeave);
        },
      };
    },
  },
} satisfies DemoDefinition;
