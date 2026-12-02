import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { icon } from '../../ui/icons';
import { motionEnabled, play } from '../../ui/preview';

export default {
  id: 'mini-to-full-player',
  categoryId: 'music-ktv',
  name: '迷你播放条展开全屏播放器',
  nameEn: 'Mini-Bar to Fullscreen Player',
  order: 25,
  summary: '点击页面底部的悬浮迷你播放条，封面、曲名与容器平滑上推变形为全屏沉浸播放页，支持下拉或点击顶部手柄原路缩回。',
  explanation: '像 Apple Music 或网易云音乐底部的窄条播放器，轻轻一点整条向上拉大铺满屏幕，封面从小方块长成大专辑图，收起时又严丝合缝落回原位。',
  tags: ['迷你播放条', 'Mini Player', '全屏播放器', '容器展开', 'Apple Music', 'Bottom Bar Expand', '共享封面'],
  references: {
    web: { keyword: 'FLIP Layout Transition · View Transition API · transform + clip-path' },
    flutter: { keyword: 'OpenContainer · Hero · DraggableScrollableSheet' },
    swiftui: { keyword: 'matchedGeometryEffect · .sheet · .navigationTransition(.zoom)' },
    compose: { keyword: 'SharedTransitionLayout · AnchoredDraggable · AnimatedContent' },
  },
  prompt: {
    requirements: [
      '常驻歌单底部的迷你播放条（高度 52–60px，圆角 14px）包含小封面、单行歌名与播放/暂停键；点击非按钮区域触发 360–420 ms 弹簧缓出展开（cubic-bezier(0.22, 1, 0.36, 1)）。',
      '通过 FLIP 或共享几何过渡同步插值外框高度、圆角与封面尺寸位置；迷你控制行在 100 ms 内淡出，全屏进度条、主控键与歌词摘要在后半程淡入。',
      '全屏顶部保留下拉指示条与显式收起按钮，支持 Escape 键与向下拖拽超过 56px 阈值关闭并将焦点交还迷你条；prefers-reduced-motion 下直接淡切切换。',
    ],
    acceptance: [
      '点击迷你播放条内独立的播放/暂停按钮仅切换播放状态，不误触发展开全屏。',
      '展开与收起动画连续顺滑，焦点在迷你条与全屏收起按钮之间准确往返。',
    ],
  },
  preview: {
    hint: '点击底部迷你播放条空白处展开全屏播放器，或向下拖动顶部横条收起。',
    styles: `
      .mp-phone {
        position: relative; width: min(100%, 20.5rem); height: 17.5rem; overflow: hidden;
        border-radius: var(--radius-lg); border: 1px solid var(--stage-rule);
        background: #f8fafc; color: var(--ink); box-shadow: 0 16px 34px rgba(15, 23, 42, 0.35);
      }
      .mp-list { display: grid; gap: 6px; padding: 12px 12px 68px; margin: 0; list-style: none; }
      .mp-row {
        display: flex; justify-content: space-between; padding: 7px 10px; border-radius: 8px;
        background: #ffffff; border: 1px solid var(--rule); font-size: 0.75rem; color: var(--ink-soft);
      }
      .mp-shell {
        position: absolute; inset: auto 8px 8px; border-radius: 13px; overflow: hidden;
        background: #18181b; color: #f8fafc; border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 10px 24px rgba(15, 23, 42, 0.32);
      }
      .mp-shell[data-expanded="true"] { inset: 0; border-radius: var(--radius-lg); background: linear-gradient(180deg, #27272a, #141417); }
      .mp-mini {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 7px 10px; cursor: pointer;
      }
      .mp-mini-main { display: flex; align-items: center; gap: 9px; min-width: 0; flex: 1; background: transparent; border: 0; color: inherit; padding: 0; text-align: start; }
      .mp-mini-cover { width: 34px; height: 34px; border-radius: 7px; object-fit: cover; flex: none; }
      .mp-mini-meta { display: grid; min-width: 0; }
      .mp-mini-title { font-size: 0.8125rem; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .mp-mini-sub { font-size: 0.6875rem; color: #a1a1aa; }
      .mp-mini-play {
        display: grid; place-items: center; width: 32px; height: 32px; border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.18); background: rgba(255,255,255,0.1); color: #ffffff;
      }
      .mp-full { display: grid; gap: 10px; padding: 10px 16px 14px; height: 100%; align-content: space-between; }
      .mp-grab-bar { display: flex; justify-content: space-between; align-items: center; touch-action: none; cursor: grab; }
      .mp-pill-bar { width: 36px; height: 4px; border-radius: 999px; background: rgba(255,255,255,0.32); margin-inline: auto; }
      .mp-collapse-btn {
        display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.16); background: rgba(255,255,255,0.08); color: #e4e4e7; font-size: 0.75rem;
      }
      .mp-full-cover { width: 6.75rem; height: 6.75rem; border-radius: 12px; object-fit: cover; justify-self: center; box-shadow: 0 12px 24px rgba(0,0,0,0.45); }
      .mp-full-info { text-align: center; }
      .mp-full-info strong { display: block; font-size: 0.9375rem; }
      .mp-full-info span { font-size: 0.75rem; color: #a1a1aa; }
      .mp-progress { height: 4px; border-radius: 999px; background: rgba(255,255,255,0.16); overflow: hidden; }
      .mp-progress > i { display: block; width: 42%; height: 100%; background: #f8fafc; border-radius: 999px; }
      .mp-transport { display: flex; justify-content: center; align-items: center; gap: 14px; }
      .mp-main-play {
        display: grid; place-items: center; width: 40px; height: 40px; border-radius: 999px;
        border: 0; background: #f8fafc; color: #18181b;
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const phone = element('div', 'mp-phone');
      const list = element('ul', 'mp-list');
      for (const [t, d] of [['01 · 峡谷余晖', '03:48'], ['02 · 潮汐慢行', '04:12'], ['03 · 夜航信标', '03:29'], ['04 · 北纬海岸', '05:04']]) {
        const li = element('li', 'mp-row');
        li.append(element('span', '', t), element('span', '', d));
        list.append(li);
      }

      const shell = element('div', 'mp-shell');
      const mini = element('div', 'mp-mini');
      const miniOpen = element('button', 'mp-mini-main');
      miniOpen.type = 'button';
      miniOpen.setAttribute('aria-label', '展开全屏播放器：峡谷余晖');
      const miniCover = element('img', 'mp-mini-cover');
      miniCover.src = canyon;
      miniCover.alt = '';
      const miniMeta = element('span', 'mp-mini-meta');
      miniMeta.append(element('span', 'mp-mini-title', '峡谷余晖 (Acoustic)'), element('span', 'mp-mini-sub', '点击展开全屏播放页'));
      miniOpen.append(miniCover, miniMeta);
      const miniPlay = button('播放或暂停', 'mp-mini-play', 'play', true);
      mini.append(miniOpen, miniPlay);

      const full = element('div', 'mp-full');
      full.hidden = true;
      const topBar = element('div', 'mp-grab-bar');
      const collapseBtn = button('收起', 'mp-collapse-btn', 'down');
      topBar.append(collapseBtn, element('span', 'mp-pill-bar'), element('span', '', '01:36'));

      const fullCover = element('img', 'mp-full-cover');
      fullCover.src = canyon;
      fullCover.alt = '';
      const info = element('div', 'mp-full-info');
      info.append(element('strong', '', '峡谷余晖 (Acoustic)'), element('span', '', '林间室内乐团 · 无损音质'));
      const prog = element('div', 'mp-progress');
      prog.append(element('i'));
      const transport = element('div', 'mp-transport');
      const fullPlay = button('播放或暂停', 'mp-main-play', 'play', true);
      transport.append(fullPlay);
      full.append(topBar, fullCover, info, prog, transport);

      shell.append(mini, full);
      phone.append(list, shell);
      const caption = element('p', 'demo-caption', '当前为底部悬浮迷你条');
      caption.setAttribute('aria-live', 'polite');
      stack.append(phone, caption);
      host.append(stack);

      let expanded = false;
      let playing = false;
      let anim: Animation | undefined;
      let dragStartY: number | null = null;

      function syncPlayButtons(): void {
        const glyph = playing ? 'pause' : 'play';
        miniPlay.replaceChildren(icon(glyph));
        fullPlay.replaceChildren(icon(glyph));
      }

      function setExpanded(next: boolean, focusTarget: boolean): void {
        if (expanded === next) return;
        const first = shell.getBoundingClientRect();
        anim?.cancel();
        shell.style.transform = '';
        expanded = next;
        shell.dataset.expanded = String(expanded);
        mini.hidden = expanded;
        full.hidden = !expanded;
        list.inert = expanded;
        caption.textContent = expanded ? '已展开全屏播放器 · 点击收起或向下拖拽回落' : '已缩回底部迷你播放条';

        if (motionEnabled()) {
          const last = shell.getBoundingClientRect();
          if (last.width && last.height) {
            const dx = first.left - last.left;
            const dy = first.top - last.top;
            const sx = first.width / last.width;
            const sy = first.height / last.height;
            anim = play(shell, [
              { transformOrigin: 'top left', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
              { transformOrigin: 'top left', transform: 'none' },
            ], { duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
          }
        }
        if (focusTarget) (expanded ? collapseBtn : miniOpen).focus();
      }

      const togglePlay = (e: Event) => {
        e.stopPropagation();
        playing = !playing;
        syncPlayButtons();
        caption.textContent = playing ? '播放状态：正在播放' : '播放状态：已暂停';
      };

      miniOpen.addEventListener('click', () => setExpanded(true, true));
      collapseBtn.addEventListener('click', () => setExpanded(false, true));
      miniPlay.addEventListener('click', togglePlay);
      fullPlay.addEventListener('click', togglePlay);

      topBar.addEventListener('pointerdown', (e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        dragStartY = e.clientY;
        topBar.setPointerCapture(e.pointerId);
      });
      topBar.addEventListener('pointermove', (e) => {
        if (dragStartY === null || !expanded) return;
        const dy = Math.max(0, e.clientY - dragStartY);
        shell.style.transform = `translateY(${dy * 0.65}px)`;
      });
      const finishDrag = (e: PointerEvent) => {
        if (dragStartY === null) return;
        const dy = e.clientY - dragStartY;
        dragStartY = null;
        shell.style.transform = '';
        if (dy > 42) setExpanded(false, true);
      };
      topBar.addEventListener('pointerup', finishDrag);
      topBar.addEventListener('pointercancel', finishDrag);

      host.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && expanded) setExpanded(false, true);
      });

      return {
        replay() { setExpanded(!expanded, false); },
        destroy() { anim?.cancel(); },
      };
    },
  },
} satisfies DemoDefinition;
