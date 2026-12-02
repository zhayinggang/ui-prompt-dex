import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'split-curtain',
  categoryId: 'mask-reveal',
  name: '中心幕布拉开揭示',
  nameEn: 'Center Split Curtain Reveal',
  order: 25,
  summary: '从中轴线向左右（或上下）两侧对称推开遮罩幕布，以庄重剧场感渐次展露完整主视觉画面。',
  explanation: '像剧院舞台正中央的大幕向两边缓缓拉开，先露出画面最核心的中轴焦点，再铺满整个视野。',
  tags: ['幕布拉开', '中轴开合', 'Split Curtain', '对开门转场', 'clip-path inset', '剧场揭示', '双开遮罩'],
  references: {
    web: { keyword: 'clip-path: inset(0 50% 0 50%) → inset(0 0% 0 0%) · dual panel translateX' },
    flutter: { keyword: 'ClipRect + Align(widthFactor) · CustomClipper symmetric rect' },
    swiftui: { keyword: 'mask(Rectangle().scaleEffect(x: anchor: .center))' },
    compose: { keyword: 'Modifier.drawWithContent { clipRect(left, top, right, bottom) }' },
  },
  prompt: {
    requirements: [
      '使用单层 clip-path: inset(0 50% 0 50%) 过渡至 inset(0 0% 0 0%)（或双侧遮挡帘分别 translateX(-100%) / translateX(100%)），时长 520–640 ms，缓动采用 cubic-bezier(0.22, 1, 0.36, 1)。',
      '被揭示底层图片可同步配合微弱缩放收敛（scale 1.06 → 1.0），增强空间纵深感且避免边缘裁切突兀。',
      '支持切换横向左右对开与纵向天地对开两种模式；在 prefers-reduced-motion 下直接切换显隐。',
    ],
    acceptance: [
      '开合过程中中轴严格居中对称，画面内容本身不被水平压扁变形。',
      '横向对开与纵向对开模式均可流畅往返触发。',
    ],
  },
  preview: {
    hint: '点击「拉开 / 合拢幕布」或切换横向/纵向开合方向。',
    styles: `
      .sc-stage {
        position: relative; width: min(100%, 21.5rem); height: 11.75rem; border-radius: var(--radius-lg);
        overflow: hidden; border: 1px solid var(--stage-rule); background: #18181b;
      }
      .sc-under {
        position: absolute; inset: 0; display: grid; place-items: center;
        color: #a1a1aa; font-size: 0.8125rem; letter-spacing: 0.08em;
      }
      .sc-reveal {
        position: absolute; inset: 0; clip-path: inset(0 50% 0 50%);
        transition: clip-path 560ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .sc-stage[data-axis="y"] .sc-reveal { clip-path: inset(50% 0 50% 0); }
      .sc-stage[data-open="true"] .sc-reveal { clip-path: inset(0 0% 0 0%); }
      .sc-reveal img {
        width: 100%; height: 100%; object-fit: cover; transform: scale(1.06);
        transition: transform 620ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .sc-stage[data-open="true"] .sc-reveal img { transform: scale(1); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'sc-stage');
      stage.dataset.open = 'true';
      stage.dataset.axis = 'x';
      const under = element('div', 'sc-under', 'INTERMISSION · 幕间休息');
      const reveal = element('div', 'sc-reveal');
      const img = element('img');
      img.src = canyon;
      img.alt = '拉开幕布后的峡谷全幅摄影';
      reveal.append(img);
      stage.append(under, reveal);

      const actions = element('div', 'demo-actions');
      const toggleBtn = button('合拢幕布', 'demo-control demo-control-light');
      const axisBtn = button('方向：左右双开', 'demo-control');
      actions.append(toggleBtn, axisBtn);
      stack.append(stage, actions);
      host.append(stack);

      let open = true;
      let axis: 'x' | 'y' = 'x';

      function sync(): void {
        stage.dataset.open = String(open);
        stage.dataset.axis = axis;
        toggleBtn.textContent = open ? '合拢幕布' : '拉开幕布';
        axisBtn.textContent = axis === 'x' ? '方向：左右双开' : '方向：上下双开';
      }

      toggleBtn.addEventListener('click', () => { open = !open; sync(); });
      axisBtn.addEventListener('click', () => {
        axis = axis === 'x' ? 'y' : 'x';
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
