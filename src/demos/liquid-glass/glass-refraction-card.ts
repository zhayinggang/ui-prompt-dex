import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { icon } from '../../ui/icons';

export default {
  id: 'glass-refraction-card',
  categoryId: 'liquid-glass',
  name: '液态折射高光卡',
  nameEn: 'Specular Liquid Glass Card',
  order: 30,
  summary: '玻璃卡片随指针角度实时移动镜面高光与边缘折射光泽，在深色多彩背景上呈现流动质感。',
  explanation: '像把一块弧面水晶卡拿在手里轻轻倾斜，随着光线角度变化，卡面和边沿会滑过一道柔和的反光带。',
  tags: ['液态玻璃', 'Liquid Glass', 'specular highlight', '折射高光', 'Apple Glass', '流光卡片', '3D光泽'],
  prompt: {
    requirements: [
      '结合 backdrop-filter: blur(16px–24px) saturate(160%) 与双层叠加渐变：底层承载通透雾面，顶层通过随指针坐标变化的径向/线性镜面高光（specular sheen）模拟玻璃反光。',
      '为卡片边缘绘制微弱的渐变描边高光（rim light），随指针位置产生轻微倾斜（rotateX/Y ≤ 4°）或反光偏移，保证文字始终锐利不发虚。',
      '在 prefers-reduced-transparency 与 prefers-reduced-motion 下关闭动态反光与倾角，回退为高对比度磨砂实底卡片。',
    ],
    acceptance: [
      '鼠标在卡片表面移动时镜面高光与边缘光泽平滑联动，移出后柔和回正。',
      '底层彩色光斑透过玻璃可见，但前景标题与数据依然满足可读对比度。',
    ],
  },
  preview: {
    hint: '在玻璃卡片上移动鼠标，观察镜面反光带与背景色彩的融合效果。',
    styles: `
      .refract-stage {
        position: relative; display: grid; place-items: center; width: min(100%, 23rem); height: 13.5rem;
        border-radius: var(--radius-md); overflow: clip; background: #090d1a;
        border: 1px solid var(--stage-rule); isolation: isolate;
      }
      .refract-blob-a, .refract-blob-b { position: absolute; border-radius: 50%; filter: blur(28px); z-index: -1; }
      .refract-blob-a { width: 10rem; height: 10rem; left: 8%; top: 5%; background: #6366f1; opacity: 0.75; }
      .refract-blob-b { width: 9rem; height: 9rem; right: 10%; bottom: 6%; background: #ec4899; opacity: 0.68; }
      .refract-card {
        --gx: 30%; --gy: 20%;
        position: relative; width: min(86%, 17.5rem); padding: var(--space-4) var(--space-5);
        border-radius: var(--radius-lg); overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.36);
        background: rgba(255, 255, 255, 0.14);
        backdrop-filter: blur(18px) saturate(1.7);
        box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.55), 0 18px 36px rgba(2, 6, 23, 0.45);
        color: #ffffff; transition: transform 220ms ease-out;
      }
      .refract-sheen {
        position: absolute; inset: 0; pointer-events: none;
        background: radial-gradient(12rem circle at var(--gx) var(--gy), rgba(255, 255, 255, 0.42), transparent 65%);
      }
      .refract-head { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; font-size: 0.75rem; opacity: 0.88; }
      .refract-title { position: relative; z-index: 1; margin-top: var(--space-3); font-size: 1.125rem; font-weight: 750; letter-spacing: -0.02em; }
      .refract-meta { position: relative; z-index: 1; margin-top: 0.25rem; font-size: 0.8125rem; color: rgba(248, 250, 252, 0.82); }
      @media (prefers-reduced-transparency: reduce) {
        .refract-card { background: #1e293b; backdrop-filter: none; }
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'refract-stage');
      const card = element('div', 'refract-card');
      const sheen = element('div', 'refract-sheen');
      sheen.setAttribute('aria-hidden', 'true');
      const head = element('div', 'refract-head');
      head.append(element('span', '', 'LIQUID GLASS PASS'), icon('droplet'));
      card.append(
        sheen,
        head,
        element('p', 'refract-title', '镜面折射材质卡'),
        element('p', 'refract-meta', '随光线角度流动的通透高光层'),
      );
      stage.append(element('div', 'refract-blob-a'), element('div', 'refract-blob-b'), card);
      const caption = element('p', 'demo-caption', '在卡片上滑动指针观察高光偏移');
      stack.append(stage, caption);
      host.append(stack);

      let frameId = 0;

      const onMove = (event: PointerEvent) => {
        cancelAnimationFrame(frameId);
        const rect = card.getBoundingClientRect();
        const px = ((event.clientX - rect.left) / rect.width) * 100;
        const py = ((event.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--gx', `${px.toFixed(1)}%`);
        card.style.setProperty('--gy', `${py.toFixed(1)}%`);
        const rx = ((py - 50) / 50) * -4;
        const ry = ((px - 50) / 50) * 4;
        card.style.transform = `perspective(600px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
      };

      const onLeave = () => {
        card.style.transform = 'none';
        card.style.setProperty('--gx', '30%');
        card.style.setProperty('--gy', '20%');
      };

      card.addEventListener('pointermove', onMove);
      card.addEventListener('pointerleave', onLeave);

      return {
        replay() {
          cancelAnimationFrame(frameId);
          const start = performance.now();
          function sweep(now: number): void {
            const p = Math.min((now - start) / 900, 1);
            const gx = 10 + 80 * p;
            const gy = 20 + 40 * Math.sin(p * Math.PI);
            card.style.setProperty('--gx', `${gx.toFixed(1)}%`);
            card.style.setProperty('--gy', `${gy.toFixed(1)}%`);
            if (p < 1) frameId = requestAnimationFrame(sweep);
            else onLeave();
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
