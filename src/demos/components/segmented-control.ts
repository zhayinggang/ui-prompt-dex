import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';

export default {
  id: 'segmented-control',
  categoryId: 'components',
  name: '分段控制器',
  nameEn: 'Segmented Control',
  order: 20,
  summary: '在 2–5 个互斥选项间通过滑动高亮滑块快速切换视图或筛选维度，并即时刷新内容区。',
  explanation: '像相机顶部的模式拨盘，切到「列表」就竖排，切到「网格」就双列平铺，选项少而高频时比下拉菜单更直观。',
  tags: ['单选', '布局', '分段', 'segmented', 'tabs', '视图切换', 'pill tabs'],
  prompt: {
    requirements: [
      '使用原生单选组（fieldset + radio）或 role="tablist" 承载 2–5 个互斥选项，保持各段等宽或自适应对齐，并预设默认选中项。',
      '选中态通过高对比卡片底色与轻微阴影突出，支持 180–240 ms 的滑块位移过渡，切换后立即同步更新关联内容布局。',
      '完整支持键盘方向键切换与清晰聚焦环，在窄屏下防止选项文案换行溢出。',
    ],
    acceptance: [
      '任意时刻有且仅有一个选中项，下方视图布局与选中项严格一致。',
      'Tab 聚焦该控件组后，可通过左右方向键直接切换选项。',
    ],
  },
  preview: {
    hint: '切换列表、网格或大纲，查看下方内容的实时重排效果。',
    styles: `
      .segmented-sample {
        width: min(100%, 21rem); padding: var(--space-4); border-radius: var(--radius-md);
        border: 1px solid var(--rule); background: var(--plate); color: var(--ink);
        box-shadow: 0 14px 28px rgba(2, 6, 23, 0.35);
      }
      .segmented-options {
        display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.25rem;
        margin: 0; padding: 0.25rem; border-radius: var(--radius-sm);
        border: 1px solid var(--rule); background: var(--well);
      }
      .segmented-options legend { font-size: 0.75rem; font-weight: 650; color: var(--muted); padding-inline: var(--space-1); }
      .segmented-option {
        position: relative; display: grid; place-items: center; min-height: 2.25rem;
        padding: var(--space-1); border-radius: 0.375rem; cursor: pointer;
        font-size: 0.8125rem; font-weight: 600; color: var(--muted); transition: background 160ms ease, color 160ms ease;
      }
      .segmented-option input { position: absolute; width: 1px; height: 1px; clip-path: inset(50%); }
      .segmented-option:has(:checked) { background: var(--plate); color: var(--ink); font-weight: 700; box-shadow: 0 1px 3px rgba(15, 23, 42, 0.1); }
      .segmented-option:has(:focus-visible) { outline: 2px solid var(--rust); outline-offset: -2px; z-index: 1; }
      .segmented-content { display: grid; gap: 0.375rem; margin: var(--space-3) 0 0; padding: 0; list-style: none; }
      .segmented-content li { padding: 0.5rem 0.75rem; min-width: 0; border-radius: 0.375rem; background: var(--well); font-size: 0.8125rem; font-weight: 500; }
      .segmented-content[data-layout="grid"] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .segmented-content[data-layout="outline"] { list-style: disc; padding-inline-start: var(--space-5); }
      .segmented-content[data-layout="outline"] li { background: transparent; padding: 0.25rem var(--space-1); }
    `,
    mount(host) {
      const sample = element('div', 'segmented-sample');
      const group = element('fieldset', 'segmented-options');
      group.append(element('legend', '', '视图模式'));
      const modes = [
        { label: '列表', id: 'list' },
        { label: '网格', id: 'grid' },
        { label: '大纲', id: 'outline' },
      ];
      const list = element('ul', 'segmented-content');
      list.append(...['日出峰', '海岸线', '雾林谷', '风蚀峡谷'].map((title) => element('li', '', title)));
      const controls = modes.map(({ label, id }, position) => {
        const choice = element('label', 'segmented-option');
        const radio = element('input');
        radio.type = 'radio';
        radio.name = 'demo-display-mode';
        radio.value = id;
        radio.addEventListener('change', () => select(position));
        choice.append(radio, element('span', '', label));
        group.append(choice);
        return radio;
      });
      sample.append(group, list);
      host.append(sample);
      let current = 0;

      function select(position: number): void {
        const control = controls[position];
        if (!control) return;
        current = position;
        control.checked = true;
        list.dataset.layout = control.value;
      }
      select(0);
      return { replay: () => select((current + 1) % controls.length) };
    },
  },
} satisfies DemoDefinition;
