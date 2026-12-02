import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { icon } from '../../ui/icons';

const links = ['收件箱', '已加星标', '草稿', '归档', '设置'] as const;

export default {
  id: 'side-drawer-nav',
  categoryId: 'navigation',
  name: '侧边抽屉导航',
  nameEn: 'Navigation Drawer',
  order: 20,
  summary: '点击菜单图标从屏幕边缘滑出覆盖式抽屉，列出 5+ 个目的地与账号信息；点击遮罩、选项或按 Esc 关闭并回到触发按钮。',
  explanation: '像从衣柜侧面拉出一块抽板：目的地很多时先收起来，需要时从边上拉出来选，选完自动推回去。',
  tags: ['侧边抽屉', 'Navigation Drawer', '汉堡菜单', 'Drawer', '侧滑菜单', 'ModalNavigationDrawer', 'off-canvas'],
  references: {
    web: { keyword: '<dialog> 或 role="dialog" aria-modal · transform translateX · inert 背景' },
    flutter: { keyword: 'Scaffold.drawer · NavigationDrawer(onDestinationSelected)' },
    swiftui: { keyword: 'NavigationSplitView · 自定义 offset + gesture · .sheet(.presentationDetents)' },
    compose: { keyword: 'ModalNavigationDrawer(drawerState, drawerContent) · ModalDrawerSheet' },
  },
  prompt: {
    requirements: [
      '抽屉宽度 min(320px, 85vw)，从左侧以 280 ms emphasized-decelerate 曲线滑入、退出用 200 ms accelerate；背后遮罩 scrim 不透明度 0→0.4，同步淡入。',
      '打开时背景内容设置 inert 并将焦点移到抽屉首项，Tab 循环限制在抽屉内；Esc、点击遮罩、选择条目均可关闭，关闭后焦点返回菜单按钮。',
      '支持边缘右滑打开与抽屉内左滑关闭手势（拖动距离 > 40% 或速度足够时提交）；大屏改用常驻抽屉或导航轨；prefers-reduced-motion 下直接显隐。',
    ],
    acceptance: [
      '键盘可打开、操作并用 Esc 关闭，焦点不会泄漏到背景。',
      '选择条目后当前目的地高亮并更新主区域标题。',
    ],
  },
  preview: {
    hint: '点击左上角菜单图标打开抽屉；点击遮罩、条目或按 Esc 关闭。',
    styles: `
      .sd-phone { position: relative; width: 15rem; height: 17rem; border-radius: 22px; overflow: hidden; background: #fafaf9; color: #1c1917; border: 1px solid var(--stage-rule); }
      .sd-top { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-bottom: 1px solid #e7e5e4; }
      .sd-menu { width: 34px; height: 34px; border-radius: 10px; border: 0; background: #e7e5e4; display: grid; place-items: center; color: #1c1917; }
      .sd-main { padding: 18px 14px; font-size: .875rem; }
      .sd-main small { display: block; margin-top: 4px; color: #78716c; }
      .sd-scrim { position: absolute; inset: 0; background: rgba(9,9,11,.4); opacity: 0; pointer-events: none; transition: opacity 240ms ease; }
      .sd-panel { position: absolute; inset: 0 auto 0 0; width: 72%; background: #fafaf9; padding: 14px 10px; display: grid; align-content: start; gap: 4px; transform: translateX(-102%); transition: transform 280ms cubic-bezier(.05,.7,.1,1); box-shadow: 8px 0 24px rgba(0,0,0,.2); }
      .sd-phone[data-open="true"] .sd-scrim { opacity: 1; pointer-events: auto; }
      .sd-phone[data-open="true"] .sd-panel { transform: none; }
      .sd-user { padding: 6px 8px 12px; font-size: .75rem; color: #78716c; }
      .sd-user strong { display: block; color: #1c1917; font-size: .875rem; }
      .sd-link { text-align: left; border: 0; background: transparent; padding: 10px 12px; border-radius: 999px; font-size: .8125rem; color: #44403c; }
      .sd-link[aria-current="page"] { background: #d6d3d1; color: #18181b; font-weight: 700; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const phone = element('div', 'sd-phone');
      phone.dataset.open = 'false';
      const top = element('div', 'sd-top');
      const menu = button('打开导航抽屉', 'sd-menu', 'menu', true);
      const title = element('strong', '', '收件箱');
      top.append(menu, title);
      const main = element('div', 'sd-main');
      main.append(element('span', '', '主内容区域'), element('small', '', '抽屉打开时这里不可交互'));
      const scrim = element('div', 'sd-scrim');
      const panel = element('nav', 'sd-panel');
      panel.setAttribute('aria-label', '抽屉导航');
      panel.inert = true;
      const user = element('div', 'sd-user');
      user.append(element('strong', '', 'Lin'), element('span', '', 'lin@example.com'));
      panel.append(user);
      let current = 0;
      const btns = links.map((l, i) => {
        const b = element('button', 'sd-link', l);
        b.type = 'button';
        b.addEventListener('click', () => { current = i; title.textContent = l; set(false); mark(); });
        panel.append(b);
        return b;
      });
      phone.append(top, main, scrim, panel);
      stack.append(phone);
      host.append(stack);
      function mark(): void { btns.forEach((b, i) => { if (i === current) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); }
      function set(open: boolean): void {
        phone.dataset.open = String(open);
        panel.inert = !open;
        top.inert = open; main.inert = open;
        if (open) btns[current]?.focus(); else menu.focus();
      }
      menu.addEventListener('click', () => set(true));
      scrim.addEventListener('click', () => set(false));
      host.addEventListener('keydown', (e) => { if (e.key === 'Escape' && phone.dataset.open === 'true') set(false); });
      mark();
      menu.replaceChildren(icon('menu'));
      return { replay() { set(phone.dataset.open !== 'true'); } };
    },
  },
} satisfies DemoDefinition;
