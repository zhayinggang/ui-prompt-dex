import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'pull-to-refresh',
  categoryId: 'micro-interactions',
  name: '下拉刷新',
  nameEn: 'Pull-to-Refresh',
  order: 25,
  summary: '列表位于顶部时下拉出现带进度的指示器，超过 64px 阈值松手进入加载态并插入新内容，随后指示器收回。',
  explanation: '像拉老式拉绳灯：拉得够长松手就“咔”一声触发，拉得不够就缩回去，拉的过程中有个圈告诉你拉到哪了。',
  tags: ['下拉刷新', 'Pull to Refresh', 'RefreshIndicator', 'refreshable', '列表刷新', '加载指示', 'overscroll'],
  references: {
    web: { keyword: 'touch/pointer drag when scrollTop === 0 · overscroll-behavior-y: contain' },
    flutter: { keyword: 'RefreshIndicator(onRefresh) · CupertinoSliverRefreshControl' },
    swiftui: { keyword: '.refreshable { await load() }' },
    compose: { keyword: 'PullToRefreshBox(isRefreshing, onRefresh) · rememberPullToRefreshState' },
  },
  prompt: {
    requirements: [
      '仅当滚动容器 scrollTop === 0 且手势向下时进入下拉；位移使用阻尼（≈0.5×）并限制最大 120px，指示器圆环进度 = min(位移 / 64, 1)，超过阈值时变为“松开刷新”。',
      '松手后若超过阈值：内容停靠在 56px 处并旋转指示器（加载中），请求完成后以 220 ms 回收；未过阈值 180 ms 回弹。加载期间忽略重复下拉。',
      '提供按钮 / 键盘（如 R 键）刷新入口；失败时展示行内重试提示；prefers-reduced-motion 下用静态进度条代替旋转。',
    ],
    acceptance: [
      '不在顶部时下拉不会触发刷新；越过阈值前后文案正确切换。',
      '刷新完成后新条目置顶出现，指示器完全收回无残留位移。',
    ],
  },
  preview: {
    hint: '在列表顶部向下拖动并松手，或点击「手动刷新」。',
    styles: `
      .ptr-view { position: relative; width: min(100%, 20rem); height: 14rem; border-radius: var(--radius-lg); overflow: hidden; background: #18181b; border: 1px solid var(--stage-rule); }
      .ptr-ind { position: absolute; top: 0; left: 0; right: 0; height: 56px; display: grid; place-items: center; color: #d4d4d8; font-size: .75rem; }
      .ptr-ring { width: 22px; height: 22px; border-radius: 50%; border: 2.5px solid rgba(255,255,255,.18); border-top-color: #fafaf9; }
      .ptr-ring[data-spin="true"] { animation: ptr-spin 700ms linear infinite; }
      @keyframes ptr-spin { to { transform: rotate(360deg); } }
      .ptr-scroll { position: absolute; inset: 0; overflow-y: auto; background: #18181b; touch-action: pan-y; scrollbar-width: thin; }
      .ptr-list { display: grid; gap: 6px; padding: 10px; }
      .ptr-item { padding: 10px 12px; border-radius: 10px; background: #27272a; color: #f4f4f5; font-size: .8125rem; }
      .ptr-item small { display: block; color: #a1a1aa; font-size: .6875rem; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const view = element('div', 'ptr-view');
      const ind = element('div', 'ptr-ind');
      const ring = element('div', 'ptr-ring');
      const label = element('span', '', '下拉刷新');
      const indInner = element('div');
      indInner.style.cssText = 'display:grid;gap:4px;justify-items:center';
      indInner.append(ring, label);
      ind.append(indInner);
      const scroll = element('div', 'ptr-scroll');
      scroll.tabIndex = 0;
      const list = element('div', 'ptr-list');
      scroll.append(list);
      view.append(ind, scroll);
      const manual = button('手动刷新', 'demo-control demo-control-light', 'replay');
      stack.append(view, manual);
      host.append(stack);

      let seq = 0;
      let loading = false;
      let pull = 0;
      let startY = 0;
      let dragging = false;
      const timers: number[] = [];
      const add = (t: string) => {
        const it = element('div', 'ptr-item', t);
        it.append(element('small', '', `更新于 ${new Date().toLocaleTimeString('zh-CN', { hour12: false })}`));
        list.prepend(it);
      };
      for (let i = 3; i >= 1; i--) add(`初始动态 ${i}`);

      function setPull(p: number, animate: boolean): void {
        pull = p;
        scroll.style.transition = animate && motionEnabled() ? 'transform 200ms cubic-bezier(.2,.8,.2,1)' : 'none';
        scroll.style.transform = `translateY(${p}px)`;
      }
      function refresh(): void {
        if (loading) return;
        loading = true;
        ring.dataset.spin = String(motionEnabled());
        label.textContent = '加载中…';
        setPull(56, true);
        timers.push(window.setTimeout(() => {
          seq += 1;
          add(`新内容 #${seq}`);
          loading = false;
          ring.dataset.spin = 'false';
          label.textContent = '已更新';
          setPull(0, true);
          timers.push(window.setTimeout(() => { label.textContent = '下拉刷新'; }, 600));
        }, 1100));
      }
      scroll.addEventListener('pointerdown', (e) => {
        if (loading || scroll.scrollTop > 0) return;
        dragging = true; startY = e.clientY;
        scroll.setPointerCapture(e.pointerId);
      });
      scroll.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const d = e.clientY - startY;
        if (d <= 0) { setPull(0, false); return; }
        setPull(Math.min(120, d * 0.5), false);
        ring.style.transform = `rotate(${Math.min(pull / 64, 1) * 270}deg)`;
        label.textContent = pull >= 64 * 0.5 * 2 ? '松开刷新' : '下拉刷新';
      });
      const end = () => {
        if (!dragging) return;
        dragging = false;
        ring.style.transform = '';
        if (pull >= 64) refresh(); else { setPull(0, true); label.textContent = '下拉刷新'; }
      };
      scroll.addEventListener('pointerup', end);
      scroll.addEventListener('pointercancel', end);
      manual.addEventListener('click', refresh);
      scroll.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'r') refresh(); });
      return {
        replay: refresh,
        destroy() { timers.forEach((t) => window.clearTimeout(t)); },
      };
    },
  },
} satisfies DemoDefinition;
