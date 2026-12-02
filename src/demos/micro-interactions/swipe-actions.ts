import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'swipe-actions',
  categoryId: 'micro-interactions',
  name: '左滑删除与右滑归档',
  nameEn: 'Swipe Actions',
  order: 15,
  summary: '列表行向左拖出红色删除、向右拖出归档操作，越过阈值松手直接执行，未过则回弹，执行后该行高度折叠消失。',
  explanation: '像邮件 App：手指把一封邮件往左一划出现“删除”，往右一划是“归档”，划得够远松手就直接办了。',
  tags: ['左滑删除', '右滑归档', 'Swipe Actions', 'Dismissible', '列表滑动操作', 'swipe to delete', '邮件列表'],
  references: {
    web: { keyword: 'Pointer Events + translateX · touch-action: pan-y · height collapse transition' },
    flutter: { keyword: 'Dismissible(background, secondaryBackground) · flutter_slidable' },
    swiftui: { keyword: '.swipeActions(edge: .trailing / .leading, allowsFullSwipe: true)' },
    compose: { keyword: 'SwipeToDismissBox(state, backgroundContent) · rememberSwipeToDismissBoxState' },
  },
  prompt: {
    requirements: [
      '行内容层随指针水平位移（touch-action: pan-y 保留纵向滚动），底层分别在左右露出归档（中性灰绿）与删除（暖红）操作区，图标随位移由 0.6 放大到 1。',
      '位移超过行宽 35% 或速度 > 0.5 px/ms 松手视为执行：内容滑出 200 ms，随后高度从 N→0 折叠 200 ms 并移除；未过阈值 180 ms 回弹。',
      '为执行提供「撤销」条（5 秒）以及行内按钮/键盘 Delete 等效入口，保证非手势用户可达。',
    ],
    acceptance: [
      '横向拖动不触发页面纵向滚动，且阈值前后背景文案（“松开删除”）正确切换。',
      '执行后列表自动补位，点击撤销可恢复该行。',
    ],
  },
  preview: {
    hint: '向左或向右拖动邮件行；也可点击「重置」恢复列表。',
    styles: `
      .sw-list { width: min(100%, 21rem); display: grid; gap: 6px; }
      .sw-row { position: relative; overflow: hidden; border-radius: 12px; background: #09090b; transition: height 200ms ease, opacity 200ms ease, margin 200ms ease; height: 3.5rem; }
      .sw-bg { position: absolute; inset: 0; display: flex; align-items: center; justify-content: space-between; padding: 0 16px; font-size: .75rem; font-weight: 700; }
      .sw-archive { background: #3f6b58; color: #ecfdf5; }
      .sw-delete { background: #a1453d; color: #fef2f2; }
      .sw-bg span { opacity: 0; transition: opacity 120ms; }
      .sw-content { position: relative; height: 100%; display: flex; flex-direction: column; justify-content: center; padding: 0 14px; background: #27272a; color: #f4f4f5; touch-action: pan-y; user-select: none; cursor: grab; }
      .sw-content strong { font-size: .8125rem; }
      .sw-content small { color: #a1a1aa; font-size: .6875rem; }
      .sw-content[data-drag="false"] { transition: transform 180ms cubic-bezier(.2,.8,.2,1); }
      .sw-undo { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; border-radius: 10px; background: #fafaf9; color: #18181b; font-size: .75rem; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const list = element('div', 'sw-list');
      const undoBar = element('div', 'sw-undo');
      undoBar.hidden = true;
      const undoText = element('span');
      const undoBtn = button('撤销', 'demo-control');
      undoBar.append(undoText, undoBtn);
      const reset = button('重置列表', 'demo-control');
      stack.append(list, undoBar, reset);
      host.append(stack);

      const data = [['产品周报', '本周迭代与风险'], ['设计评审', '周三 14:00 会议室'], ['账单提醒', '本月账单已生成'], ['团队聚餐', '周五晚确认人数']];
      let removed: { row: HTMLElement; next: Element | null; label: string } | undefined;
      let timer = 0;
      const timers: number[] = [];

      function addRow(title: string, sub: string): void {
        const row = element('div', 'sw-row');
        const bg = element('div', 'sw-bg');
        const left = element('div', 'sw-archive');
        left.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;padding:0 16px';
        const lText = element('span', '', '归档');
        left.append(lText);
        const right = element('div', 'sw-delete');
        right.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:flex-end;padding:0 16px';
        const rText = element('span', '', '删除');
        right.append(rText);
        bg.append(left, right);
        bg.style.cssText = 'position:absolute;inset:0';
        left.style.display = 'none'; right.style.display = 'none';
        const content = element('div', 'sw-content');
        content.dataset.drag = 'false';
        content.append(element('strong', '', title), element('small', '', sub));
        row.append(bg, content);
        list.append(row);

        let sx = 0, dx = 0, t0 = 0, drag = false;
        content.addEventListener('pointerdown', (e) => { drag = true; sx = e.clientX; t0 = performance.now(); content.dataset.drag = 'true'; content.setPointerCapture(e.pointerId); });
        content.addEventListener('pointermove', (e) => {
          if (!drag) return;
          dx = e.clientX - sx;
          content.style.transform = `translateX(${dx}px)`;
          left.style.display = dx > 0 ? 'flex' : 'none';
          right.style.display = dx < 0 ? 'flex' : 'none';
          const over = Math.abs(dx) > row.clientWidth * 0.35;
          lText.style.opacity = rText.style.opacity = '1';
          lText.textContent = over ? '松开归档' : '归档';
          rText.textContent = over ? '松开删除' : '删除';
        });
        const end = () => {
          if (!drag) return;
          drag = false;
          content.dataset.drag = 'false';
          const v = Math.abs(dx) / Math.max(1, performance.now() - t0);
          if (Math.abs(dx) > row.clientWidth * 0.35 || v > 0.5) remove(row, content, dx > 0 ? '归档' : '删除', title);
          else content.style.transform = '';
          dx = 0;
        };
        content.addEventListener('pointerup', end);
        content.addEventListener('pointercancel', end);
      }
      function remove(row: HTMLElement, content: HTMLElement, verb: string, title: string): void {
        content.style.transition = motionEnabled() ? 'transform 200ms ease-in' : 'none';
        content.style.transform = `translateX(${verb === '归档' ? 420 : -420}px)`;
        timers.push(window.setTimeout(() => {
          row.style.height = '0px'; row.style.opacity = '0'; row.style.marginBlock = '-3px';
          timers.push(window.setTimeout(() => {
            removed = { row, next: row.nextElementSibling, label: verb };
            row.remove();
            undoText.textContent = `已${verb}「${title}」`;
            undoBar.hidden = false;
            window.clearTimeout(timer);
            timer = window.setTimeout(() => { undoBar.hidden = true; removed = undefined; }, 5000);
          }, motionEnabled() ? 200 : 0));
        }, motionEnabled() ? 200 : 0));
      }
      function build(): void {
        list.replaceChildren();
        undoBar.hidden = true;
        for (const [t, s] of data) addRow(t ?? '', s ?? '');
      }
      undoBtn.addEventListener('click', () => {
        if (!removed) return;
        const { row, next } = removed;
        const content = row.querySelector<HTMLElement>('.sw-content');
        row.style.height = ''; row.style.opacity = ''; row.style.marginBlock = '';
        if (content) { content.style.transform = ''; content.style.transition = ''; }
        list.insertBefore(row, next && list.contains(next) ? next : null);
        undoBar.hidden = true; removed = undefined;
      });
      reset.addEventListener('click', build);
      build();
      return {
        replay: build,
        destroy() { window.clearTimeout(timer); timers.forEach((t) => window.clearTimeout(t)); },
      };
    },
  },
} satisfies DemoDefinition;
