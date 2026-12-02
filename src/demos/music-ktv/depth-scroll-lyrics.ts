import type { DemoDefinition } from '../../core/types';
import { button, element, setButtonLabel } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

const lyricLines = [
  '暮色沿着海岸线慢慢铺开',
  '灯塔在雾里亮起第一束暖白',
  '海浪拍打礁石留下低沉节拍',
  '晚风把旧录音带轻轻吹转',
  '我们在星光落定前继续歌唱',
  '直到最后一拍余音融进夜色',
] as const;

export default {
  id: 'depth-scroll-lyrics',
  categoryId: 'music-ktv',
  name: '焦点放大与景深虚化滚动歌词',
  nameEn: 'Depth-of-Field Scrolling Lyrics',
  order: 12,
  summary: '当前演唱行平滑放大并保持高对比锐利，上下相邻歌词按距离阶梯降低不透明度与递增高斯模糊，点击任意行可直接跳句聚焦。',
  explanation: '像相机镜头把光圈开大对准正在唱的那一句：主角歌词又大又亮，前后几句像背景一样柔和虚化并弹性往上推。',
  tags: ['滚动歌词', '景深虚化', 'Apple Music歌词', '焦点放大', 'Blurred Lyrics', '歌词跳句', '弹性滚词'],
  references: {
    web: { keyword: 'transform: translateY() scale() · filter: blur() · staggered CSS transition-delay' },
    flutter: { keyword: 'ListWheelScrollView / CustomScrollView · ImageFiltered(ImageFilter.blur) · AnimatedScale' },
    swiftui: { keyword: 'ScrollViewReader · .scrollTransition { content, phase in content.blur(...).scaleEffect(...) }' },
    compose: { keyword: 'LazyColumn · animateScrollToItem · Modifier.blur() + graphicsLayer(scaleX, alpha)' },
  },
  prompt: {
    requirements: [
      '以左对齐或居中容器排布歌词行，当前激活行设置 scale(1.06)、纯白不透明度 1.0 与 blur(0px)；距离为 d（|i - active|）的非激活行按阶梯设置 blur(min(d * 1.4px, 4.5px)) 与 opacity(max(0.22, 0.65 - d * 0.16))。',
      '换行滚动采用 420–520 ms 弹簧缓出（cubic-bezier(0.22, 1, 0.36, 1)），并为下方跟随行施加 25–40 ms 微弱交错延迟产生波浪跟进感。',
      '点击或键盘聚焦回车任意非当前歌词行时，立即解除其模糊并平滑居中跳转；在 prefers-reduced-motion 下停用位移延迟与动态模糊过渡，直接高亮当前行。',
    ],
    acceptance: [
      '自动推进或点击任意歌词句时，激活行平稳滚至视觉黄金位且清晰锐利，其余行呈现层次分明的景深虚化。',
      '键盘可逐行聚焦并回车跳句，无文字截断或抖动重排。',
    ],
  },
  preview: {
    hint: '点击任意虚化歌词行直接跳唱聚焦，或点击「自动滚词」观察弹性推移与景深变化。',
    styles: `
      .dof-box {
        position: relative; width: min(100%, 22.5rem); height: 13.5rem; overflow: hidden;
        padding-inline: var(--space-5); border-radius: var(--radius-lg);
        border: 1px solid var(--stage-rule); background: linear-gradient(180deg, #1c1917, #141417);
      }
      .dof-box::before, .dof-box::after {
        content: ""; position: absolute; inset-inline: 0; height: 2.5rem; z-index: 2; pointer-events: none;
      }
      .dof-box::before { top: 0; background: linear-gradient(180deg, #1c1917, transparent); }
      .dof-box::after { bottom: 0; background: linear-gradient(0deg, #141417, transparent); }
      .dof-list {
        margin: 0; padding: 0; list-style: none; display: grid; gap: 0.625rem;
        transition: transform 460ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .dof-line {
        display: block; width: 100%; padding: 0.3rem 0; border: 0; background: transparent;
        text-align: start; color: #f8fafc; font-size: 0.9375rem; font-weight: 650; line-height: 1.4;
        transform-origin: left center;
        transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease, filter 380ms ease;
      }
      .dof-line[data-active="true"] {
        transform: scale(1.08); opacity: 1; filter: blur(0); font-weight: 750;
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const box = element('div', 'dof-box');
      const list = element('ul', 'dof-list');
      let active = 1;
      let timer = 0;
      let auto = false;

      const buttons = lyricLines.map((text, idx) => {
        const li = element('li');
        const btn = element('button', 'dof-line', text);
        btn.type = 'button';
        btn.addEventListener('click', () => {
          selectLine(idx);
        });
        li.append(btn);
        list.append(li);
        return btn;
      });
      box.append(list);

      const actions = element('div', 'demo-actions');
      const nextBtn = button('下一句', 'demo-control', 'down');
      const autoBtn = button('自动滚词', 'demo-control demo-control-light', 'play');
      actions.append(nextBtn, autoBtn);
      stack.append(box, actions);
      host.append(stack);

      function selectLine(next: number): void {
        active = (next + lyricLines.length) % lyricLines.length;
        const rowStep = 34;
        list.style.transform = `translateY(${82 - active * rowStep}px)`;
        buttons.forEach((btn, idx) => {
          const dist = Math.abs(idx - active);
          const isCurrent = dist === 0;
          btn.dataset.active = String(isCurrent);
          btn.setAttribute('aria-current', isCurrent ? 'true' : 'false');
          if (!isCurrent) {
            const blurPx = motionEnabled() ? Math.min(dist * 1.35, 4.2) : 0;
            const alpha = Math.max(0.24, 0.64 - dist * 0.14);
            btn.style.opacity = alpha.toFixed(2);
            btn.style.filter = `blur(${blurPx.toFixed(1)}px)`;
            btn.style.transform = 'scale(0.96)';
            btn.style.transitionDelay = motionEnabled() && idx > active ? `${Math.min(dist * 28, 90)}ms` : '0ms';
          } else {
            btn.style.opacity = '1';
            btn.style.filter = 'blur(0px)';
            btn.style.transform = 'scale(1.08)';
            btn.style.transitionDelay = '0ms';
          }
        });
      }

      function setAuto(next: boolean): void {
        window.clearInterval(timer);
        auto = next;
        setButtonLabel(autoBtn, auto ? '停止滚词' : '自动滚词', auto ? 'pause' : 'play');
        if (auto) {
          timer = window.setInterval(() => selectLine(active + 1), 1750);
        }
      }

      nextBtn.addEventListener('click', () => selectLine(active + 1));
      autoBtn.addEventListener('click', () => setAuto(!auto));
      selectLine(1);

      return {
        replay() {
          selectLine(active + 1);
        },
        destroy() { window.clearInterval(timer); },
      };
    },
  },
} satisfies DemoDefinition;
