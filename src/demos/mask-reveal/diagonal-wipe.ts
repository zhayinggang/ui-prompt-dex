import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled, play } from '../../ui/preview';

export default {
  id: 'diagonal-wipe',
  categoryId: 'mask-reveal',
  name: '斜切幕布切页',
  nameEn: 'Diagonal Curtain Transition',
  order: 100,
  summary: '一道带斜角的品牌色幕布快速掠过视口遮蔽旧页并切换内容，再向同侧揭开露出全新页面。',
  explanation: '像电影镜头里利落的斜切转场，一块斜边色幕一扫而过完成换场，极富品牌节奏感，常用于作品集和营销官网。',
  tags: ['幕布转场', 'Curtain Transition', '斜切', 'Page Wipe', '品牌官网', 'clip-path', 'Polygon'],
  prompt: {
    requirements: [
      '采用两阶段接力动效（总时长约 650–800 ms）：阶段一（遮蔽）斜切幕布从一侧滑入覆盖全屏；在完全遮蔽的瞬间替换页面内容并重置滚动条；阶段二（揭幕）幕布继续向对侧滑出露出新页。',
      '使用 clip-path: polygon() 或倾斜伪元素构造斜边，仅动画化 transform 以保持 60fps 流畅；过渡期间禁用重复点击防止状态竞态。',
      '开启 prefers-reduced-motion 时跳过全屏幕布动画，直接切换至新页面内容。',
    ],
    acceptance: [
      '内容替换严格发生在幕布完全遮蔽画面的时间点，用户不会看到闪烁或半渲染状态。',
      '过渡结束后幕布完全移出视口且不阻挡任何点击事件。',
    ],
  },
  preview: {
    hint: '点击「切换下一章」，观看斜切幕布扫过画面完成丝滑换场。',
    styles: `
      .diag-stage {
        position: relative; width: min(100%, 22rem); height: 12rem; overflow: clip;
        border-radius: var(--radius-md); border: 1px solid var(--stage-rule);
        box-shadow: 0 16px 32px rgba(2, 6, 23, 0.42);
      }
      .diag-page {
        display: grid; place-content: center; justify-items: center; gap: 0.375rem;
        width: 100%; height: 100%; padding: var(--space-4); text-align: center;
      }
      .diag-tag { font-size: 0.75rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.8; }
      .diag-title { font-size: 1.375rem; font-weight: 800; letter-spacing: -0.02em; }
      .diag-curtain {
        position: absolute; inset: -10% -25%; pointer-events: none;
        background: linear-gradient(135deg, #4f46e5, #7c3aed);
        transform: translateX(-115%) skewX(-14deg);
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'diag-stage');
      const page = element('div', 'diag-page');
      const tag = element('span', 'diag-tag');
      const title = element('h3', 'diag-title');
      page.append(tag, title);
      const curtain = element('div', 'diag-curtain');
      curtain.setAttribute('aria-hidden', 'true');
      stage.append(page, curtain);

      const nextBtn = button('切换下一章', 'demo-control demo-control-light', 'arrow');
      stack.append(stage, nextBtn);
      host.append(stack);

      const chapters = [
        { tag: 'Chapter 01', title: '极简空间构图', bg: '#0f172a', fg: '#f8fafc' },
        { tag: 'Chapter 02', title: '液态材质光影', bg: '#eef2ff', fg: '#1e1b4b' },
        { tag: 'Chapter 03', title: '物理阻尼节奏', bg: '#064e3b', fg: '#ecfdf5' },
      ];
      let index = 0;
      let anim: Animation | undefined;

      function applyChapter(idx: number): void {
        const c = chapters[idx];
        if (!c) return;
        tag.textContent = c.tag;
        title.textContent = c.title;
        page.style.background = c.bg;
        page.style.color = c.fg;
      }

      function transitionNext(): void {
        anim?.cancel();
        const nextIdx = (index + 1) % chapters.length;
        index = nextIdx;
        if (!motionEnabled()) {
          applyChapter(index);
          return;
        }
        anim = play(curtain, [
          { transform: 'translateX(-115%) skewX(-14deg)' },
          { transform: 'translateX(0%) skewX(-14deg)' },
        ], { duration: 310, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
        if (!anim) {
          applyChapter(index);
          return;
        }
        anim.onfinish = () => {
          applyChapter(index);
          anim = play(curtain, [
            { transform: 'translateX(0%) skewX(-14deg)' },
            { transform: 'translateX(115%) skewX(-14deg)' },
          ], { duration: 340, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
        };
      }

      nextBtn.addEventListener('click', transitionNext);
      applyChapter(0);

      return {
        replay: transitionNext,
        destroy() { anim?.cancel(); },
      };
    },
  },
} satisfies DemoDefinition;
