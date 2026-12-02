import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { play } from '../../ui/preview';

export default {
  id: 'shared-axis',
  categoryId: 'transitions',
  name: '共享轴平滑切换',
  nameEn: 'Shared Axis Transition',
  order: 40,
  summary: '同级步骤或标签页沿同一空间轴协同移动：旧视图滑出淡隐，新视图顺着方向滑入浮现。',
  explanation: '像翻阅摆在同一条轨道上的幻灯片：点「下一步」整体向左推进，点「上一步」则向右退回，方向感一目了然。',
  tags: ['共享轴', 'Shared Axis', 'Material 3', 'Lateral', '向导步骤', 'Tab 切换', 'View Transitions'],
  prompt: {
    requirements: [
      '判断切换方向（前进或后退）：前进时旧视图向左位移 24–32 px 并淡出，新视图从右侧 24–32 px 处滑入并淡入；后退时方向完全镜像反转。',
      '总时长控制在 280–340 ms，旧视图在前 100 ms 快速淡出，新视图随后 200 ms 缓出进入，避免两段文字重叠糊成一团。',
      '支持结合浏览器 View Transitions API 或容器内动画实现；prefers-reduced-motion 下直接切换步骤并更新无障碍进度提示。',
    ],
    acceptance: [
      '前进与后退的滑动方向与用户空间预期完全一致，无反向错觉。',
      '快速连点下一步/上一步时能立即中断旧动画并准确展示目标步骤。',
    ],
  },
  preview: {
    hint: '点击「上一步 / 下一步」，观察同级内容沿水平共享轴的镜像切换。',
    styles: `
      .axis-card {
        width: min(100%, 21.5rem); overflow: hidden; border-radius: var(--radius-md);
        border: 1px solid var(--rule); background: var(--plate); color: var(--ink);
        box-shadow: 0 16px 32px rgba(2, 6, 23, 0.4);
      }
      .axis-progress { display: flex; gap: 0.375rem; padding: var(--space-3) var(--space-4) 0; }
      .axis-dot { height: 0.25rem; flex: 1; border-radius: 999px; background: var(--wash); transition: background 200ms ease; }
      .axis-dot[data-active="true"] { background: var(--rust); }
      .axis-body { padding: var(--space-4); min-height: 7.25rem; display: grid; align-content: center; gap: 0.375rem; }
      .axis-step { font-size: 0.75rem; font-weight: 700; color: var(--rust); text-transform: uppercase; letter-spacing: 0.04em; }
      .axis-title { font-size: 1.125rem; font-weight: 750; }
      .axis-desc { font-size: 0.8125rem; color: var(--muted); line-height: 1.55; }
      .axis-foot {
        display: flex; justify-content: space-between; padding: var(--space-3) var(--space-4);
        border-top: 1px solid var(--rule); background: var(--well);
      }
      .scene .axis-btn { min-height: 2.125rem; padding: 0 var(--space-3); border-radius: var(--radius-sm); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'axis-card');
      const progress = element('div', 'axis-progress');
      const dots = [0, 1, 2].map(() => element('span', 'axis-dot'));
      progress.append(...dots);

      const body = element('div', 'axis-body');
      const stepEl = element('span', 'axis-step');
      const titleEl = element('h3', 'axis-title');
      const descEl = element('p', 'axis-desc');
      body.append(stepEl, titleEl, descEl);

      const foot = element('div', 'axis-foot');
      const prevBtn = button('上一步', 'demo-control axis-btn', 'left');
      const nextBtn = button('下一步', 'demo-control demo-control-light axis-btn', 'right');
      foot.append(prevBtn, nextBtn);
      card.append(progress, body, foot);
      stack.append(card);
      host.append(stack);

      const steps = [
        { tag: 'Step 1 / 3', title: '选择目标平台', desc: '确定面向 Web、iOS 或跨端框架，自动匹配技术约束。' },
        { tag: 'Step 2 / 3', title: '挑选核心动效', desc: '按场景组合转场、微交互与材质，保持一致的缓动语言。' },
        { tag: 'Step 3 / 3', title: '生成结构化 Prompt', desc: '一键导出含触发条件与验收清单的 AI 开发提示词。' },
      ];

      let index = 0;
      let animation: Animation | undefined;

      function go(nextIndex: number, dir: 1 | -1 | 0): void {
        animation?.cancel();
        index = nextIndex;
        const item = steps[index];
        if (!item) return;
        stepEl.textContent = item.tag;
        titleEl.textContent = item.title;
        descEl.textContent = item.desc;
        dots.forEach((dot, i) => { dot.dataset.active = String(i <= index); });
        prevBtn.disabled = index === 0;
        nextBtn.disabled = index === steps.length - 1;
        if (dir !== 0) {
          animation = play(body, [
            { opacity: 0, transform: `translateX(${dir * 28}px)` },
            { opacity: 1, transform: 'none' },
          ], { duration: 280, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
        }
      }

      prevBtn.addEventListener('click', () => { if (index > 0) go(index - 1, -1); });
      nextBtn.addEventListener('click', () => { if (index < steps.length - 1) go(index + 1, 1); });
      go(0, 0);

      return {
        replay() {
          const next = (index + 1) % steps.length;
          go(next, next === 0 ? -1 : 1);
        },
        destroy() { animation?.cancel(); },
      };
    },
  },
} satisfies DemoDefinition;
