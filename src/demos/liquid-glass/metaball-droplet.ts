import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { icon } from '../../ui/icons';

export default {
  id: 'metaball-droplet',
  categoryId: 'liquid-glass',
  name: 'SDF 水滴融合变形',
  nameEn: 'Liquid Metaball Droplet Merge',
  order: 50,
  summary: '借助高斯模糊与 Alpha 阈值矩阵（或 SDF 平滑并集），让两颗靠近的中性水银玻璃圆球产生丝滑液态拉丝与分离张力。',
  explanation: '像光滑石板上两滴水珠慢慢靠拢：快碰到一起时会先拉出一段圆润的液态颈部连成一体，拉开时又像有表面张力一样“啵”地断开成两颗独立圆珠。',
  tags: ['水滴融合', 'Metaball', 'SDF Smooth Union', 'Gooey Effect', 'feColorMatrix', '液态分离', 'GlassEffectContainer'],
  references: {
    web: { keyword: 'SVG <feGaussianBlur> + <feColorMatrix values="... 0 0 0 18 -7"> · WebGL SDF smin' },
    flutter: { keyword: 'ImageFiltered + ColorFilter.matrix · FragmentShader smoothMin SDF' },
    swiftui: { keyword: 'Canvas { ctx.addFilter(.alphaThreshold(min: 0.5)); ctx.addFilter(.blur(radius: 10)) }' },
    compose: { keyword: 'RenderEffect.createColorFilterEffect + BlurEffect · AGSL smin SDF' },
  },
  prompt: {
    requirements: [
      '在独立图形组上先施加高斯模糊（stdDeviation 9–12），再通过高倍率 Alpha 对比度矩阵（如 alpha * 19 - 8）将模糊交叠区的半透明边缘锐化为平滑连续的等势面轮廓。',
      '严格把 SVG gooey 滤镜作用于底层的纯中性银白/暖白水滴形体层，把图标与文字放在滤镜层上方的独立清晰层，避免文字笔画被粘连糊死。',
      '提供间距滑杆或展开切换按钮检验临界拉丝效果；在 prefers-reduced-motion 下停用弹性拉丝，直接平直排开按钮。',
    ],
    acceptance: [
      '调节圆球间距穿过临界距离时，两球之间自然浮现液态桥接弧线并顺滑断开。',
      '按钮中心图标保持 100% 锐利，不被底部融合滤镜腐蚀边缘。',
    ],
  },
  preview: {
    hint: '点击主水滴展开/聚拢子水滴，或拖动「球心间距」滑块观察临界拉丝张力。',
    styles: `
      .meta-stage {
        position: relative; display: grid; place-items: center; width: min(100%, 22.5rem); height: 11.25rem;
        border-radius: var(--radius-lg); border: 1px solid var(--stage-rule); background: #18181b; overflow: hidden;
      }
      .meta-blobs { position: relative; width: 16rem; height: 5rem; display: grid; place-items: center; }
      .meta-ball {
        position: absolute; width: 3.25rem; height: 3.25rem; border-radius: 50%;
        background: #e7e5e4;
        transition: transform 440ms cubic-bezier(0.2, 0.9, 0.3, 1.12);
      }
      .meta-icons {
        position: absolute; width: 16rem; height: 5rem; display: grid; place-items: center; pointer-events: none;
      }
      .meta-icon-slot {
        position: absolute; width: 3.25rem; height: 3.25rem; display: grid; place-items: center;
        color: #18181b; transition: transform 440ms cubic-bezier(0.2, 0.9, 0.3, 1.12);
      }
      .meta-svg { position: absolute; width: 0; height: 0; }
      .meta-controls { display: flex; align-items: center; gap: var(--space-3); width: min(100%, 22.5rem); }
      .meta-controls input { flex: 1; accent-color: #f8fafc; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'meta-stage');
      const filterId = `goo-${Math.random().toString(36).slice(2, 8)}`;

      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'meta-svg');
      svg.innerHTML = `<defs><filter id="${filterId}"><feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur"/><feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -8" result="goo"/></filter></defs>`;

      const blobs = element('div', 'meta-blobs');
      blobs.style.filter = `url(#${filterId})`;
      const leftBall = element('div', 'meta-ball');
      const centerBall = element('div', 'meta-ball');
      const rightBall = element('div', 'meta-ball');
      blobs.append(leftBall, centerBall, rightBall);

      const iconsLayer = element('div', 'meta-icons');
      const leftIcon = element('span', 'meta-icon-slot');
      leftIcon.append(icon('star'));
      const centerIcon = element('span', 'meta-icon-slot');
      centerIcon.append(icon('plus'));
      const rightIcon = element('span', 'meta-icon-slot');
      rightIcon.append(icon('copy'));
      iconsLayer.append(leftIcon, centerIcon, rightIcon);

      stage.append(svg, blobs, iconsLayer);

      const controls = element('div', 'meta-controls');
      const toggleBtn = button('聚拢融合', 'demo-control demo-control-light');
      const slider = element('input');
      slider.type = 'range';
      slider.min = '0';
      slider.max = '78';
      slider.value = '48';
      slider.setAttribute('aria-label', '水滴分离间距');
      controls.append(toggleBtn, slider);
      stack.append(stage, controls);
      host.append(stack);

      let spread = 48;

      function applySpread(px: number, instant = false): void {
        spread = px;
        slider.value = String(Math.round(px));
        const dur = instant ? '0ms' : '';
        for (const el of [leftBall, rightBall, leftIcon, rightIcon]) el.style.transitionDuration = dur;
        leftBall.style.transform = `translateX(-${px}px)`;
        rightBall.style.transform = `translateX(${px}px)`;
        leftIcon.style.transform = `translateX(-${px}px)`;
        rightIcon.style.transform = `translateX(${px}px)`;
        toggleBtn.textContent = px > 24 ? '聚拢融合' : '分离水滴';
      }

      slider.addEventListener('input', () => applySpread(slider.valueAsNumber, true));
      toggleBtn.addEventListener('click', () => applySpread(spread > 24 ? 0 : 66, false));
      applySpread(48, true);

      return {
        replay() { applySpread(spread > 24 ? 0 : 66, false); },
      };
    },
  },
} satisfies DemoDefinition;
