import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled, play } from '../../ui/preview';

const views = [
  {
    tag: 'CHAPTER 01 · QUARTZ OPTICS',
    title: '散焦对焦：水晶清晰转场',
    body: '视图切换时不靠生硬推拉，而是先将旧内容柔和散焦虚化，再从薄雾中瞬间对焦凝结出新视图。',
  },
  {
    tag: 'CHAPTER 02 · DEPTH OF FIELD',
    title: '像微单镜头重新合焦的瞬间',
    body: '峰值模糊控制在 12px–16px，伴随 0.97 → 1.0 微幅推镜，赋予扁平界面真实的光学镜头纵深。',
  },
  {
    tag: 'CHAPTER 03 · CALM READABILITY',
    title: '落定即刻清除滤镜层开销',
    body: '动画完成瞬间归零 filter: none，确保长文阅读边缘百分百锐利，不额外占用合成纹理内存。',
  },
] as const;

export default {
  id: 'defocus-crystal-transition',
  categoryId: 'liquid-glass',
  name: '散焦模糊至水晶清晰转场',
  nameEn: 'Defocus-to-Crystal Transition',
  order: 62,
  summary: '切换内容时经由柔和光学散焦峰值（blur 14px + 半透衰减）过渡，再迅速合焦还原为水晶般锐利的新画面。',
  explanation: '像转动相机对焦环换目标：旧画面先虚化成一片柔润光斑，不到半秒新画面就像对准焦距一样“唰”地变得无比清澈。',
  tags: ['散焦转场', '模糊对焦', 'Blur Transition', 'Defocus Crystal', 'filter blur', '光学合焦', '切页淡化'],
  references: {
    web: { keyword: 'Web Animations filter: blur(0 → 14px → 0) + opacity + scale(0.98 → 1)' },
    flutter: { keyword: 'AnimatedBuilder + ImageFiltered(ImageFilter.blur) bell curve' },
    swiftui: { keyword: '.transition(.blurReplace) (iOS 17+ / macOS 14+)' },
    compose: { keyword: 'AnimatedContent + Modifier.blur(animatedBlurRadius)' },
  },
  prompt: {
    requirements: [
      '采用两段对称或微偏置时间线（总时长 380–460 ms）：前半段（160 ms，ease-in）旧内容 blur(0 → 14px)、opacity(1 → 0)、scale(1 → 0.97)；切换 DOM 文本后，后半段（260 ms，cubic-bezier(0.22, 1, 0.36, 1)）新内容从 blur(14px)、opacity(0)、scale(1.02) 合焦至 blur(0px)、opacity(1)、scale(1)。',
      '动画结束回调中必须移除元素上的 filter 属性（置为 none），防止亚像素字体抗锯齿变糊或创建多余合成层。',
      '在 prefers-reduced-motion 下跳过高斯模糊插值，直接执行 160 ms 纯透明度切换。',
    ],
    acceptance: [
      '连续点击切换章节时，文字经过柔和散焦峰值自然交替，落定后笔画边缘 100% 锐利。',
      '转场期间卡片外框保持稳定不闪烁、不重排高度。',
    ],
  },
  preview: {
    hint: '点击「切换下一章（光学重对焦）」，观察文字先散焦柔化再凝结为水晶清晰态。',
    styles: `
      .dfc-card {
        display: grid; align-content: center; width: min(100%, 22.5rem); min-height: 11.25rem;
        padding: var(--space-5); border-radius: var(--radius-lg);
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(24, 24, 27, 0.72); backdrop-filter: blur(18px);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 14px 30px rgba(0, 0, 0, 0.38);
        color: #f4f4f5;
      }
      .dfc-body { display: grid; gap: 6px; }
      .dfc-body small { font: 600 0.6875rem/1.2 var(--app-mono); color: #a1a1aa; }
      .dfc-body strong { font-size: 1rem; letter-spacing: -0.015em; }
      .dfc-body p { font-size: 0.8125rem; color: #d4d4d8; line-height: 1.55; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'dfc-card');
      const body = element('div', 'dfc-body');
      const tagEl = element('small');
      const titleEl = element('strong');
      const pEl = element('p');
      body.append(tagEl, titleEl, pEl);
      card.append(body);

      const nextBtn = button('切换下一章（光学重对焦）', 'demo-control demo-control-light', 'replay');
      stack.append(card, nextBtn);
      host.append(stack);

      let idx = 0;
      let anim: Animation | undefined;

      function fill(i: number): void {
        const v = views[i % views.length];
        if (!v) return;
        tagEl.textContent = v.tag;
        titleEl.textContent = v.title;
        pEl.textContent = v.body;
      }

      function stepNext(): void {
        anim?.cancel();
        const nextIdx = (idx + 1) % views.length;
        if (!motionEnabled()) {
          idx = nextIdx;
          fill(idx);
          return;
        }
        anim = play(body, [
          { filter: 'blur(0px)', opacity: 1, transform: 'scale(1)' },
          { filter: 'blur(13px)', opacity: 0.08, transform: 'scale(0.97)' },
        ], { duration: 165, easing: 'ease-in' });
        if (!anim) {
          idx = nextIdx;
          fill(idx);
          return;
        }
        anim.onfinish = () => {
          idx = nextIdx;
          fill(idx);
          anim = play(body, [
            { filter: 'blur(13px)', opacity: 0.08, transform: 'scale(1.02)' },
            { filter: 'blur(0px)', opacity: 1, transform: 'scale(1)' },
          ], { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
          if (anim) {
            anim.onfinish = () => { body.style.filter = 'none'; };
          }
        };
      }

      fill(0);
      nextBtn.addEventListener('click', stepNext);

      return {
        replay: stepNext,
        destroy() { anim?.cancel(); },
      };
    },
  },
} satisfies DemoDefinition;
