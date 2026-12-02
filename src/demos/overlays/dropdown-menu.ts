import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

const options = ['重命名', '复制副本', '移动到…', '分享链接', '删除'] as const;

export default {
  id: 'dropdown-menu',
  categoryId: 'overlays',
  name: '锚点下拉菜单',
  nameEn: 'Anchored Dropdown Menu',
  order: 55,
  summary: '点击触发按钮在其下方弹出锚定菜单，从触发点缩放展开；支持方向键导航、首字母跳转、Esc 关闭，空间不足自动翻转。',
  explanation: '像右键菜单：点一下“更多”按钮，一张小菜单从按钮下面“长”出来，你用上下键或鼠标选一项，选完或点别处就收回去。',
  tags: ['下拉菜单', 'Dropdown Menu', '上下文菜单', 'Popover Menu', 'role=menu', '锚点弹出', 'Overflow Menu'],
  references: {
    web: { keyword: 'role="menu" / menuitem · Popover API + CSS anchor positioning · aria-haspopup' },
    flutter: { keyword: 'MenuAnchor / PopupMenuButton / DropdownMenu (Material 3)' },
    swiftui: { keyword: 'Menu { Button… } · .contextMenu' },
    compose: { keyword: 'DropdownMenu(expanded, onDismissRequest) { DropdownMenuItem }' },
  },
  prompt: {
    requirements: [
      '菜单锚定在触发元素下方左对齐，最小宽度 112px、最大 280px，圆角 4–12px，2 级阴影；以触发点为 transform-origin 做 scaleY(0.9→1) + opacity 120–180 ms 展开，关闭 100 ms 淡出。',
      '打开后焦点移到第一项（或选中项），↑/↓ 移动、Home/End 跳首尾、输入首字母快速定位、Enter/Space 激活、Esc 关闭并还焦点；使用 role="menu"、role="menuitem" 与 aria-expanded。',
      '危险项（删除）使用暖红文字并与其他项以分隔线隔开；底部空间不足时向上翻转；点击外部或窗口失焦关闭。',
    ],
    acceptance: [
      '纯键盘可打开、导航、选择与关闭菜单，焦点环始终可见。',
      '选择后菜单关闭并展示所选操作结果；点击外部同样关闭。',
    ],
  },
  preview: {
    hint: '点击「更多」打开菜单，用 ↑ ↓ Enter Esc 操作，或直接点击选项。',
    styles: `
      .dm-stage { position: relative; width: min(100%, 21rem); height: 14rem; border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); padding: 18px; }
      .dm-anchor { position: relative; display: inline-block; }
      .dm-menu { position: absolute; left: 0; top: calc(100% + 6px); min-width: 11rem; padding: 6px 0; border-radius: 12px; background: #fafaf9; color: #1c1917; box-shadow: 0 10px 28px rgba(0,0,0,.45); transform-origin: top left; transform: scaleY(.9); opacity: 0; pointer-events: none; transition: transform 160ms cubic-bezier(.2,0,0,1), opacity 120ms; z-index: 3; }
      .dm-menu[data-open="true"] { transform: none; opacity: 1; pointer-events: auto; }
      .dm-item { display: block; width: 100%; text-align: left; padding: 10px 16px; border: 0; background: transparent; font-size: .8125rem; color: inherit; }
      .dm-item:hover, .dm-item:focus-visible { background: #e7e5e4; outline: none; }
      .dm-danger { color: #a1453d; }
      .dm-sep { height: 1px; margin: 4px 0; background: #e7e5e4; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'dm-stage');
      const anchor = element('div', 'dm-anchor');
      const trigger = button('更多', 'demo-control demo-control-light', 'down');
      trigger.setAttribute('aria-haspopup', 'menu');
      trigger.setAttribute('aria-expanded', 'false');
      const menu = element('div', 'dm-menu');
      menu.setAttribute('role', 'menu');
      menu.inert = true;
      const status = element('p', 'demo-caption', '尚未选择操作');
      status.setAttribute('aria-live', 'polite');
      const items = options.map((o, i) => {
        if (o === '删除') menu.append(element('div', 'dm-sep'));
        const b = element('button', o === '删除' ? 'dm-item dm-danger' : 'dm-item', o);
        b.type = 'button';
        b.setAttribute('role', 'menuitem');
        b.tabIndex = -1;
        b.addEventListener('click', () => { status.textContent = `已选择「${o}」`; setOpen(false); trigger.focus(); });
        b.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
          else if (e.key === 'Home') { e.preventDefault(); items[0]?.focus(); }
          else if (e.key === 'End') { e.preventDefault(); items[items.length - 1]?.focus(); }
          else if (e.key === 'Escape') { setOpen(false); trigger.focus(); }
          else if (e.key.length === 1) {
            const n = items.findIndex((x) => (x.textContent ?? '').startsWith(e.key));
            if (n >= 0) items[n]?.focus();
          }
        });
        menu.append(b);
        return b;
      });
      anchor.append(trigger, menu);
      stage.append(anchor);
      stack.append(stage, status);
      host.append(stack);

      function setOpen(open: boolean): void {
        menu.dataset.open = String(open);
        menu.inert = !open;
        trigger.setAttribute('aria-expanded', String(open));
        if (open) items[0]?.focus();
      }
      trigger.addEventListener('click', () => setOpen(menu.dataset.open !== 'true'));
      trigger.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); } });
      host.addEventListener('pointerdown', (e) => {
        if (menu.dataset.open === 'true' && !anchor.contains(e.composedPath()[0] as Node)) setOpen(false);
      });
      return { replay() { setOpen(menu.dataset.open !== 'true'); } };
    },
  },
} satisfies DemoDefinition;
