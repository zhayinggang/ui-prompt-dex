import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';

export default {
  id: 'icon-morph',
  categoryId: 'micro-interactions',
  name: '图标平滑形变',
  nameEn: 'Icon Morph (Menu ↔ Close / Play ↔ Pause)',
  order: 45,
  summary: '同一图标在两种状态间连续变形：☰ 三条线旋转并合并为 ✕，▶ 的多边形顶点平滑移动为 ⏸。',
  explanation: '像折纸变形：不是把一张图换成另一张，而是同一个图形的线条和角一点点移动，变成另一个符号。',
  tags: ['图标形变', 'Icon Morph', '汉堡菜单', 'Menu Close', 'Play Pause', 'AnimatedIcon', 'clip-path 形变'],
  references: {
    web: { keyword: 'transform on bars · clip-path: polygon() with equal vertex count · SVG <animate> / SMIL' },
    flutter: { keyword: 'AnimatedIcon(icon: AnimatedIcons.menu_close / play_pause, progress)' },
    swiftui: { keyword: 'Image(systemName:).contentTransition(.symbolEffect(.replace)) · SF Symbols variable' },
    compose: { keyword: 'AnimatedVectorDrawable · animateFloatAsState + Path interpolation' },
  },
  prompt: {
    requirements: [
      '☰ ↔ ✕：三条 2px 圆角线，状态 A 间距 6px；切换时上线 translateY(6px) rotate(45deg)、中线 opacity 0 / scaleX 0、下线 translateY(-6px) rotate(-45deg)，时长 240 ms，缓动 standard。',
      '▶ ↔ ⏸：使用顶点数量一致（8 点）的 clip-path: polygon() 在两种形态间插值，时长 200 ms；避免切换 DOM/SVG 造成的闪烁。',
      '图标按钮保持 44×44px 命中区域，aria-label 与 aria-pressed / aria-expanded 随状态同步变化；prefers-reduced-motion 下瞬时切换。',
    ],
    acceptance: [
      '连续快速点击时动画可被反向打断，不出现错位的半形态。',
      '屏幕阅读器读到的标签与当前状态一致（“打开菜单 / 关闭菜单”，“播放 / 暂停”）。',
    ],
  },
  preview: {
    hint: '点击左侧菜单图标与右侧播放图标，观察形变。',
    styles: `
      .im-row { display: flex; gap: 28px; align-items: center; justify-content: center; padding: 22px 34px; border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); }
      .im-btn { width: 56px; height: 56px; border-radius: 16px; border: 1px solid rgba(255,255,255,.14); background: #27272a; display: grid; place-items: center; color: #fafaf9; }
      .im-bars { position: relative; width: 22px; height: 16px; }
      .im-bars i { position: absolute; left: 0; width: 22px; height: 2px; border-radius: 2px; background: currentColor; transition: transform 240ms cubic-bezier(.2,0,0,1), opacity 160ms; }
      .im-bars i:nth-child(1) { top: 0; } .im-bars i:nth-child(2) { top: 7px; } .im-bars i:nth-child(3) { top: 14px; }
      .im-btn[aria-expanded="true"] .im-bars i:nth-child(1) { transform: translateY(7px) rotate(45deg); }
      .im-btn[aria-expanded="true"] .im-bars i:nth-child(2) { opacity: 0; transform: scaleX(0); }
      .im-btn[aria-expanded="true"] .im-bars i:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
      .im-pp { width: 20px; height: 22px; background: currentColor; clip-path: polygon(0 0, 50% 25%, 50% 75%, 0 100%, 50% 25%, 100% 50%, 100% 50%, 50% 75%); transition: clip-path 200ms cubic-bezier(.2,0,0,1); }
      .im-btn[aria-pressed="true"] .im-pp { clip-path: polygon(0 0, 35% 0, 35% 100%, 0 100%, 65% 0, 100% 0, 100% 100%, 65% 100%); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const row = element('div', 'im-row');
      const menu = element('button', 'im-btn');
      menu.type = 'button';
      const bars = element('span', 'im-bars');
      bars.append(element('i'), element('i'), element('i'));
      menu.append(bars);
      const pp = element('button', 'im-btn');
      pp.type = 'button';
      pp.append(element('span', 'im-pp'));
      row.append(menu, pp);
      const status = element('p', 'demo-caption');
      status.setAttribute('aria-live', 'polite');
      stack.append(row, status);
      host.append(stack);

      let open = false;
      let playing = false;
      function sync(): void {
        menu.setAttribute('aria-expanded', String(open));
        menu.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
        pp.setAttribute('aria-pressed', String(playing));
        pp.setAttribute('aria-label', playing ? '暂停' : '播放');
        status.textContent = `${open ? '菜单：✕ 关闭图标' : '菜单：☰ 打开图标'} · ${playing ? '⏸ 暂停图标' : '▶ 播放图标'}`;
      }
      menu.addEventListener('click', () => { open = !open; sync(); });
      pp.addEventListener('click', () => { playing = !playing; sync(); });
      sync();
      return { replay() { open = !open; playing = !playing; sync(); } };
    },
  },
} satisfies DemoDefinition;
