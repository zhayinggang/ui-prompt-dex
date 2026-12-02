import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';

const groups: Record<string, string[]> = {
  A: ['阿木', '安娜', '艾伦'],
  B: ['白云', '包子', '本杰明', '碧琪'],
  C: ['陈默', '程序员小王', '春晓'],
  D: ['大卫', '丁香', '东方'],
  F: ['范冰', '方舟', '冯雪'],
};

export default {
  id: 'sticky-header',
  categoryId: 'layout',
  name: '吸顶分组头',
  nameEn: 'Sticky Section Header',
  order: 20,
  summary: '长列表按分组展示，当前分组标题滚动到顶部时吸附固定，被下一个分组标题顶替时平滑推出。',
  explanation: '像通讯录里的 A、B、C 字母栏：无论列表滚到哪，顶上总是钉着当前这一组的字母，换到下一组时新字母把旧字母顶走。',
  tags: ['吸顶', 'Sticky Header', '分组标题', 'position: sticky', 'pinned header', '通讯录', 'Section Header'],
  references: {
    web: { keyword: 'position: sticky; top: 0 · IntersectionObserver 监听吸顶态 · scroll-margin-top' },
    flutter: { keyword: 'SliverPersistentHeader(pinned: true) · sticky_headers · SliverMainAxisGroup' },
    swiftui: { keyword: 'LazyVStack(pinnedViews: [.sectionHeaders]) { Section(header:) } · List(.plain)' },
    compose: { keyword: 'LazyColumn { stickyHeader { … } } · @OptIn(ExperimentalFoundationApi)' },
  },
  prompt: {
    requirements: [
      '每个分组标题使用 position: sticky; top: 0（容器为滚动祖先，且祖先链上不能有 overflow: hidden 破坏吸顶），高度 32–40px，背景不透明或带轻微 blur，z-index 高于列表行；被吸顶时增加 1px 底部分割线或 1 级阴影作为状态反馈。',
      '同一时刻只显示一个吸顶标题，下一个标题到达时以自然推挤的方式替换（sticky 特性），无需 JS 计算位置；右侧可提供字母索引条点击跳转到对应分组（scrollIntoView，滚动 padding 补偿标题高度）。',
      '状态：标题处于吸顶时通过 IntersectionObserver 加上 data-stuck 属性，用于样式变化；prefers-reduced-motion 下索引跳转用 auto 行为。',
    ],
    acceptance: [
      '滚动过程中当前分组标题始终贴顶，切换分组时被下一标题推出而不重叠。',
      '点击右侧索引字母可跳转到对应分组，且标题不遮挡第一行。',
    ],
  },
  preview: {
    hint: '滚动通讯录，观察字母标题吸顶与被推出；点击右侧字母快速跳转。',
    styles: `
      .sh-phone { position: relative; width: 15.5rem; height: 16rem; border-radius: 18px; overflow: hidden; background: #fafaf9; color: #1c1917; border: 1px solid var(--stage-rule); }
      .sh-scroll { height: 100%; overflow-y: auto; scrollbar-width: none; scroll-padding-top: 32px; }
      .sh-head { position: sticky; top: 0; z-index: 2; height: 32px; padding: 0 16px; display: flex; align-items: center; background: #f0efed; color: #57534e; font-size: .75rem; font-weight: 800; letter-spacing: .08em; transition: box-shadow 150ms; }
      .sh-head[data-stuck="true"] { box-shadow: 0 1px 0 #d6d3d1, 0 4px 10px rgba(0,0,0,.08); color: #18181b; }
      .sh-row { padding: 12px 16px; font-size: .8125rem; border-bottom: 1px solid #e7e5e4; display: flex; gap: 10px; align-items: center; }
      .sh-avatar { width: 28px; height: 28px; border-radius: 50%; background: #d6d3d1; display: grid; place-items: center; font-size: .6875rem; font-weight: 700; }
      .sh-index { position: absolute; right: 2px; top: 38px; bottom: 6px; z-index: 3; display: flex; flex-direction: column; justify-content: center; gap: 2px; }
      .sh-index button { border: 0; background: transparent; font-size: .625rem; font-weight: 700; color: #57534e; padding: 2px 6px; border-radius: 6px; }
      .sh-index button:hover { background: #e7e5e4; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const phone = element('div', 'sh-phone');
      const scroll = element('div', 'sh-scroll');
      scroll.tabIndex = 0;
      scroll.setAttribute('aria-label', '通讯录');
      const index = element('nav', 'sh-index');
      index.setAttribute('aria-label', '字母索引');
      const heads = new Map<string, HTMLElement>();
      for (const [letter, names] of Object.entries(groups)) {
        const h = element('div', 'sh-head', letter);
        h.setAttribute('role', 'heading');
        h.setAttribute('aria-level', '2');
        heads.set(letter, h);
        scroll.append(h);
        for (const n of names) {
          const r = element('div', 'sh-row');
          r.append(element('span', 'sh-avatar', n.slice(0, 1)), element('span', '', n));
          scroll.append(r);
        }
        const b = element('button', '', letter);
        b.type = 'button';
        b.addEventListener('click', () => { h.scrollIntoView({ block: 'start', behavior: 'auto' }); });
        index.append(b);
      }
      phone.append(scroll, index);
      const status = element('p', 'demo-caption', '当前吸顶分组：A');
      status.setAttribute('aria-live', 'off');
      stack.append(phone, status);
      host.append(stack);

      function update(): void {
        let cur = '';
        const top = scroll.getBoundingClientRect().top;
        heads.forEach((h, k) => {
          const stuck = h.getBoundingClientRect().top <= top + 1;
          h.dataset.stuck = String(stuck && scroll.scrollTop > 0);
          if (stuck) cur = k;
        });
        status.textContent = `当前吸顶分组：${cur || 'A'}`;
      }
      scroll.addEventListener('scroll', update, { passive: true });
      update();
      return {
        replay() {
          const keys = [...heads.keys()];
          const cur = status.textContent?.slice(-1) ?? 'A';
          const next = keys[(keys.indexOf(cur) + 1) % keys.length] ?? 'A';
          heads.get(next)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
        },
      };
    },
  },
} satisfies DemoDefinition;
