import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

const quoteLines = [
  '把未说完的话折进旧船票',
  '穿过长夜与荒原的风蚀峡谷',
  '等第一束晨光落满肩膀',
  '原来最远的远方就在耳畔',
] as const;

export default {
  id: 'lyric-poster-card',
  categoryId: 'music-ktv',
  name: '歌词分享海报卡片',
  nameEn: 'Lyric Quote Share Poster',
  order: 60,
  summary: '允许听众勾选 1–4 句走心歌词，实时排版进带封面题图、曲目落款与暖米纸质/深炭黑胶双质感的分享签卡片。',
  explanation: '像网易云音乐长按歌词生成的文艺日签卡：挑两句最戳心的话打勾，右边海报立刻自动排版好，还能切换暖白棉纸或暗黑胶片底色保存分享。',
  tags: ['歌词海报', '歌词卡片', '日签分享', 'Lyric Card', 'Share Poster', '多选摘录', '网易云歌词'],
  references: {
    web: { keyword: 'html-to-image / OffscreenCanvas · Web Share API (navigator.share)' },
    flutter: { keyword: 'RepaintBoundary.toImage() · share_plus · CheckboxListTile' },
    swiftui: { keyword: 'ImageRenderer (iOS 16+) · ShareLink · VStack poster layout' },
    compose: { keyword: 'Modifier.drawWithContent + GraphicsLayer.toImageBitmap() · Intent.ACTION_SEND' },
  },
  prompt: {
    requirements: [
      '左侧或上方提供多选歌词列表（至少保留 1 句选中，防止生成空白海报），右侧实时同步渲染固定纵横比（如 4:5）的海报卡片预览。',
      '海报排版遵循留白与克制美学：顶部小比例圆角封面或窄横幅，中段高行距衬线/人文无衬线金句，底部配极细分割线与「曲名 — 音乐人」落款。',
      '支持一键切换「暖米棉纸（Warm Paper）」与「深炭黑胶（Charcoal Vinyl）」两种高可读主题，切换过渡控制在 220 ms 内。',
    ],
    acceptance: [
      '勾选或取消歌词行时海报正文实时增减，只剩最后 1 句选中时不可取消勾选。',
      '两种纸张主题下正文与落款对比度均清晰优雅，无文字溢出破版。',
    ],
  },
  preview: {
    hint: '勾选左侧金句组合，并点击「切换纸张质感」实时预览歌词日签海报。',
    styles: `
      .poster-workbench {
        display: grid; grid-template-columns: minmax(0, 1fr) 10.5rem; gap: var(--space-3);
        width: min(100%, 24rem); align-items: stretch;
      }
      @media (width < 420px) { .poster-workbench { grid-template-columns: 1fr; } }
      .poster-picker { display: grid; align-content: start; gap: 6px; }
      .poster-check {
        display: flex; align-items: center; gap: 6px; padding: 6px 8px; border-radius: 7px;
        border: 1px solid rgba(255,255,255,0.14); background: rgba(24,24,27,0.8);
        color: #e4e4e7; font-size: 0.75rem; cursor: pointer;
      }
      .poster-check input { accent-color: #f8fafc; margin: 0; }
      .poster-card {
        display: flex; flex-direction: column; justify-content: space-between; gap: 10px;
        padding: 12px; border-radius: 12px; background: #faf8f5; color: #1c1917;
        border: 1px solid #e7e5e4; box-shadow: 0 14px 28px rgba(0,0,0,0.32);
        transition: background-color 220ms ease, color 220ms ease, border-color 220ms ease;
      }
      .poster-card[data-theme="dark"] {
        background: #18181b; color: #f4f4f5; border-color: rgba(255,255,255,0.16);
      }
      .poster-photo { width: 100%; height: 3.5rem; object-fit: cover; border-radius: 7px; }
      .poster-quotes { display: grid; gap: 4px; font-size: 0.75rem; font-weight: 600; line-height: 1.5; }
      .poster-foot {
        padding-top: 6px; border-top: 1px solid currentColor; opacity: 0.65;
        font-size: 0.625rem; font-family: var(--app-mono);
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const bench = element('div', 'poster-workbench');
      const picker = element('div', 'poster-picker');
      const selected = new Set<number>([1, 2]);
      let darkTheme = false;

      const card = element('article', 'poster-card');
      const photo = element('img', 'poster-photo');
      photo.src = canyon;
      photo.alt = '';
      const quotes = element('div', 'poster-quotes');
      const foot = element('div', 'poster-foot', 'DUSK CANYON · 02:14');
      card.append(photo, quotes, foot);

      const checkboxes = quoteLines.map((line, idx) => {
        const label = element('label', 'poster-check');
        const cb = element('input');
        cb.type = 'checkbox';
        cb.checked = selected.has(idx);
        cb.addEventListener('change', () => {
          if (cb.checked) selected.add(idx);
          else if (selected.size > 1) selected.delete(idx);
          else cb.checked = true;
          renderPoster();
        });
        label.append(cb, element('span', '', line));
        picker.append(label);
        return cb;
      });

      const themeBtn = button('切换纸张：暖米棉纸', 'demo-control demo-control-light');
      picker.append(themeBtn);
      bench.append(picker, card);
      stack.append(bench);
      host.append(stack);

      function renderPoster(): void {
        card.dataset.theme = darkTheme ? 'dark' : 'paper';
        themeBtn.textContent = darkTheme ? '切换纸张：深炭黑胶' : '切换纸张：暖米棉纸';
        quotes.replaceChildren();
        quoteLines.forEach((line, idx) => {
          if (selected.has(idx)) quotes.append(element('p', '', line));
          const cb = checkboxes[idx];
          if (cb) cb.checked = selected.has(idx);
        });
      }

      themeBtn.addEventListener('click', () => {
        darkTheme = !darkTheme;
        renderPoster();
      });
      renderPoster();

      return {
        replay() {
          darkTheme = !darkTheme;
          renderPoster();
        },
      };
    },
  },
} satisfies DemoDefinition;
