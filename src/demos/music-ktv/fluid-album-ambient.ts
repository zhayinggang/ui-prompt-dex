import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

const albums = [
  {
    title: '风蚀砂岩 · Dusk Canyon',
    artist: 'Warm Amber Quartet',
    c1: '#9a5b35',
    c2: '#573b2c',
    c3: '#292524',
    cover: 'linear-gradient(135deg, #d97706, #78350f)',
  },
  {
    title: '苔原晨雾 · Nordic Moss',
    artist: 'Fjord Chamber Ensemble',
    c1: '#3d6356',
    c2: '#27403b',
    c3: '#182220',
    cover: 'linear-gradient(135deg, #4d7c6f, #1e3a34)',
  },
  {
    title: '深海信标 · Slate Tide',
    artist: 'Harbor Piano Solo',
    c1: '#3b556e',
    c2: '#253547',
    c3: '#161e29',
    cover: 'linear-gradient(135deg, #64748b, #1e293b)',
  },
] as const;

export default {
  id: 'fluid-album-ambient',
  categoryId: 'music-ktv',
  name: '流体专辑氛围背景',
  nameEn: 'Fluid Album Ambient Mesh',
  order: 35,
  summary: '切歌时从当前专辑封面提取两组低饱和度主从色块，在底层以长周期缓速呼吸游走，营造克制而沉浸的听歌氛围。',
  explanation: '像播放页背后随着专辑封面自动晕染开的柔和灯光墙：切到暖调民谣就泛起暖棕微光，切到冷调钢琴曲就缓缓过渡成深海灰蓝。',
  tags: ['流体背景', '专辑取色', '氛围光效', 'Mesh Gradient', 'Apple Music Lyrics', '动态背景', '切歌渐变'],
  references: {
    web: { keyword: 'Canvas 1x1 取色 / ColorThief · CSS radial-gradient · filter: blur(40px)' },
    flutter: { keyword: 'ColorScheme.fromImageProvider · AnimatedContainer · ImageFilter.blur' },
    swiftui: { keyword: 'MeshGradient (iOS 18+) · TimelineView · UIImage dominant colors' },
    compose: { keyword: 'Palette API · animateColorAsState · Brush.radialGradient' },
  },
  prompt: {
    requirements: [
      '从当前曲目封面提取 2–3 个主导色后先压暗明度（L ≤ 38%）并限制饱和度，避免高亮刺眼色块破坏白色歌词与控件的对比度。',
      '底层布置两枚大尺寸模糊色团（blur 36–56px），以 14–20 s 超长周期仅做微小位移与缩放（transform translate/scale），严禁高频闪烁抢夺视觉焦点。',
      '切歌时通过 700–900 ms 颜色插值平滑过渡色团，并在表面叠一层深色暗角遮罩确保文字对比度 ≥ 4.5:1；prefers-reduced-motion 下暂停流体游走，仅保留静态取色渐变。',
    ],
    acceptance: [
      '切换不同色调曲目时，背景氛围色柔和过渡，无断层跳变或过曝发白。',
      '前景曲名、副标题与切歌按钮在全部预设曲目下均保持清晰易读。',
    ],
  },
  preview: {
    hint: '点击「切换下一首专辑」，观察底层流体色团随封面色彩柔和晕染过渡。',
    styles: `
      .amb-stage {
        --c1: #9a5b35; --c2: #573b2c; --c3: #292524;
        position: relative; display: grid; place-items: center; width: min(100%, 22rem); height: 13.5rem;
        border-radius: var(--radius-lg); overflow: hidden; isolation: isolate;
        border: 1px solid rgba(255, 255, 255, 0.16); background: var(--c3);
        transition: background-color 800ms ease;
      }
      .amb-blob {
        position: absolute; border-radius: 50%; filter: blur(34px); z-index: -1; opacity: 0.85;
        transition: background-color 850ms ease;
      }
      .amb-blob-a {
        width: 13rem; height: 13rem; left: -12%; top: -18%; background: var(--c1);
        animation: amb-drift-a 14s ease-in-out infinite alternate;
      }
      .amb-blob-b {
        width: 12rem; height: 12rem; right: -10%; bottom: -20%; background: var(--c2);
        animation: amb-drift-b 17s ease-in-out infinite alternate;
      }
      .amb-scrim {
        position: absolute; inset: 0; z-index: -1;
        background: radial-gradient(circle at center, rgba(15, 15, 18, 0.12), rgba(15, 15, 18, 0.52));
      }
      @keyframes amb-drift-a {
        from { transform: translate(0, 0) scale(1); }
        to { transform: translate(26px, 18px) scale(1.14); }
      }
      @keyframes amb-drift-b {
        from { transform: translate(0, 0) scale(1.06); }
        to { transform: translate(-24px, -16px) scale(0.94); }
      }
      .amb-card {
        display: flex; align-items: center; gap: var(--space-3); width: min(88%, 18rem);
        padding: var(--space-3) var(--space-4); border-radius: var(--radius-md);
        background: rgba(24, 24, 27, 0.42); backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 255, 255, 0.18); color: #f8fafc;
      }
      .amb-art {
        width: 3.5rem; height: 3.5rem; border-radius: 0.625rem; flex: none;
        border: 1px solid rgba(255, 255, 255, 0.24); box-shadow: 0 8px 18px rgba(0, 0, 0, 0.35);
      }
      .amb-meta { display: grid; gap: 2px; min-width: 0; }
      .amb-meta strong { font-size: 0.875rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .amb-meta span { font-size: 0.75rem; color: rgba(248, 250, 252, 0.76); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'amb-stage');
      const card = element('div', 'amb-card');
      const art = element('div', 'amb-art');
      const meta = element('div', 'amb-meta');
      const titleEl = element('strong');
      const artistEl = element('span');
      meta.append(titleEl, artistEl);
      card.append(art, meta);
      stage.append(element('div', 'amb-blob amb-blob-a'), element('div', 'amb-blob amb-blob-b'), element('div', 'amb-scrim'), card);

      const nextBtn = button('切换下一首专辑', 'demo-control demo-control-light', 'replay');
      const status = element('p', 'demo-caption');
      status.setAttribute('aria-live', 'polite');
      stack.append(stage, nextBtn, status);
      host.append(stack);

      let index = 0;

      function applyAlbum(next: number): void {
        index = next % albums.length;
        const album = albums[index];
        if (!album) return;
        stage.style.setProperty('--c1', album.c1);
        stage.style.setProperty('--c2', album.c2);
        stage.style.setProperty('--c3', album.c3);
        art.style.background = album.cover;
        titleEl.textContent = album.title;
        artistEl.textContent = album.artist;
        status.textContent = `已提取氛围主色 ${album.c1} · 柔和低频呼吸中`;
      }

      nextBtn.addEventListener('click', () => applyAlbum(index + 1));
      applyAlbum(0);

      return {
        replay() { applyAlbum(index + 1); },
      };
    },
  },
} satisfies DemoDefinition;
