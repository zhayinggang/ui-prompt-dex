import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'liquid-wave-reveal',
  categoryId: 'mask-reveal',
  name: '液态波浪滑页揭示',
  nameEn: 'Liquid Wave Page Wipe',
  order: 42,
  summary: '侧边引导弧线随手指拖拽或触发如水珠般向内鼓起弯曲，越过临界点后液态波峰弹性涌过全屏完成引导页切换。',
  explanation: '像手指勾住屏幕边缘的一层水膜往左拉，水膜先鼓起一道圆润的波浪弧肚子，松手“啵”地一下涌满整屏换到下一页。',
  tags: ['液态滑页', 'Liquid Swipe', '波浪遮罩', 'Bezier Wave', '引导页转场', 'Onboarding Wipe', 'SVG clipPath'],
  references: {
    web: { keyword: 'SVG <clipPath> cubic Bezier d attribute · requestAnimationFrame spring' },
    flutter: { keyword: 'CustomClipper Path.cubicTo · liquid_swipe pattern' },
    swiftui: { keyword: 'Shape path.addCurve(to:control1:control2:) · DragGesture' },
    compose: { keyword: 'GenericShape { cubicTo(...) } · Animatable spring' },
  },
  prompt: {
    requirements: [
      '用三次贝塞尔曲线（cubic Bezier）构建右侧或左侧可变形遮罩边缘：平时在侧边留出微小弧形提示舌片，交互推进时弧顶控制点比上下基线超前凸出形成液态张力波峰。',
      '支持指针横向拖拽实时映射波峰曲率与垂直触点坐标，释放后若超过 35% 宽度则以弹簧曲线涌满全屏（x → 100%，曲率归零平直），否则回弹复原。',
      '提供显式「液态切页」按钮兼容键盘操作；在 prefers-reduced-motion 下省去波峰弹性振荡，改用平直滑动或淡入切换。',
    ],
    acceptance: [
      '按住侧边向右/向左拖拽时，波浪凸起顶点精准跟随手指纵向位置弯曲。',
      '点击按钮或松手完成切页后，曲线平滑展平铺满整个容器无锯齿残缺。',
    ],
  },
  preview: {
    hint: '按住画面左侧液态弧边向右拖动，或点击「触发液态涌动切页」。',
    styles: `
      .lw-stage {
        position: relative; width: min(100%, 21.5rem); height: 12rem; border-radius: var(--radius-lg);
        overflow: hidden; border: 1px solid var(--stage-rule); user-select: none; touch-action: none;
        cursor: ew-resize; background: #18181b;
      }
      .lw-page {
        position: absolute; inset: 0; display: grid; align-content: center; justify-items: center;
        gap: 6px; padding: var(--space-5); text-align: center;
      }
      .lw-page-a { background: #18181b; color: #f8fafc; }
      .lw-page-b { background: #f5f5f4; color: #1c1917; }
      .lw-page strong { font-size: 1rem; }
      .lw-page span { font-size: 0.75rem; opacity: 0.75; }
      .lw-svg { position: absolute; width: 0; height: 0; pointer-events: none; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'lw-stage');
      const clipId = `lw-clip-${Math.random().toString(36).slice(2, 8)}`;

      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'lw-svg');
      const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
      const clipPath = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath');
      clipPath.setAttribute('id', clipId);
      clipPath.setAttribute('clipPathUnits', 'objectBoundingBox');
      const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      clipPath.append(pathEl);
      defs.append(clipPath);
      svg.append(defs);

      const pageA = element('div', 'lw-page lw-page-a');
      pageA.append(element('strong', '', '01 · 深炭静谧模式'), element('span', '', '从左边缘向右拖动液态水膜揭示浅色页'));
      const pageB = element('div', 'lw-page lw-page-b');
      pageB.style.clipPath = `url(#${clipId})`;
      pageB.append(element('strong', '', '02 · 暖石晨曦模式'), element('span', '', '液态波峰已平展覆盖全屏'));

      stage.append(svg, pageA, pageB);
      const trigger = button('触发液态涌动切页', 'demo-control demo-control-light', 'replay');
      stack.append(stage, trigger);
      host.append(stack);

      let progress = 0.06;
      let centerY = 0.5;
      let opened = false;
      let dragging = false;
      let raf = 0;

      function updatePath(p: number, cy: number, bulgeScale = 1): void {
        const base = Math.max(0, Math.min(1, p));
        const bulge = Math.sin(base * Math.PI) * 0.24 * bulgeScale;
        const tipX = Math.min(1.18, base + bulge + (base < 0.1 ? 0.05 : 0));
        const topY = Math.max(0, cy - 0.34);
        const botY = Math.min(1, cy + 0.34);
        const d = base >= 0.995
          ? 'M 0 0 L 1 0 L 1 1 L 0 1 Z'
          : `M 0 0 L ${base.toFixed(3)} 0 L ${base.toFixed(3)} ${topY.toFixed(3)} C ${base.toFixed(3)} ${(cy - 0.16).toFixed(3)}, ${tipX.toFixed(3)} ${(cy - 0.12).toFixed(3)}, ${tipX.toFixed(3)} ${cy.toFixed(3)} C ${tipX.toFixed(3)} ${(cy + 0.12).toFixed(3)}, ${base.toFixed(3)} ${(cy + 0.16).toFixed(3)}, ${base.toFixed(3)} ${botY.toFixed(3)} L ${base.toFixed(3)} 1 L 0 1 Z`;
        pathEl.setAttribute('d', d);
      }

      function animateTo(targetOpen: boolean): void {
        cancelAnimationFrame(raf);
        opened = targetOpen;
        const target = opened ? 1 : 0.06;
        if (!motionEnabled()) {
          progress = target;
          updatePath(progress, 0.5, 0);
          return;
        }
        const start = progress;
        const t0 = performance.now();
        function frame(now: number): void {
          const t = Math.min(1, (now - t0) / 580);
          const eased = 1 - Math.pow(1 - t, 3);
          progress = start + (target - start) * eased;
          updatePath(progress, centerY, 1.15);
          if (t < 1) raf = requestAnimationFrame(frame);
        }
        raf = requestAnimationFrame(frame);
      }

      stage.addEventListener('pointerdown', (e) => {
        cancelAnimationFrame(raf);
        dragging = true;
        stage.setPointerCapture(e.pointerId);
      });
      stage.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const rect = stage.getBoundingClientRect();
        progress = Math.max(0.04, Math.min(0.98, (e.clientX - rect.left) / (rect.width || 1)));
        centerY = Math.max(0.2, Math.min(0.8, (e.clientY - rect.top) / (rect.height || 1)));
        updatePath(progress, centerY, 1.25);
      });
      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        animateTo(progress > 0.36);
      };
      stage.addEventListener('pointerup', endDrag);
      stage.addEventListener('pointercancel', endDrag);
      trigger.addEventListener('click', () => {
        centerY = 0.5;
        animateTo(!opened);
      });

      updatePath(progress, centerY, 1);

      return {
        replay() {
          centerY = 0.5;
          animateTo(!opened);
        },
        destroy() { cancelAnimationFrame(raf); },
      };
    },
  },
} satisfies DemoDefinition;
