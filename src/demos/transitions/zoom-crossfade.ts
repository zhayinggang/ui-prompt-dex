import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { play } from '../../ui/preview';

export default {
  id: 'zoom-crossfade',
  categoryId: 'transitions',
  name: '景深缩放淡切',
  nameEn: 'Depth Zoom Crossfade',
  order: 50,
  summary: '切换顶层视图或聚焦面板时，新页面伴随轻微放大与去模糊浮现，旧页面轻微退缩淡出，呈现细腻的 Z 轴纵深感。',
  explanation: '像相机镜头轻轻对焦切换画面，旧画面微微虚化退远，新画面从 95% 大小平滑清晰地推到眼前，比纯淡入淡出更有层次。',
  tags: ['缩放淡入', 'Z-Axis', 'Blur Fade', 'Crossfade', 'View Transitions', '景深切换', '顶层导航'],
  prompt: {
    requirements: [
      '新视图从 scale(0.95)、opacity(0) 与轻微 blur(4px) 过渡至清晰原尺寸（duration 280–340 ms，cubic-bezier(0.2, 0.8, 0.2, 1)）。',
      '旧视图同步向反方向缩放（如 1.03 或 0.96）并快速淡出，避免两层视图长时间重叠影响阅读。',
      '可搭配 CSS View Transitions API 的 ::view-transition-old / ::view-transition-new 自定义伪元素动画；prefers-reduced-motion 下退化为无缩放的即时切换。',
    ],
    acceptance: [
      '切换过程画面柔和连贯，文字落定后完全锐利无模糊残留。',
      '连续点击切换标签时旧动画即时取消，不出现错层卡死。',
    ],
  },
  preview: {
    hint: '点击切换不同顶层视图，感受 Z 轴缩放与轻柔对焦淡切。',
    styles: `
      .zfade-wrap { display: grid; gap: var(--space-3); width: min(100%, 21.5rem); }
      .zfade-tabs { display: flex; justify-content: center; gap: 0.375rem; }
      .zfade-viewport {
        min-height: 9.5rem; padding: var(--space-5); border-radius: var(--radius-md);
        border: 1px solid var(--stage-rule);
        background: linear-gradient(135deg, rgba(99, 102, 241, 0.22), rgba(15, 23, 42, 0.88));
        display: grid; align-content: center; gap: 0.375rem;
      }
      .zfade-badge { width: fit-content; padding: 0.1875rem 0.625rem; border-radius: 999px; background: rgba(99, 102, 241, 0.28); color: #c7d2fe; font-size: 0.75rem; font-weight: 650; }
      .zfade-title { font-size: 1.2rem; font-weight: 750; color: #ffffff; }
      .zfade-desc { font-size: 0.8125rem; color: var(--light-muted); line-height: 1.55; }
    `,
    mount(host) {
      const wrap = element('div', 'zfade-wrap');
      const tabs = element('div', 'zfade-tabs');
      const views = [
        { label: '概览', badge: 'Overview', title: '实时性能仪表盘', desc: '聚合关键指标、转化漏斗与异常告警，一眼掌握全局状态。' },
        { label: '分析', badge: 'Analytics', title: '交互留存洞察', desc: '按页面路径拆解用户停留与操作转化，定位体验瓶颈。' },
        { label: '设置', badge: 'Settings', title: '工作区与权限', desc: '集中管理成员角色、Webhook 通知与 API 密钥配置。' },
      ];
      const viewport = element('div', 'zfade-viewport');
      const badgeEl = element('span', 'zfade-badge');
      const titleEl = element('h3', 'zfade-title');
      const descEl = element('p', 'zfade-desc');
      viewport.append(badgeEl, titleEl, descEl);

      let current = 0;
      let animation: Animation | undefined;

      const btns = views.map((view, idx) => {
        const b = button(view.label, 'demo-control');
        b.addEventListener('click', () => show(idx, true));
        tabs.append(b);
        return b;
      });

      wrap.append(tabs, viewport);
      host.append(wrap);

      function show(idx: number, animate: boolean): void {
        animation?.cancel();
        current = idx;
        const v = views[idx];
        if (!v) return;
        badgeEl.textContent = v.badge;
        titleEl.textContent = v.title;
        descEl.textContent = v.desc;
        btns.forEach((b, i) => {
          b.className = i === idx ? 'demo-control demo-control-light' : 'demo-control';
        });
        if (animate) {
          animation = play(viewport, [
            { opacity: 0, transform: 'scale(0.95)', filter: 'blur(4px)' },
            { opacity: 1, transform: 'scale(1)', filter: 'blur(0)' },
          ], { duration: 300, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
        }
      }

      show(0, false);
      return {
        replay() { show((current + 1) % views.length, true); },
        destroy() { animation?.cancel(); },
      };
    },
  },
} satisfies DemoDefinition;
