import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

const panes = [
  ['概览', '本周活跃用户 12,480，较上周增长 6.2%。'],
  ['明细', '按渠道拆分：自然搜索 41%，社群 33%，直接访问 26%。'],
  ['设置', '通知频率、数据导出与账号安全可在此调整。'],
] as const;

export default {
  id: 'crossfade',
  categoryId: 'transitions',
  name: '交叉淡化',
  nameEn: 'Crossfade',
  order: 55,
  summary: '同一容器内新旧两层内容在 150–220 ms 内同时反向渐变，适合关系紧密、无空间位移的同级内容替换。',
  explanation: '像两张叠在一起的幻灯片，旧的慢慢变淡、新的同时变清晰，中间不会出现空白一帧。',
  tags: ['交叉淡化', 'Crossfade', '淡入淡出', '内容替换', 'AnimatedSwitcher', 'opacity', '同级切换'],
  references: {
    web: { keyword: 'opacity transition on stacked grid cells · view-transition-name' },
    flutter: { keyword: 'AnimatedSwitcher · AnimatedCrossFade' },
    swiftui: { keyword: '.transition(.opacity) · withAnimation(.easeInOut(duration: 0.2))' },
    compose: { keyword: 'Crossfade(targetState) · AnimatedContent(fadeIn togetherWith fadeOut)' },
  },
  prompt: {
    requirements: [
      '新旧内容放入同一网格单元（grid-area: 1/1）叠放，保证容器高度取二者较大值，切换过程中不发生布局跳动。',
      '旧层 opacity 1→0、新层 0→1，时长 160–220 ms，缓动 linear 或 ease-in-out；与淡出再淡入（Fade Through）不同，两层同时可见，因此仅用于内容相似的同级替换。',
      '旧层动画结束后设置 inert / hidden 并从无障碍树移除；prefers-reduced-motion 下时长缩为 0。',
    ],
    acceptance: [
      '快速连续切换时，不出现闪白、内容叠字永久残留或高度抖动。',
      '键盘 Tab 只会落在当前可见层内的控件上。',
    ],
  },
  preview: {
    hint: '点击上方标签切换内容，观察新旧层同时反向渐变。',
    styles: `
      .xf-card { width: min(100%, 22rem); padding: var(--space-4); border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); color: #f4f4f5; display: grid; gap: var(--space-3); }
      .xf-tabs { display: flex; gap: 6px; }
      .xf-tab { padding: 5px 12px; border-radius: 999px; border: 1px solid rgba(255,255,255,.16); background: transparent; color: #a1a1aa; font-size: .8125rem; }
      .xf-tab[aria-pressed="true"] { background: #f4f4f5; color: #18181b; border-color: #f4f4f5; }
      .xf-stack { display: grid; min-height: 5rem; }
      .xf-pane { grid-area: 1 / 1; display: grid; gap: 4px; align-content: start; opacity: 0; transition: opacity 200ms linear; pointer-events: none; }
      .xf-pane[data-on="true"] { opacity: 1; pointer-events: auto; }
      .xf-pane strong { font-size: .9375rem; }
      .xf-pane p { font-size: .8125rem; color: #d4d4d8; line-height: 1.5; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'xf-card');
      const tabs = element('div', 'xf-tabs');
      const area = element('div', 'xf-stack');
      let index = 0;
      const tabBtns = panes.map(([name, text], i) => {
        const b = button(name, 'xf-tab');
        b.addEventListener('click', () => select(i));
        tabs.append(b);
        const pane = element('div', 'xf-pane');
        pane.append(element('strong', '', name), element('p', '', text));
        area.append(pane);
        return { b, pane };
      });
      card.append(tabs, area);
      stack.append(card);
      host.append(stack);
      function select(next: number): void {
        index = next;
        tabBtns.forEach(({ b, pane }, i) => {
          b.setAttribute('aria-pressed', String(i === index));
          pane.dataset.on = String(i === index);
          pane.inert = i !== index;
        });
      }
      select(0);
      return { replay: () => select((index + 1) % panes.length) };
    },
  },
} satisfies DemoDefinition;
