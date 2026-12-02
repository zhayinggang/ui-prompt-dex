import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { icon } from '../../ui/icons';
import type { IconName } from '../../ui/icons';

const items: readonly { label: string; glyph: IconName }[] = [
  { label: '首页', glyph: 'grid' },
  { label: '发现', glyph: 'search' },
  { label: '收藏', glyph: 'star' },
  { label: '我的', glyph: 'component' },
];

export default {
  id: 'bottom-nav-pill',
  categoryId: 'navigation',
  name: '底部导航栏与药丸指示器',
  nameEn: 'Bottom Navigation Bar with Pill Indicator',
  order: 10,
  summary: '3–5 个一级目的地常驻底部，选中项图标背后显示药丸形指示器并展示文字标签，切换时指示器横向扩张淡入。',
  explanation: '像手机底部的快捷键盘：当前所在的那一格会亮起一颗药丸并露出名字，其他格子只剩图标，一眼知道自己在哪。',
  tags: ['底部导航', 'Bottom Navigation', 'NavigationBar', '药丸指示器', 'Tab Bar', 'Material 3', '一级导航'],
  references: {
    web: { keyword: 'nav > ul + aria-current="page" · pill <span> scaleX transition' },
    flutter: { keyword: 'NavigationBar(destinations, selectedIndex, indicatorColor)' },
    swiftui: { keyword: 'TabView { .tabItem { Label } } · .tabViewStyle' },
    compose: { keyword: 'NavigationBar { NavigationBarItem(selected, icon, label, alwaysShowLabel) }' },
  },
  prompt: {
    requirements: [
      '高度 64–80px（含安全区），3–5 个等宽目的地；每项最小触控区 48×48px，图标 24px，标签 12px。选中项在图标背后显示 64×32px、全圆角药丸（强调色 12% 不透明度）。',
      '切换时药丸以 scaleX(0.4→1) + opacity(0→1) 在 200 ms 内展开（standard 曲线），旧药丸 100 ms 内淡出；标签颜色与图标填充同步切换。',
      '使用 nav 语义与 aria-current="page"；重复点击当前项应返回该分区根（并滚动至顶部）；右上角提供数字/红点角标入口。',
    ],
    acceptance: [
      '点击不同项时药丸和高亮状态唯一，aria-current 同步，焦点环清晰。',
      '再次点击当前项触发“回到顶部/根页面”反馈。',
    ],
  },
  preview: {
    hint: '点击底部各项切换页面；再次点击当前项会回到顶部。',
    styles: `
      .bn-phone { width: 15rem; height: 17rem; border-radius: 22px; overflow: hidden; background: #fafaf9; border: 1px solid var(--stage-rule); display: grid; grid-template-rows: 1fr auto; color: #1c1917; }
      .bn-page { display: grid; place-content: center; text-align: center; gap: 4px; padding: 16px; }
      .bn-page strong { font-size: 1.0625rem; }
      .bn-page span { font-size: .75rem; color: #78716c; }
      .bn-nav { display: grid; grid-template-columns: repeat(4, 1fr); padding: 8px 4px 10px; background: #f5f5f4; border-top: 1px solid #e7e5e4; }
      .bn-item { display: grid; justify-items: center; gap: 4px; border: 0; background: transparent; color: #57534e; font-size: .6875rem; font-weight: 600; padding: 2px 0; }
      .bn-icon { position: relative; width: 56px; height: 28px; display: grid; place-items: center; }
      .bn-pill { position: absolute; inset: 0; border-radius: 999px; background: #d6d3d1; opacity: 0; transform: scaleX(.4); transition: transform 200ms cubic-bezier(.2,0,0,1), opacity 160ms; }
      .bn-item[aria-current="page"] .bn-pill { opacity: 1; transform: scaleX(1); }
      .bn-item[aria-current="page"] { color: #18181b; }
      .bn-icon .ui-icon { position: relative; }
      .bn-badge { position: absolute; right: 10px; top: 0; width: 8px; height: 8px; border-radius: 50%; background: #b45a4d; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const phone = element('div', 'bn-phone');
      const page = element('div', 'bn-page');
      const title = element('strong');
      const sub = element('span');
      page.append(title, sub);
      const nav = element('nav', 'bn-nav');
      nav.setAttribute('aria-label', '主导航');
      let current = 0;
      const btns = items.map((it, i) => {
        const b = element('button', 'bn-item');
        b.type = 'button';
        const wrap = element('span', 'bn-icon');
        wrap.append(element('span', 'bn-pill'), icon(it.glyph));
        if (i === 2) wrap.append(element('span', 'bn-badge'));
        b.append(wrap, element('span', '', it.label));
        b.addEventListener('click', () => {
          if (i === current) sub.textContent = '已再次点击：回到该分区顶部';
          else select(i);
        });
        nav.append(b);
        return b;
      });
      phone.append(page, nav);
      stack.append(phone);
      host.append(stack);
      function select(i: number): void {
        current = i;
        btns.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
        title.textContent = items[i]?.label ?? '';
        sub.textContent = `当前目的地 ${i + 1} / ${items.length}`;
      }
      select(0);
      return { replay() { select((current + 1) % items.length); } };
    },
  },
} satisfies DemoDefinition;
