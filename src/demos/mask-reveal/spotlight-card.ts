import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { icon } from '../../ui/icons';

export default {
  id: 'spotlight-card',
  categoryId: 'mask-reveal',
  name: '聚光灯悬停卡片',
  nameEn: 'Spotlight Hover Card',
  order: 40,
  summary: '指针划过卡片表面时，柔和的径向光斑随鼠标坐标实时游走并点亮边框微光。',
  explanation: '像在暗室里拿着一支柔光手电贴着磨砂金属板移动，光束所到之处表面与边缘都会亮起一层细腻的质感。',
  tags: ['聚光灯', 'spotlight', 'hover glow', '边框流光', 'Linear', 'Vercel', 'Bento', '指针追踪'],
  prompt: {
    requirements: [
      '监听卡片容器的 pointermove 事件，将相对坐标写入 CSS 变量（--x、--y），用 radial-gradient 渲染跟随指针的表面柔光与边缘高光层。',
      '指针移出（pointerleave）时在 220–300 ms 内将光斑透明度平滑淡出，避免生硬消失；仅操作 CSS 变量与 opacity，不触发布局重排。',
      '在触屏设备（pointer: coarse）或 prefers-reduced-motion 环境下隐藏动态追踪光斑，保留清晰静态边框与键盘聚焦高亮。',
    ],
    acceptance: [
      '鼠标快速划过卡片时聚光灯流畅跟手，移出后柔和消退。',
      '不遮挡卡片内文字对比度与点击事件（光斑层需设置 pointer-events: none）。',
    ],
  },
  preview: {
    hint: '将鼠标移到卡片上缓慢移动，观察聚光灯与边缘高光的实时追踪效果。',
    styles: `
      .spot-card {
        --x: 50%; --y: 50%; --spot-opacity: 0;
        position: relative; width: min(100%, 21rem); padding: var(--space-5);
        border-radius: var(--radius-lg); border: 1px solid rgba(148, 163, 184, 0.22);
        background: rgba(15, 23, 42, 0.85); color: var(--light); overflow: hidden;
        box-shadow: 0 16px 32px rgba(2, 6, 23, 0.45);
      }
      .spot-glow {
        position: absolute; inset: 0; pointer-events: none; opacity: var(--spot-opacity);
        background: radial-gradient(15rem circle at var(--x) var(--y), rgba(99, 102, 241, 0.28), transparent 72%);
        transition: opacity 240ms ease;
      }
      .spot-content { position: relative; z-index: 1; display: grid; gap: var(--space-2); }
      .spot-badge {
        display: inline-flex; align-items: center; gap: 0.375rem; width: fit-content;
        padding: 0.25rem 0.625rem; border-radius: 999px;
        background: rgba(99, 102, 241, 0.18); border: 1px solid rgba(129, 140, 248, 0.35);
        color: #c7d2fe; font-size: 0.75rem; font-weight: 600;
      }
      .spot-title { font-size: 1.0625rem; font-weight: 700; }
      .spot-desc { font-size: 0.8125rem; color: var(--light-muted); line-height: 1.6; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'spot-card');
      const glow = element('div', 'spot-glow');
      glow.setAttribute('aria-hidden', 'true');
      const content = element('div', 'spot-content');
      const badge = element('span', 'spot-badge');
      badge.append(icon('scan'), element('span', '', 'Pointer Spotlight'));
      content.append(
        badge,
        element('h3', 'spot-title', '自适应聚光灯卡片'),
        element('p', 'spot-desc', '常用于 Bento Grid 特性展示区与 SaaS 仪表盘，用柔和光晕强化交互深度。'),
      );
      card.append(glow, content);
      const status = element('p', 'demo-caption', '移动指针至卡片上方点亮聚光灯');
      stack.append(card, status);
      host.append(stack);

      let frameId = 0;

      const onMove = (event: PointerEvent) => {
        cancelAnimationFrame(frameId);
        const rect = card.getBoundingClientRect();
        const px = ((event.clientX - rect.left) / rect.width) * 100;
        const py = ((event.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--x', `${px.toFixed(1)}%`);
        card.style.setProperty('--y', `${py.toFixed(1)}%`);
        card.style.setProperty('--spot-opacity', '1');
      };
      const onLeave = () => {
        card.style.setProperty('--spot-opacity', '0');
      };

      card.addEventListener('pointermove', onMove);
      card.addEventListener('pointerleave', onLeave);

      return {
        replay() {
          cancelAnimationFrame(frameId);
          card.style.setProperty('--spot-opacity', '1');
          const start = performance.now();
          const rect = card.getBoundingClientRect();
          function sweep(now: number): void {
            const p = Math.min((now - start) / 900, 1);
            const x = rect.width * (0.15 + 0.7 * p);
            const y = rect.height * (0.3 + 0.35 * Math.sin(p * Math.PI));
            card.style.setProperty('--x', `${x}px`);
            card.style.setProperty('--y', `${y}px`);
            if (p < 1) frameId = requestAnimationFrame(sweep);
            else card.style.setProperty('--spot-opacity', '0');
          }
          frameId = requestAnimationFrame(sweep);
        },
        destroy() {
          cancelAnimationFrame(frameId);
          card.removeEventListener('pointermove', onMove);
          card.removeEventListener('pointerleave', onLeave);
        },
      };
    },
  },
} satisfies DemoDefinition;
