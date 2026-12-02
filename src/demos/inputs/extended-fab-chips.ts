import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { icon } from '../../ui/icons';

const chips = ['全部', '最近', '已收藏', '共享'] as const;

export default {
  id: 'extended-fab-chips',
  categoryId: 'inputs',
  name: '扩展悬浮按钮与筛选胶囊',
  nameEn: 'Extended FAB & Filter Chips',
  order: 15,
  summary: '主操作用带文字的扩展 FAB，滚动列表时收缩为仅图标；顶部筛选胶囊支持多选，选中带勾选标记并实时过滤列表。',
  explanation: '像手机里的“+ 新建”大按钮：一往下刷列表它就缩成一个小圆钮不挡视线；上面一排小药丸能点选筛选，选中会出现对勾。',
  tags: ['Extended FAB', '悬浮按钮', 'Filter Chips', '筛选胶囊', '多选标签', 'FAB 收缩', 'Chips'],
  references: {
    web: { keyword: 'button + aria-pressed chips · max-width transition for FAB label · IntersectionObserver / scroll' },
    flutter: { keyword: 'FloatingActionButton.extended(isExtended) · FilterChip(selected, onSelected)' },
    swiftui: { keyword: 'Label + .labelStyle 切换 · Toggle(isOn).toggleStyle(.button) · ScrollView + onScrollGeometryChange' },
    compose: { keyword: 'ExtendedFloatingActionButton(expanded = …) · FilterChip(selected, leadingIcon)' },
  },
  prompt: {
    requirements: [
      '扩展 FAB 高 56dp、圆角 16dp，图标 + 文字；列表向下滚动超过 24px 时 label 在 200 ms 内收缩（max-width 到 0 + opacity），仅保留 56×56 图标按钮，向上滚动或回顶恢复。收缩态必须保留 aria-label。',
      '筛选胶囊高 32dp、圆角 8dp，选中态背景为次级容器色并在前端插入 18px 对勾图标；多选互不排斥，点击切换 aria-pressed；选择变化时 150 ms 内过滤列表并显示结果数。',
      '提供“清除筛选”入口；无结果时展示空状态；prefers-reduced-motion 下取消 FAB 宽度动画。',
    ],
    acceptance: [
      '滚动方向变化时 FAB 展开/收缩平滑且不遮挡最后一行内容。',
      '多个胶囊可同时选中，列表过滤结果与选中集合一致。',
    ],
  },
  preview: {
    hint: '点击顶部胶囊筛选列表，并在列表中向下滚动查看 FAB 收缩。',
    styles: `
      .ef-phone { position: relative; width: 15.5rem; height: 17rem; border-radius: 22px; overflow: hidden; background: #fafaf9; color: #1c1917; border: 1px solid var(--stage-rule); display: grid; grid-template-rows: auto 1fr; }
      .ef-chips { display: flex; gap: 6px; padding: 10px 10px 8px; overflow-x: auto; scrollbar-width: none; }
      .ef-chip { flex: none; display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 12px; border-radius: 8px; border: 1px solid #d6d3d1; background: transparent; color: #44403c; font-size: .75rem; font-weight: 600; }
      .ef-chip .ui-icon { width: 0; opacity: 0; transition: width 150ms, opacity 150ms; }
      .ef-chip[aria-pressed="true"] { background: #e7e5e4; border-color: #e7e5e4; color: #18181b; }
      .ef-chip[aria-pressed="true"] .ui-icon { width: 14px; opacity: 1; }
      .ef-list { overflow-y: auto; padding: 4px 10px 70px; display: grid; gap: 6px; align-content: start; scrollbar-width: thin; }
      .ef-row { padding: 12px; border-radius: 12px; background: #f0efed; font-size: .8125rem; display: flex; justify-content: space-between; }
      .ef-row small { color: #78716c; }
      .ef-empty { padding: 24px; text-align: center; font-size: .75rem; color: #78716c; }
      .ef-fab { position: absolute; right: 12px; bottom: 12px; height: 56px; min-width: 56px; padding: 0 16px; border: 0; border-radius: 16px; background: #18181b; color: #fafaf9; display: inline-flex; align-items: center; justify-content: center; gap: 8px; font-weight: 700; font-size: .8125rem; box-shadow: 0 6px 16px rgba(0,0,0,.3); }
      .ef-fab-label { display: inline-block; max-width: 6rem; overflow: hidden; white-space: nowrap; transition: max-width 200ms cubic-bezier(.2,0,0,1), opacity 150ms; }
      .ef-fab[data-collapsed="true"] { padding: 0; width: 56px; }
      .ef-fab[data-collapsed="true"] .ef-fab-label { max-width: 0; opacity: 0; }
      .ef-fab[data-collapsed="true"] { gap: 0; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const phone = element('div', 'ef-phone');
      const chipRow = element('div', 'ef-chips');
      const list = element('div', 'ef-list');
      list.tabIndex = 0;
      const fab = element('button', 'ef-fab');
      fab.type = 'button';
      fab.setAttribute('aria-label', '新建文档');
      fab.append(icon('plus'), element('span', 'ef-fab-label', '新建文档'));
      const status = element('p', 'demo-caption');
      status.setAttribute('aria-live', 'polite');
      phone.append(chipRow, list, fab);
      stack.append(phone, status);
      host.append(stack);

      const data = Array.from({ length: 12 }, (_, i) => ({ title: `文档 ${String(i + 1).padStart(2, '0')}`, tags: [i % 2 === 0 ? '最近' : '', i % 3 === 0 ? '已收藏' : '', i % 4 === 0 ? '共享' : ''].filter(Boolean) }));
      const active = new Set<string>();
      chips.forEach((c) => {
        const b = element('button', 'ef-chip');
        b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        b.append(icon('check'), element('span', '', c));
        b.addEventListener('click', () => {
          if (c === '全部') active.clear();
          else if (active.has(c)) active.delete(c); else active.add(c);
          chipRow.querySelectorAll<HTMLElement>('.ef-chip').forEach((el, i) => {
            const name = chips[i] ?? '';
            el.setAttribute('aria-pressed', String(name === '全部' ? active.size === 0 : active.has(name)));
          });
          render();
        });
        chipRow.append(b);
      });
      function render(): void {
        const rows = data.filter((d) => [...active].every((a) => d.tags.includes(a)));
        list.replaceChildren();
        if (!rows.length) list.append(element('div', 'ef-empty', '没有符合所有筛选条件的文档'));
        for (const r of rows) {
          const row = element('div', 'ef-row');
          row.append(element('span', '', r.title), element('small', '', r.tags.join(' · ') || '—'));
          list.append(row);
        }
        status.textContent = `筛选：${active.size ? [...active].join(' + ') : '全部'} · ${rows.length} 项`;
      }
      let last = 0;
      list.addEventListener('scroll', () => {
        const y = list.scrollTop;
        if (y > last && y > 24) fab.dataset.collapsed = 'true';
        else if (y < last || y < 24) fab.dataset.collapsed = 'false';
        last = y;
      }, { passive: true });
      fab.addEventListener('click', () => { status.textContent = '已触发：新建文档'; });
      chipRow.querySelectorAll<HTMLElement>('.ef-chip')[0]?.setAttribute('aria-pressed', 'true');
      render();
      return {
        replay() {
          const collapse = fab.dataset.collapsed !== 'true';
          fab.dataset.collapsed = String(collapse);
          list.scrollTo({ top: collapse ? 120 : 0 });
        },
      };
    },
  },
} satisfies DemoDefinition;
