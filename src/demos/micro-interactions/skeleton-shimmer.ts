import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'skeleton-shimmer',
  categoryId: 'micro-interactions',
  name: '骨架屏扫光',
  nameEn: 'Skeleton Shimmer Loader',
  order: 30,
  summary: '在异步数据加载期间用等比例灰块勾勒内容轮廓，并辅以斜向高光扫过动画，随后平滑过渡至真实内容。',
  explanation: '像盖房子前先搭好清晰的脚手架，一道柔和的流光扫过提示正在施工，数据到位后直接就地替换，画面不会突然跳动。',
  tags: ['骨架屏', 'skeleton', 'shimmer', '加载占位', 'loading', '微光', 'CLS'],
  prompt: {
    requirements: [
      '骨架占位块的宽高、圆角与间距应严格匹配最终渲染的内容结构，避免数据返回时发生布局偏移（CLS）。',
      '使用 linear-gradient 搭配 background-size: 200% 100% 与 1.4–1.8 s 匀速线性扫光动画，仅对可视占位区生效。',
      '容器标注 aria-busy="true" 与无障碍加载状态说明；数据加载完毕后通过 180–240 ms 淡入切换到真实内容，并在 prefers-reduced-motion 下改用静态占位块。',
    ],
    acceptance: [
      '骨架屏与真实内容切换时外框尺寸保持一致，无明显高度跳动。',
      '加载期间屏幕阅读器可感知加载状态，加载完成后停止扫光动画不占额外渲染资源。',
    ],
  },
  preview: {
    hint: '点击「模拟加载」，体验骨架屏流光扫描并平滑切换为真实卡片。',
    styles: `
      .skel-card {
        width: min(100%, 21rem); padding: var(--space-4); border-radius: var(--radius-md);
        border: 1px solid var(--rule); background: var(--plate); color: var(--ink);
        box-shadow: 0 14px 28px rgba(2, 6, 23, 0.35);
      }
      .skel-row { display: flex; align-items: center; gap: var(--space-3); }
      .skel-avatar { width: 2.75rem; height: 2.75rem; border-radius: 999px; flex: none; }
      .skel-lines { display: grid; gap: 0.5rem; flex: 1; }
      .skel-line { height: 0.75rem; border-radius: 999px; }
      .skel-line.short { width: 58%; }
      .skel-block { height: 3.25rem; margin-top: var(--space-3); border-radius: var(--radius-sm); }
      .shimmer {
        background: linear-gradient(90deg, #e2e8f0 25%, #f8fafc 50%, #e2e8f0 75%);
        background-size: 200% 100%;
        animation: shimmer-move 1.4s linear infinite;
      }
      @keyframes shimmer-move { from { background-position: 200% 0; } to { background-position: -200% 0; } }
      @media (prefers-reduced-motion: reduce) { .shimmer { animation: none; } }
      .real-avatar {
        display: grid; place-items: center; width: 2.75rem; height: 2.75rem; border-radius: 999px;
        background: linear-gradient(135deg, #6366f1, #4f46e5); color: #ffffff; font-weight: 700; font-size: 0.875rem; flex: none;
      }
      .real-title { font-size: 0.9375rem; font-weight: 700; line-height: 1.3; }
      .real-sub { font-size: 0.75rem; color: var(--muted); }
      .real-body { margin-top: var(--space-3); padding: 0.625rem 0.75rem; border-radius: var(--radius-sm); background: var(--well); font-size: 0.8125rem; color: var(--ink); line-height: 1.5; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'skel-card');
      const skel = element('div');
      const skelTop = element('div', 'skel-row');
      const skelLines = element('div', 'skel-lines');
      skelLines.append(element('div', 'skel-line shimmer'), element('div', 'skel-line short shimmer'));
      skelTop.append(element('div', 'skel-avatar shimmer'), skelLines);
      skel.append(skelTop, element('div', 'skel-block shimmer'));

      const real = element('div');
      real.hidden = true;
      const realTop = element('div', 'skel-row');
      const realMeta = element('div');
      realMeta.append(element('p', 'real-title', '设计系统更新日志'), element('p', 'real-sub', '2 分钟前 · v2.4 发布'));
      realTop.append(element('div', 'real-avatar', 'UI'), realMeta);
      real.append(realTop, element('p', 'real-body', '新增骨架屏扫光与容器变形规范，整体布局零偏移。'));

      card.append(skel, real);
      const trigger = button('重新模拟加载', 'demo-control demo-control-light', 'replay');
      const status = element('p', 'demo-caption', '正在显示骨架屏占位…');
      status.setAttribute('aria-live', 'polite');
      stack.append(card, trigger, status);
      host.append(stack);

      let timer: number | undefined;

      function startLoad(): void {
        window.clearTimeout(timer);
        card.setAttribute('aria-busy', 'true');
        skel.hidden = false;
        real.hidden = true;
        status.textContent = '骨架屏扫光加载中（1.2 秒后渲染真实数据）';
        timer = window.setTimeout(() => {
          card.setAttribute('aria-busy', 'false');
          skel.hidden = true;
          real.hidden = false;
          status.textContent = '数据已加载完毕，无缝替换为真实内容';
        }, 1200);
      }

      trigger.addEventListener('click', startLoad);
      startLoad();

      return {
        replay: startLoad,
        destroy() { window.clearTimeout(timer); },
      };
    },
  },
} satisfies DemoDefinition;
