import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { icon } from '../../ui/icons';

const all = ['玻璃拟态', '共享元素转场', '骨架屏', '下拉刷新', '弹簧动画', '底部抽屉', '页面转场', '数字滚动'] as const;

export default {
  id: 'search-expand',
  categoryId: 'navigation',
  name: '搜索栏展开全屏搜索视图',
  nameEn: 'Search Bar to Full-Screen Search View',
  order: 50,
  summary: '点击顶部搜索栏，它向外扩展为铺满屏幕的搜索视图，显示最近搜索与实时联想结果；返回键收缩回原搜索栏。',
  explanation: '像手机里点一下搜索框，整个页面立刻变成搜索页：键盘弹出、下面是历史和联想；点返回就缩回原来那个小搜索框。',
  tags: ['搜索栏展开', 'SearchBar', 'SearchView', '全屏搜索', 'Search Expand', '搜索联想', '最近搜索'],
  references: {
    web: { keyword: 'role="search" + role="combobox" · FLIP / View Transition 扩展 · aria-activedescendant' },
    flutter: { keyword: 'SearchAnchor.bar / SearchAnchor (Material 3) · SearchDelegate' },
    swiftui: { keyword: '.searchable(text:isPresented:) · .searchSuggestions · searchScopes' },
    compose: { keyword: 'SearchBar(expanded, onExpandedChange) · DockedSearchBar' },
  },
  prompt: {
    requirements: [
      '收起态：56px 高、全圆角的搜索条；点击后在 300 ms（emphasized）内扩展为全屏视图，搜索框上移到顶部并出现返回箭头，列表区从下方淡入。',
      '展开态提供最近搜索（可单条删除与整体清空）与实时联想；输入时按关键词高亮过滤结果，Enter 提交，空结果展示空状态；使用 combobox/listbox 语义与键盘上下选择。',
      '返回键、Esc 或手势返回执行反向动画并将焦点交还搜索条；展开期间锁定背景滚动；prefers-reduced-motion 下直接切换。',
    ],
    acceptance: [
      '键入时联想实时过滤且匹配片段高亮，清空输入恢复最近搜索。',
      '收起后搜索条保持原位置与状态，焦点返回正确。',
    ],
  },
  preview: {
    hint: '点击搜索条展开全屏搜索，输入关键字过滤，点返回收起。',
    styles: `
      .se-phone { position: relative; width: 15rem; height: 17rem; border-radius: 22px; overflow: hidden; background: #fafaf9; color: #1c1917; border: 1px solid var(--stage-rule); }
      .se-home { padding: 14px 12px; display: grid; gap: 12px; }
      .se-bar { display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 14px; border-radius: 999px; border: 0; background: #e7e5e4; color: #57534e; font-size: .8125rem; width: 100%; text-align: left; }
      .se-card { height: 52px; border-radius: 12px; background: #f0efed; }
      .se-view { position: absolute; inset: 0; background: #fafaf9; display: grid; grid-template-rows: auto 1fr; clip-path: inset(14px 12px calc(100% - 58px) 12px round 999px); opacity: 0; pointer-events: none; transition: clip-path 300ms cubic-bezier(.05,.7,.1,1), opacity 120ms linear; }
      .se-phone[data-open="true"] .se-view { clip-path: inset(0 0 0 0 round 0); opacity: 1; pointer-events: auto; }
      .se-head { display: flex; align-items: center; gap: 6px; padding: 8px 10px; border-bottom: 1px solid #e7e5e4; }
      .se-back { width: 36px; height: 36px; border: 0; border-radius: 50%; background: transparent; display: grid; place-items: center; color: #1c1917; }
      .se-input { flex: 1; min-width: 0; height: 36px; border: 0; outline: 0; background: transparent; font-size: .875rem; color: #1c1917; }
      .se-list { list-style: none; margin: 0; padding: 6px; overflow-y: auto; }
      .se-opt { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 10px; border-radius: 10px; font-size: .8125rem; border: 0; background: transparent; width: 100%; text-align: left; color: #1c1917; }
      .se-opt:hover, .se-opt[aria-selected="true"] { background: #e7e5e4; }
      .se-opt mark { background: #d6d3d1; color: inherit; border-radius: 3px; }
      .se-label { padding: 8px 10px 2px; font-size: .6875rem; color: #78716c; font-weight: 700; }
      .se-empty { padding: 20px; text-align: center; font-size: .75rem; color: #78716c; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const phone = element('div', 'se-phone');
      phone.dataset.open = 'false';
      const home = element('div', 'se-home');
      const bar = element('button', 'se-bar');
      bar.type = 'button';
      bar.append(icon('search'), element('span', '', '搜索动效词条…'));
      home.append(bar, element('div', 'se-card'), element('div', 'se-card'), element('div', 'se-card'));
      const view = element('div', 'se-view');
      const head = element('div', 'se-head');
      const back = button('返回', 'se-back', 'left', true);
      const input = element('input', 'se-input');
      input.type = 'search';
      input.placeholder = '搜索动效词条…';
      input.setAttribute('aria-label', '搜索');
      head.append(back, input);
      const list = element('ul', 'se-list');
      list.setAttribute('role', 'listbox');
      view.append(head, list);
      phone.append(home, view);
      const status = element('p', 'demo-caption', '点击搜索条展开');
      status.setAttribute('aria-live', 'polite');
      stack.append(phone, status);
      host.append(stack);

      let recent = ['弹簧动画', '骨架屏', '底部抽屉'];
      let active = 0;
      function renderList(): void {
        const q = input.value.trim();
        list.replaceChildren();
        const rows = q ? all.filter((x) => x.includes(q)) : recent;
        if (!q) list.append(element('li', 'se-label', '最近搜索'));
        if (!rows.length) { list.append(element('li', 'se-empty', `没有找到「${q}」`)); status.textContent = '无结果'; return; }
        active = Math.min(active, rows.length - 1);
        rows.forEach((r, i) => {
          const li = element('li');
          const b = element('button', 'se-opt');
          b.type = 'button';
          b.setAttribute('role', 'option');
          b.setAttribute('aria-selected', String(i === active));
          const label = element('span');
          if (q) {
            const at = r.indexOf(q);
            label.append(document.createTextNode(r.slice(0, at)), element('mark', '', q), document.createTextNode(r.slice(at + q.length)));
          } else label.textContent = r;
          b.append(label);
          if (!q) {
            const del = button(`删除 ${r}`, 'se-back', 'close', true);
            del.style.cssText = 'width:24px;height:24px';
            del.addEventListener('click', (e) => { e.stopPropagation(); recent = recent.filter((x) => x !== r); renderList(); });
            b.append(del);
          }
          b.addEventListener('click', () => { status.textContent = `已搜索「${r}」`; if (!recent.includes(r)) recent = [r, ...recent].slice(0, 5); setOpen(false); });
          li.append(b);
          list.append(li);
        });
        status.textContent = q ? `找到 ${rows.length} 条联想` : '最近搜索';
      }
      function setOpen(open: boolean): void {
        phone.dataset.open = String(open);
        home.inert = open;
        view.inert = !open;
        if (open) { input.value = ''; active = 0; renderList(); requestAnimationFrame(() => input.focus()); } else bar.focus();
      }
      view.inert = true;
      bar.addEventListener('click', () => setOpen(true));
      back.addEventListener('click', () => setOpen(false));
      input.addEventListener('input', () => { active = 0; renderList(); });
      input.addEventListener('keydown', (e) => {
        const opts = list.querySelectorAll<HTMLElement>('[role="option"]');
        if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(opts.length - 1, active + 1); renderList(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(0, active - 1); renderList(); }
        else if (e.key === 'Enter') { opts[active]?.click(); }
        else if (e.key === 'Escape') setOpen(false);
      });
      return { replay() { setOpen(phone.dataset.open !== 'true'); } };
    },
  },
} satisfies DemoDefinition;
