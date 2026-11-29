import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { icon } from '../../ui/icons';

export default {
  id: 'accordion-collapse',
  categoryId: 'motion',
  name: '丝滑手风琴折叠',
  nameEn: 'Smooth Accordion Collapse',
  order: 40,
  summary: '展开或收起问答与设置分组时，容器高度平滑伸缩并伴随箭头旋转与内容淡入。',
  explanation: '像拉合一把手风琴的风箱，面板高度顺滑撑开而不是生硬闪现，下方内容跟着平稳让位。',
  tags: ['手风琴', '折叠面板', 'accordion', 'FAQ', 'collapse', 'height transition', 'grid-template-rows'],
  prompt: {
    requirements: [
      '采用 CSS grid-template-rows: 0fr → 1fr（配合内部 overflow: hidden）或动态测量高度实现自适应未知高度的平滑展开与收起（240–300 ms 缓出曲线）。',
      '右侧指示箭头同步旋转 180°，正文在展开时轻微淡入；可按业务需求配置单开互斥模式或允许同时展开多项。',
      '标题行使用原生 button 并绑定 aria-expanded 与 aria-controls，收起时隐藏内容不可被 Tab 聚焦；prefers-reduced-motion 下直接切换。',
    ],
    acceptance: [
      '不同文字行数的面板均能丝滑撑开至精确高度，无截断或底部多余留白。',
      '键盘 Tab 与 Enter/Space 可完整操作所有折叠项，状态语义与箭头方向始终一致。',
    ],
  },
  preview: {
    hint: '点击任意问题标题，体验自适应高度的丝滑展开与互斥收起。',
    styles: `
      .acc-list {
        display: grid; width: min(100%, 22rem); border-radius: var(--radius-md);
        border: 1px solid var(--rule); background: var(--plate); color: var(--ink);
        overflow: hidden; box-shadow: 0 14px 28px rgba(2, 6, 23, 0.35);
      }
      .acc-item + .acc-item { border-top: 1px solid var(--rule); }
      .acc-trigger {
        display: flex; align-items: center; justify-content: space-between; gap: var(--space-3);
        width: 100%; padding: 0.875rem var(--space-4); border: 0; background: transparent;
        color: var(--ink); text-align: start; font-size: 0.875rem; font-weight: 650;
      }
      .acc-trigger:hover { background: var(--well); }
      .acc-trigger .ui-icon { color: var(--muted); transition: transform 240ms cubic-bezier(0.2, 0.8, 0.2, 1); }
      .acc-trigger[aria-expanded="true"] .ui-icon { transform: rotate(180deg); color: var(--rust); }
      .acc-body-wrap {
        display: grid; grid-template-rows: 0fr;
        transition: grid-template-rows 260ms cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .acc-item[data-open="true"] .acc-body-wrap { grid-template-rows: 1fr; }
      .acc-body-inner { overflow: hidden; }
      .acc-body { padding: 0 var(--space-4) 0.875rem; font-size: 0.8125rem; color: var(--muted); line-height: 1.6; }
    `,
    mount(host) {
      const list = element('div', 'acc-list');
      const data = [
        { q: '为什么推荐用 grid-template-rows 做折叠？', a: '它无需手写固定 max-height，能根据任意行数精确计算目标高度并保持顺滑曲线。' },
        { q: '手风琴是否必须互斥展开？', a: 'FAQ 场景常支持互斥以减少页面拉长；复杂表单分组则建议允许同时展开多项。' },
      ];
      const items: { item: HTMLElement; btn: HTMLButtonElement; inner: HTMLElement }[] = [];

      function openIndex(targetIdx: number): void {
        items.forEach(({ item, btn, inner }, idx) => {
          const isOpen = idx === targetIdx && item.dataset.open !== 'true';
          item.dataset.open = String(isOpen);
          btn.setAttribute('aria-expanded', String(isOpen));
          inner.inert = !isOpen;
        });
      }

      data.forEach((entry, idx) => {
        const item = element('div', 'acc-item');
        const btn = element('button', 'acc-trigger');
        btn.type = 'button';
        btn.setAttribute('aria-expanded', 'false');
        const panelId = `acc-panel-${idx}`;
        btn.setAttribute('aria-controls', panelId);
        btn.append(element('span', '', entry.q), icon('down'));

        const wrap = element('div', 'acc-body-wrap');
        wrap.id = panelId;
        const inner = element('div', 'acc-body-inner');
        inner.inert = true;
        inner.append(element('p', 'acc-body', entry.a));
        wrap.append(inner);
        item.append(btn, wrap);
        list.append(item);
        items.push({ item, btn, inner });
        btn.addEventListener('click', () => openIndex(idx));
      });

      host.append(list);
      openIndex(0);

      let cursor = 0;
      return {
        replay() {
          cursor = (cursor + 1) % items.length;
          openIndex(cursor);
        },
      };
    },
  },
} satisfies DemoDefinition;
