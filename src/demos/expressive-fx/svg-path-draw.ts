import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { play } from '../../ui/preview';

export default {
  id: 'svg-path-draw',
  categoryId: 'expressive-fx',
  name: 'SVG 路径描边绘制',
  nameEn: 'SVG Path Stroke Draw',
  order: 130,
  summary: '让成功勾选图标、电子签名或品牌徽标的矢量线条沿路径顺序一笔勾勒成型。',
  explanation: '像用一支流畅的钢笔在屏幕上现场画出一个圆圈再利落打勾，比生硬弹出静态图片更有仪式感。',
  tags: ['SVG 描边', 'Stroke Draw', 'stroke-dashoffset', '成功打勾', '路径动画', 'SF Symbols Draw'],
  prompt: {
    requirements: [
      '通过 SVGPathElement.getTotalLength() 或 pathLength="100" 统一设置 stroke-dasharray，在 450–700 ms 内将 stroke-dashoffset 从全长过渡至 0 完成描边绘制。',
      '多段路径（如外圆环 + 内部对勾）按绘制顺序错开 180–240 ms 启动，配合 stroke-linecap="round" 保持端点圆润。',
      '支持随时中断并重新播放；开启 prefers-reduced-motion 时直接以 stroke-dashoffset: 0 显示完整矢量图形。',
    ],
    acceptance: [
      '线条连续流畅绘出，起止点无多余杂点或提前露头。',
      '点击重播可立即清零并再次完整勾勒，在任意屏幕缩放比下均保持矢量锐利。',
    ],
  },
  preview: {
    hint: '点击「重播绘制」，观察外圈与对勾按顺序一笔勾勒成型。',
    styles: `
      .draw-badge {
        display: grid; place-items: center; width: 6.5rem; height: 6.5rem; border-radius: 50%;
        background: rgba(16, 185, 129, 0.14); border: 1px solid rgba(52, 211, 153, 0.3);
      }
      .draw-svg { width: 4.25rem; height: 4.25rem; }
      .draw-ring, .draw-check {
        fill: none; stroke: #34d399; stroke-width: 3.5; stroke-linecap: round; stroke-linejoin: round;
        stroke-dasharray: 100; stroke-dashoffset: 0;
      }
      .draw-ring { stroke: rgba(52, 211, 153, 0.55); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const badge = element('div', 'draw-badge');
      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('viewBox', '0 0 64 64');
      svg.setAttribute('class', 'draw-svg');
      svg.setAttribute('aria-hidden', 'true');

      const ring = document.createElementNS(svgNS, 'circle');
      ring.setAttribute('cx', '32');
      ring.setAttribute('cy', '32');
      ring.setAttribute('r', '24');
      ring.setAttribute('pathLength', '100');
      ring.setAttribute('class', 'draw-ring');

      const check = document.createElementNS(svgNS, 'path');
      check.setAttribute('d', 'M20 33 L28.5 41.5 L45 24');
      check.setAttribute('pathLength', '100');
      check.setAttribute('class', 'draw-check');

      svg.append(ring, check);
      badge.append(svg);

      const replayBtn = button('重播路径绘制', 'demo-control demo-control-light', 'replay');
      const status = element('p', 'demo-caption', '外圈 420ms → 对勾延迟 220ms 接力绘制');
      stack.append(badge, replayBtn, status);
      host.append(stack);

      let a1: Animation | undefined;
      let a2: Animation | undefined;

      function draw(): void {
        a1?.cancel();
        a2?.cancel();
        a1 = play(ring, [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], {
          duration: 420, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'backwards',
        });
        a2 = play(check, [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], {
          duration: 340, delay: 220, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'backwards',
        });
      }

      replayBtn.addEventListener('click', draw);
      draw();

      return {
        replay: draw,
        destroy() {
          a1?.cancel();
          a2?.cancel();
        },
      };
    },
  },
} satisfies DemoDefinition;
