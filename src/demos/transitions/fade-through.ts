import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled, play } from '../../ui/preview';

export default {
  id: 'fade-through',
  categoryId: 'transitions',
  name: '淡出再淡入转场',
  nameEn: 'Fade Through Transition',
  order: 70,
  summary: '在不相关联的顶层页面间切换时，旧页面先完全淡出，随后新页面伴随轻微放大淡入，避免版式互相干扰。',
  explanation: '像舞台换景时先把灯光暗下来撤走旧布景，再柔和亮灯推上新布景，两套毫无关系的画面绝不会糊在一起。',
  tags: ['Fade Through', '淡出淡入', 'Material 3', 'Top Level', '顶层导航', '底部标签切换'],
  prompt: {
    requirements: [
      '采用两段式串行时序（总时长约 300 ms）：前 30%（约 90 ms）旧页面线性淡出至 opacity: 0；后 70%（约 210 ms）新页面从 opacity: 0 与 scale(0.92) 缓出至完全显现。',
      '新旧页面不发生交叉重叠，确保结构差异大的两个视图（如列表页与个人中心）切换干净利落。',
      '连续快速点击不同标签时立即取消未完成的过渡并直达最终目标；prefers-reduced-motion 下直接切换内容。',
    ],
    acceptance: [
      '旧页面完全消失后新页面才开始显现，无两段文字叠影混杂。',
      '快速连点多个导航项不会出现内容错乱或空白定格。',
    ],
  },
  preview: {
    hint: '点击切换不同顶层模块，观察「先淡出、再微缩放淡入」的两段式节奏。',
    styles: `
      .ft-wrap { display: grid; gap: var(--space-3); width: min(100%, 21.5rem); }
      .ft-nav { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.375rem; }
      .ft-stage {
        min-height: 9.5rem; padding: var(--space-4); border-radius: var(--radius-md);
        border: 1px solid var(--rule); background: var(--plate); color: var(--ink);
        display: grid; align-content: center; gap: 0.375rem;
        box-shadow: 0 14px 28px rgba(2, 6, 23, 0.36);
      }
      .ft-kicker { font-size: 0.75rem; font-weight: 700; color: var(--rust); text-transform: uppercase; letter-spacing: 0.04em; }
      .ft-title { font-size: 1.125rem; font-weight: 750; }
      .ft-desc { font-size: 0.8125rem; color: var(--muted); line-height: 1.55; }
    `,
    mount(host) {
      const wrap = element('div', 'ft-wrap');
      const nav = element('div', 'ft-nav');
      const pages = [
        { tab: '首页', kicker: 'Home Feed', title: '今日精选推荐', desc: '按你的浏览习惯聚合最新交互案例与模板。' },
        { tab: '消息', kicker: 'Inbox', title: '3 条未读协作提醒', desc: '团队成员刚刚评论了你的组件规范文档。' },
        { tab: '我的', kicker: 'Profile', title: '个人收藏与偏好', desc: '管理已收藏词条、离线导出记录与默认技术栈。' },
      ];
      const stage = element('div', 'ft-stage');
      const kicker = element('span', 'ft-kicker');
      const title = element('h3', 'ft-title');
      const desc = element('p', 'ft-desc');
      stage.append(kicker, title, desc);

      let active = 0;
      let anim: Animation | undefined;

      const btns = pages.map((p, idx) => {
        const b = button(p.tab, 'demo-control');
        b.addEventListener('click', () => switchTo(idx));
        nav.append(b);
        return b;
      });

      wrap.append(stage, nav);
      host.append(wrap);

      function renderPage(idx: number): void {
        const p = pages[idx];
        if (!p) return;
        kicker.textContent = p.kicker;
        title.textContent = p.title;
        desc.textContent = p.desc;
        btns.forEach((b, i) => {
          b.className = i === idx ? 'demo-control demo-control-light' : 'demo-control';
        });
      }

      function switchTo(idx: number): void {
        if (idx === active && anim === undefined) return;
        anim?.cancel();
        active = idx;
        if (!motionEnabled()) {
          renderPage(idx);
          return;
        }
        anim = play(stage, [{ opacity: 1 }, { opacity: 0 }], { duration: 95, easing: 'ease-in' });
        if (!anim) {
          renderPage(idx);
          return;
        }
        anim.onfinish = () => {
          renderPage(idx);
          anim = play(stage, [
            { opacity: 0, transform: 'scale(0.93)' },
            { opacity: 1, transform: 'scale(1)' },
          ], { duration: 210, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
        };
      }

      renderPage(0);
      return {
        replay() { switchTo((active + 1) % pages.length); },
        destroy() { anim?.cancel(); },
      };
    },
  },
} satisfies DemoDefinition;
