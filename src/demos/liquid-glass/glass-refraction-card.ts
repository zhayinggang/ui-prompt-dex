import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { icon } from '../../ui/icons';

export default {
  id: 'glass-refraction-card',
  categoryId: 'liquid-glass',
  name: '动态镜面高光描边卡',
  nameEn: 'Dynamic Specular Rim Glass Card',
  order: 30,
  summary: '玻璃卡片随指针角度实时流动柔和中性白光反光带与 1px 镜面边缘高光（Rim Light），克制呈现真实石英曲率。',
  explanation: '像把一块薄薄的磨砂水晶铭牌拿在手里微微倾斜：随着光线方向改变，卡面与 1px 细窄切边上会滑过一道干净温润的白光。',
  tags: ['动态镜面高光', '高光描边', 'Specular Rim', 'Liquid Glass', 'Rim Highlight', '边缘折光', '流光卡片'],
  references: {
    web: { keyword: 'mask-composite: exclude 1px radial rim border + subtle radial sheen (--gx, --gy)' },
    flutter: { keyword: 'CustomPainter Sweep/RadialGradient border stroke + Matrix4 gentle tilt' },
    swiftui: { keyword: '.overlay(RoundedRectangle.strokeBorder(AngularGradient / RadialGradient))' },
    compose: { keyword: 'Modifier.border(1.dp, Brush.radialGradient(center = pointerOffset))' },
  },
  prompt: {
    requirements: [
      '采用双层中性光学叠加：面内使用低强度径向白光（rgba(255,255,255,0.22)）模拟柔和漫反光，外框使用 mask-composite: exclude 裁出精确 1px 的高光描边随指针坐标游走。',
      '三维倾角严格限制在 ±3.5° 以内（perspective 700px），背景使用自然暖石或炭黑灰阶，严禁赛博紫粉光斑污染卡片色温。',
      '在 prefers-reduced-transparency 与 prefers-reduced-motion 下停用倾角与动态追光，固定展示左上 30% 静态受光边。',
    ],
    acceptance: [
      '指针划过卡片时 1px 镜面边沿与面内柔光同步滑移，移出后柔和回正。',
      '整体色调沉稳克制，前景标题与副文案清晰锐利不发虚。',
    ],
  },
  preview: {
    hint: '在玻璃卡片表面滑动鼠标，观察 1px 镜面高光描边与表面柔光随角度流转。',
    styles: `
      .refract-stage {
        position: relative; display: grid; place-items: center; width: min(100%, 23rem); height: 13rem;
        border-radius: var(--radius-lg); overflow: clip; background: #18181b;
        border: 1px solid var(--stage-rule); isolation: isolate;
      }
      .refract-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.78; z-index: -1; }
      .refract-card {
        --gx: 28%; --gy: 18%;
        position: relative; width: min(86%, 17.5rem); padding: var(--space-4) var(--space-5);
        border-radius: 16px; overflow: hidden;
        background: rgba(24, 24, 27, 0.56);
        backdrop-filter: blur(18px) saturate(1.2);
        border: 1px solid rgba(255, 255, 255, 0.16);
        box-shadow: 0 18px 36px rgba(0, 0, 0, 0.42);
        color: #f8fafc; transition: transform 220ms ease-out;
      }
      .refract-sheen {
        position: absolute; inset: 0; pointer-events: none;
        background: radial-gradient(11rem circle at var(--gx) var(--gy), rgba(255, 255, 255, 0.24), transparent 65%);
      }
      .refract-rim {
        position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none;
        background: radial-gradient(9rem circle at var(--gx) var(--gy), rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0.08) 70%);
        -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
        -webkit-mask-composite: xor;
        mask-composite: exclude;
      }
      .refract-head { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; font: 600 0.6875rem/1.2 var(--app-mono); color: rgba(248, 250, 252, 0.75); }
      .refract-title { position: relative; z-index: 1; margin-top: var(--space-3); font-size: 1.0625rem; font-weight: 750; letter-spacing: -0.02em; }
      .refract-meta { position: relative; z-index: 1; margin-top: 0.25rem; font-size: 0.8125rem; color: rgba(248, 250, 252, 0.82); }
      @media (prefers-reduced-transparency: reduce) {
        .refract-card { background: #1c1917; backdrop-filter: none; }
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'refract-stage');
      const bg = element('img', 'refract-bg');
      bg.src = canyon;
      bg.alt = '';

      const card = element('div', 'refract-card');
      const sheen = element('div', 'refract-sheen');
      const rim = element('div', 'refract-rim');
      sheen.setAttribute('aria-hidden', 'true');
      rim.setAttribute('aria-hidden', 'true');
      const head = element('div', 'refract-head');
      head.append(element('span', '', 'SPECULAR RIM · 1PX'), icon('droplet'));
      card.append(
        sheen,
        rim,
        head,
        element('p', 'refract-title', '动态镜面高光描边'),
        element('p', 'refract-meta', '随光线角度游走的克制中性石英折光'),
      );
      stage.append(bg, card);
      const caption = element('p', 'demo-caption', '在卡片上滑动指针观察 1px 边缘镜面反光');
      stack.append(stage, caption);
      host.append(stack);

      let frameId = 0;

      const onMove = (event: PointerEvent) => {
        cancelAnimationFrame(frameId);
        const rect = card.getBoundingClientRect();
        const px = ((event.clientX - rect.left) / (rect.width || 1)) * 100;
        const py = ((event.clientY - rect.top) / (rect.height || 1)) * 100;
        card.style.setProperty('--gx', `${px.toFixed(1)}%`);
        card.style.setProperty('--gy', `${py.toFixed(1)}%`);
        const rx = ((py - 50) / 50) * -3.2;
        const ry = ((px - 50) / 50) * 3.2;
        card.style.transform = `perspective(700px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
      };

      const onLeave = () => {
        card.style.transform = 'none';
        card.style.setProperty('--gx', '28%');
        card.style.setProperty('--gy', '18%');
      };

      card.addEventListener('pointermove', onMove);
      card.addEventListener('pointerleave', onLeave);

      return {
        replay() {
          cancelAnimationFrame(frameId);
          const start = performance.now();
          function sweep(now: number): void {
            const p = Math.min((now - start) / 900, 1);
            const gx = 8 + 84 * p;
            const gy = 14 + 45 * Math.sin(p * Math.PI);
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
