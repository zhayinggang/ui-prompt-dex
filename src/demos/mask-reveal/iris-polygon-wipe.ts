import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'iris-polygon-wipe',
  categoryId: 'mask-reveal',
  name: '菱形与多边形光圈揭示',
  nameEn: 'Polygon Iris Aperture Wipe',
  order: 35,
  summary: '使用顶点数一致的菱形或六边形几何光圈遮罩从画面中心平滑扩张至覆盖四角，呈现机械镜头快门般的利落转场。',
  explanation: '像单反相机镜头里的多边形叶片光圈“咔嚓”张开，从中心一个小菱形或六边形瞬间放大撑满整张照片。',
  tags: ['菱形揭示', '多边形光圈', 'Iris Wipe', 'Diamond Reveal', 'clip-path polygon', '镜头快门', '几何遮罩'],
  references: {
    web: { keyword: 'clip-path: polygon(...) with matching vertex count' },
    flutter: { keyword: 'ClipPath + StarBorder / regular polygon CustomClipper' },
    swiftui: { keyword: 'Shape regularPolygon(sides:radius:) · AnimatableData' },
    compose: { keyword: 'RoundedPolygon (graphics-shapes) · Morph · Modifier.clip' },
  },
  prompt: {
    requirements: [
      '保证起止状态的 clip-path: polygon(...) 拥有完全相同的顶点数量与排列顺序，使浏览器或图形引擎能够对每个顶点坐标进行平滑线性插值。',
      '展开终态多边形外接半径须大于画布对角线长度（如坐标延伸至 -45% ~ 145%），确保画幅四个直角完全露出不留残边。',
      '过渡时长设定在 500–620 ms（cubic-bezier(0.22, 1, 0.36, 1)），在 prefers-reduced-motion 下退化为不透明度切换。',
    ],
    acceptance: [
      '菱形与六边形两种快门形态从中心零点扩张至铺满全框时，顶点轨迹笔直无扭曲翻转。',
      '展开完成后四个边角均无残留暗角遮挡。',
    ],
  },
  preview: {
    hint: '点击「快门开合」并切换菱形或六边形几何光圈形状。',
    styles: `
      .iris-stage {
        position: relative; width: min(100%, 21.5rem); height: 11.75rem; border-radius: var(--radius-lg);
        overflow: hidden; border: 1px solid var(--stage-rule); background: #18181b;
      }
      .iris-under {
        position: absolute; inset: 0; display: grid; place-items: center;
        color: #a1a1aa; font-family: var(--app-mono); font-size: 0.75rem;
      }
      .iris-top {
        position: absolute; inset: 0;
        transition: clip-path 560ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .iris-stage[data-shape="diamond"][data-open="false"] .iris-top {
        clip-path: polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%);
      }
      .iris-stage[data-shape="diamond"][data-open="true"] .iris-top {
        clip-path: polygon(50% -65%, 165% 50%, 50% 165%, -65% 50%);
      }
      .iris-stage[data-shape="hex"][data-open="false"] .iris-top {
        clip-path: polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%, 50% 50%, 50% 50%);
      }
      .iris-stage[data-shape="hex"][data-open="true"] .iris-top {
        clip-path: polygon(50% -70%, 160% -10%, 160% 110%, 50% 170%, -60% 110%, -60% -10%);
      }
      .iris-top img { width: 100%; height: 100%; object-fit: cover; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'iris-stage');
      stage.dataset.shape = 'diamond';
      stage.dataset.open = 'true';
      stage.append(element('div', 'iris-under', 'APERTURE CLOSED · f/16'));

      const top = element('div', 'iris-top');
      const img = element('img');
      img.src = canyon;
      img.alt = '几何光圈揭示图像';
      top.append(img);
      stage.append(top);

      const actions = element('div', 'demo-actions');
      const toggleBtn = button('收缩快门', 'demo-control demo-control-light');
      const shapeBtn = button('光圈：四边菱形', 'demo-control');
      actions.append(toggleBtn, shapeBtn);
      stack.append(stage, actions);
      host.append(stack);

      let open = true;
      let shape: 'diamond' | 'hex' = 'diamond';

      function sync(): void {
        stage.dataset.shape = shape;
        stage.dataset.open = String(open);
        toggleBtn.textContent = open ? '收缩快门' : '张开快门';
        shapeBtn.textContent = shape === 'diamond' ? '光圈：四边菱形' : '光圈：六边形叶片';
      }

      toggleBtn.addEventListener('click', () => { open = !open; sync(); });
      shapeBtn.addEventListener('click', () => {
        shape = shape === 'diamond' ? 'hex' : 'diamond';
        open = false;
        sync();
        requestAnimationFrame(() => requestAnimationFrame(() => {
          open = true;
          sync();
        }));
      });

      return {
        replay() {
          open = !open;
          sync();
        },
      };
    },
  },
} satisfies DemoDefinition;
