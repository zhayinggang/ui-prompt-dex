import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

const tracks = [
  ['Nocturne Op.9 No.2', '04:32'],
  ['Clair de Lune', '05:10'],
  ['Summer — 久石让', '03:18'],
  ['富士山下 (Acoustic)', '04:19'],
  ['Gymnopédie No.1', '03:06'],
  ['The Path of the Wind', '03:20'],
  ['One Summer’s Day', '04:05'],
  ['Merry Christmas Mr. Lawrence', '04:35'],
] as const;

export default {
  id: 'scroll-edge',
  categoryId: 'liquid-glass',
  name: '滚动边缘渐隐柔化',
  nameEn: 'Scroll Edge Effect',
  order: 5,
  summary: '在悬浮栏下方叠加渐变遮罩和背景模糊，让滚动内容在交界处逐渐隐去，同时保持栏内文字清晰。',
  explanation: '歌单滑到透明标题栏下面时，能看到列表边缘慢慢淡进背景，像被一层薄雾遮住。',
  tags: ['滚动', '边缘柔化', '透明顶栏', '歌单', 'scroll fade', 'mask-image', 'backdrop-filter'],
  prompt: {
    requirements: [
      '将标题栏固定在滚动容器上沿。让列表可以滚入它的下方，并给首行留出标题栏对应的内边距。',
      '在标题栏背后使用渐变遮罩与背景模糊。由实到透过渡，保持标题与交互控件清晰。',
      '使用中性色表面与连续过渡。减少透明度时使用可读的不透明标题栏。',
    ],
    acceptance: [
      '上下滚动时列表经过标题栏边缘逐渐隐去，顶栏保持固定、文字始终清晰。',
      '鼠标滚轮、触摸与键盘均可滚动，能到达并读完最后一行。',
    ],
  },
  preview: {
    hint: '上下滚动歌单，观察列表经过悬浮栏时的渐隐过渡。',
    styles: `
      .scene { padding: 0; overflow: hidden; background: #f5f5f4; color: var(--ink); }
      .scroll-edge-demo { position: relative; width: 100%; height: 100%; min-height: 0; }
      .scroll-edge-scroll {
        position: absolute; inset: 0; overflow-y: auto; overscroll-behavior: contain;
        scrollbar-width: thin; scrollbar-color: #d6d3d1 transparent;
      }
      .scroll-edge-scroll:focus-visible { outline: 2px solid var(--focus); outline-offset: -3px; }
      .scroll-edge-tracks { display: grid; gap: 8px; margin: 0; padding: 49px 12px 46px; list-style: none; }
      .scroll-edge-track {
        display: flex; justify-content: space-between; align-items: center; gap: 12px;
        min-height: 38px; padding: 6px 10px; border: 1px solid var(--rule); border-radius: 9px;
        background: var(--plate); color: var(--ink-soft); font-size: 0.75rem; line-height: 1.35;
      }
      .scroll-edge-time { color: var(--muted); font-family: var(--app-mono); font-size: 0.6875rem; }
      .scroll-edge-header {
        position: absolute; z-index: 1; inset: 0 0 auto; isolation: isolate;
        display: flex; justify-content: space-between; align-items: center; gap: 8px;
        min-height: 42px; padding: 10px 14px; pointer-events: none; font-size: 0.8125rem;
      }
      .scroll-edge-header span { color: var(--muted); font-size: 0.6875rem; }
      .scroll-edge-header::before {
        content: ''; position: absolute; z-index: -1; inset: 0 0 -13px;
        background: linear-gradient(#f5f5f4 68%, transparent);
      }
      @supports (mask-image: linear-gradient(#000, transparent)) and (backdrop-filter: blur(1px)) {
        .scroll-edge-header::before {
          background: rgba(245, 245, 244, 0.94); backdrop-filter: blur(10px);
          mask-image: linear-gradient(#000 64%, transparent);
        }
      }
      .scroll-edge-demo::after {
        content: ''; position: absolute; inset: auto 0 0; height: 40px; pointer-events: none;
        background: linear-gradient(0deg, #f5f5f4, rgba(245, 245, 244, 0.77) 30%, transparent);
      }
      @media (prefers-reduced-transparency: reduce) {
        .scroll-edge-header::before { inset-block-end: 0; mask-image: none; backdrop-filter: none; background: #f5f5f4; }
        .scroll-edge-scroll { inset-block-start: 42px; }
        .scroll-edge-tracks { padding-block: 7px 12px; }
        .scroll-edge-demo::after { display: none; }
      }
    `,
    mount(host) {
      const frame = element('div', 'scroll-edge-demo');
      const header = element('div', 'scroll-edge-header');
      header.append(element('strong', '', '我的收藏歌单'), element('span', '', '上下滚动'));
      const scroller = element('div', 'scroll-edge-scroll');
      scroller.tabIndex = 0;
      scroller.setAttribute('role', 'region');
      scroller.setAttribute('aria-label', '我的收藏歌单');
      const list = element('ol', 'scroll-edge-tracks');
      tracks.forEach(([title, duration], index) => {
        const track = element('li', 'scroll-edge-track');
        const number = String(index + 1).padStart(2, '0');
        track.append(element('span', '', `${number} · ${title}`), element('span', 'scroll-edge-time', duration));
        list.append(track);
      });
      scroller.append(list);
      frame.append(header, scroller);
      host.append(frame);
      return {
        replay() {
          scroller.scrollTop = 0;
          scroller.scrollTo({ top: 66, behavior: motionEnabled() ? 'smooth' : 'auto' });
        },
      };
    },
  },
} satisfies DemoDefinition;
