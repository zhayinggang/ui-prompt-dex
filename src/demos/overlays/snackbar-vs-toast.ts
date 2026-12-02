import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'snackbar-vs-toast',
  categoryId: 'overlays',
  name: 'Snackbar 与 Toast 对比',
  nameEn: 'Snackbar vs Toast',
  order: 15,
  summary: 'Toast 是纯文字、无操作、短暂自消失的被动通知；Snackbar 位于底部、可带一个「撤销」类操作，停留更久并可手动关闭。',
  explanation: '像便利贴和小纸条：Toast 只是一句“已保存”，一会儿就没；Snackbar 还附带一个“撤销”按钮，让你有机会反悔。',
  tags: ['Snackbar', 'Toast', '轻提示', '撤销操作', '底部提示', '消息条', 'Snack bar action'],
  references: {
    web: { keyword: 'role="status" / aria-live="polite" · role="alert"（错误）· <dialog> 非模态' },
    flutter: { keyword: 'ScaffoldMessenger.showSnackBar(SnackBar(action)) · fluttertoast' },
    swiftui: { keyword: '自定义 overlay + transition(.move(edge: .bottom)) · 无系统 Toast' },
    compose: { keyword: 'SnackbarHost(SnackbarHostState) · showSnackbar(actionLabel, duration)' },
  },
  prompt: {
    requirements: [
      'Toast：单行文本、无操作按钮，居中或底部显示 2–3 s 后自动消失，不可聚焦；使用 role="status" 播报。Snackbar：最多一个文本操作（如「撤销」），时长 4–10 s（含操作时 ≥ 6 s），悬停/聚焦时暂停计时，宽度 ≤ 600px。',
      '入场 200 ms 上滑 + 淡入，退场 150 ms 淡出；同一时间只显示一条 Snackbar，新的替换旧的（队列化），不得遮挡 FAB 与底部导航（上移 16px 避让）。',
      '点击「撤销」后立即回滚业务状态并关闭条；破坏性错误请使用 Dialog 或 Banner 而非 Toast。',
    ],
    acceptance: [
      '触发 Snackbar 后在超时内点击「撤销」能恢复被删除条目；超时后撤销入口消失。',
      'Toast 不抢夺焦点且不含可点击元素。',
    ],
  },
  preview: {
    hint: '点击「发送 Toast」与「删除条目（Snackbar）」，比较两者的信息量与操作能力。',
    styles: `
      .sb-stage { position: relative; width: min(100%, 22rem); height: 14rem; border-radius: var(--radius-lg); overflow: hidden; background: #18181b; border: 1px solid var(--stage-rule); color: #f4f4f5; display: grid; align-content: start; gap: 10px; padding: 14px; }
      .sb-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; border-radius: 10px; background: #27272a; font-size: .8125rem; }
      .sb-toast, .sb-snack { position: absolute; left: 50%; transform: translate(-50%, 16px); opacity: 0; pointer-events: none; transition: transform 200ms cubic-bezier(.2,0,0,1), opacity 150ms; }
      .sb-toast { bottom: 14px; padding: 8px 16px; border-radius: 999px; background: rgba(250,250,249,.92); color: #18181b; font-size: .75rem; font-weight: 600; white-space: nowrap; }
      .sb-snack { bottom: 14px; width: calc(100% - 28px); display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 8px 10px 14px; border-radius: 10px; background: #fafaf9; color: #18181b; font-size: .8125rem; }
      .sb-toast[data-on="true"], .sb-snack[data-on="true"] { transform: translate(-50%, 0); opacity: 1; }
      .sb-snack[data-on="true"] { pointer-events: auto; }
      .sb-undo { border: 0; background: transparent; color: #3f6b58; font-weight: 800; font-size: .8125rem; padding: 6px 10px; border-radius: 8px; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'sb-stage');
      const list = element('div');
      list.style.cssText = 'display:grid;gap:8px';
      const toast = element('div', 'sb-toast', '已保存草稿');
      toast.setAttribute('role', 'status');
      const snack = element('div', 'sb-snack');
      const snackText = element('span', '', '已删除 1 项');
      const undo = element('button', 'sb-undo', '撤销');
      undo.type = 'button';
      snack.append(snackText, undo);
      stage.append(list, toast, snack);
      const actions = element('div', 'demo-actions');
      const toastBtn = button('发送 Toast', 'demo-control');
      const snackBtn = button('删除条目（Snackbar）', 'demo-control demo-control-light');
      actions.append(toastBtn, snackBtn);
      stack.append(stage, actions);
      host.append(stack);

      const rows: HTMLElement[] = [];
      for (const n of ['会议纪要.md', '设计稿 v3.fig', '周报.docx']) {
        const r = element('div', 'sb-row', n);
        list.append(r);
        rows.push(r);
      }
      let tToast = 0;
      let tSnack = 0;
      let removed: HTMLElement | undefined;
      let lastIdx = 0;
      toastBtn.addEventListener('click', () => {
        toast.dataset.on = 'true';
        window.clearTimeout(tToast);
        tToast = window.setTimeout(() => { toast.dataset.on = 'false'; }, 2200);
      });
      function del(): void {
        const target = rows.find((r) => r.isConnected);
        if (!target) { snackText.textContent = '没有可删除的条目'; }
        else { lastIdx = rows.indexOf(target); removed = target; target.remove(); snackText.textContent = `已删除「${target.textContent ?? ''}」`; }
        snack.dataset.on = 'true';
        window.clearTimeout(tSnack);
        tSnack = window.setTimeout(() => { snack.dataset.on = 'false'; removed = undefined; }, 6000);
      }
      snackBtn.addEventListener('click', del);
      undo.addEventListener('click', () => {
        if (removed) {
          const next = rows.slice(lastIdx + 1).find((r) => r.isConnected) ?? null;
          list.insertBefore(removed, next);
          removed = undefined;
        }
        snack.dataset.on = 'false';
        window.clearTimeout(tSnack);
      });
      snack.addEventListener('pointerenter', () => window.clearTimeout(tSnack));
      return {
        replay: del,
        destroy() { window.clearTimeout(tToast); window.clearTimeout(tSnack); },
      };
    },
  },
} satisfies DemoDefinition;
