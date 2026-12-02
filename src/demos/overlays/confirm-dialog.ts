import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled, play } from '../../ui/preview';

export default {
  id: 'confirm-dialog',
  categoryId: 'overlays',
  name: '居中确认对话框（危险态）',
  nameEn: 'Centered Confirm Dialog (Destructive)',
  order: 25,
  summary: '破坏性操作前弹出居中模态确认：背景变暗、焦点锁定，红色危险按钮需明确动词，默认焦点落在安全的「取消」。',
  explanation: '像删文件前电脑问你“真的要删吗？”：整个界面暗下来逼你看这一个问题，默认选“取消”，要删得主动点红色按钮。',
  tags: ['确认对话框', 'Confirm Dialog', 'AlertDialog', '危险操作', '删除确认', 'Modal', 'Destructive Action'],
  references: {
    web: { keyword: '<dialog>.showModal() · role="alertdialog" aria-labelledby/describedby · ::backdrop' },
    flutter: { keyword: 'showDialog + AlertDialog · CupertinoAlertDialog(isDestructiveAction)' },
    swiftui: { keyword: '.confirmationDialog / .alert(role: .destructive) · Button(role: .destructive)' },
    compose: { keyword: 'AlertDialog(onDismissRequest, confirmButton, dismissButton)' },
  },
  prompt: {
    requirements: [
      '使用原生 dialog.showModal() 或等价焦点陷阱：宽度 280–560px，圆角 28px，标题 + 一句后果说明 + 两个按钮；背景 scrim 不透明度 0.32–0.5，入场 scale(0.92→1) + opacity 200 ms，退场 120 ms。',
      '危险按钮使用动词明确的文案（“删除项目”而非“确定”）与暖红色，置于右侧；默认焦点放在「取消」；Esc 与点击遮罩视为取消。',
      '不可逆操作需在文案中说明影响范围（数量/是否可撤销）；确认后关闭并将焦点移到合理位置（下一项或列表容器），同时用 Snackbar 提供撤销入口（若可撤销）。',
    ],
    acceptance: [
      '打开后 Tab 只在对话框内循环，Esc 取消并把焦点还给触发按钮。',
      '确认删除后列表条目消失，状态文本更新。',
    ],
  },
  preview: {
    hint: '点击「删除项目」打开对话框；Esc / 遮罩 / 取消关闭，红色按钮确认。',
    styles: `
      .cd-stage { position: relative; width: min(100%, 22rem); height: 13rem; border-radius: var(--radius-lg); overflow: hidden; background: #27272a; border: 1px solid var(--stage-rule); display: grid; place-items: center; }
      .cd-card { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 14px; background: #3f3f46; color: #f4f4f5; font-size: .875rem; }
      .cd-scrim { position: absolute; inset: 0; background: rgba(9,9,11,.5); opacity: 0; pointer-events: none; transition: opacity 200ms; display: grid; place-items: center; }
      .cd-stage[data-open="true"] .cd-scrim { opacity: 1; pointer-events: auto; }
      .cd-dialog { width: 17.5rem; padding: 20px 20px 14px; border-radius: 28px; background: #fafaf9; color: #1c1917; display: grid; gap: 8px; box-shadow: 0 24px 48px rgba(0,0,0,.4); }
      .cd-dialog h3 { margin: 0; font-size: 1.0625rem; }
      .cd-dialog p { font-size: .8125rem; color: #57534e; line-height: 1.5; }
      .cd-acts { display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px; }
      .cd-btn { padding: 8px 16px; border-radius: 999px; border: 0; background: transparent; color: #44403c; font-weight: 650; font-size: .8125rem; }
      .cd-btn:hover { background: #e7e5e4; }
      .cd-danger { background: #a1453d; color: #fff; }
      .cd-danger:hover { background: #8b3a33; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'cd-stage');
      stage.dataset.open = 'false';
      const card = element('div', 'cd-card');
      const cardText = element('span', '', '📁 季度复盘项目');
      const trigger = button('删除项目', 'demo-control demo-control-light', 'trash');
      card.append(cardText, trigger);
      const scrim = element('div', 'cd-scrim');
      const dialog = element('div', 'cd-dialog');
      dialog.setAttribute('role', 'alertdialog');
      dialog.setAttribute('aria-modal', 'true');
      dialog.setAttribute('aria-labelledby', 'cd-title');
      dialog.setAttribute('aria-describedby', 'cd-desc');
      const h = element('h3', '', '删除「季度复盘项目」？');
      h.id = 'cd-title';
      const p = element('p', '', '将同时删除其中 12 个文件，此操作无法撤销。');
      p.id = 'cd-desc';
      const acts = element('div', 'cd-acts');
      const cancel = element('button', 'cd-btn', '取消'); cancel.type = 'button';
      const ok = element('button', 'cd-btn cd-danger', '删除项目'); ok.type = 'button';
      acts.append(cancel, ok);
      dialog.append(h, p, acts);
      scrim.append(dialog);
      stage.append(card, scrim);
      const status = element('p', 'demo-caption', '项目存在');
      status.setAttribute('aria-live', 'polite');
      stack.append(stage, status);
      host.append(stack);

      let gone = false;
      let anim: Animation | undefined;
      function open(): void {
        if (gone) { gone = false; cardText.textContent = '📁 季度复盘项目'; status.textContent = '项目已恢复'; return; }
        stage.dataset.open = 'true';
        card.inert = true;
        dialog.inert = false;
        anim?.cancel();
        if (motionEnabled()) anim = play(dialog, [{ transform: 'scale(.92)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 200, easing: 'cubic-bezier(.05,.7,.1,1)' });
        cancel.focus();
      }
      function close(): void { stage.dataset.open = 'false'; card.inert = false; dialog.inert = true; trigger.focus(); }
      dialog.inert = true;
      trigger.addEventListener('click', open);
      cancel.addEventListener('click', () => { close(); status.textContent = '已取消，项目保留'; });
      ok.addEventListener('click', () => { gone = true; cardText.textContent = '（项目已删除）'; close(); status.textContent = '已删除项目'; });
      scrim.addEventListener('click', (e) => { if (e.target === scrim) { close(); status.textContent = '已取消'; } });
      stage.addEventListener('keydown', (e) => {
        if (stage.dataset.open !== 'true') return;
        if (e.key === 'Escape') { close(); status.textContent = '已取消'; }
        if (e.key === 'Tab') {
          const f = [cancel, ok];
          const i = f.indexOf(host.getRootNode() instanceof ShadowRoot ? (host.getRootNode() as ShadowRoot).activeElement as HTMLButtonElement : cancel);
          e.preventDefault();
          f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus();
        }
      });
      return {
        replay: open,
        destroy() { anim?.cancel(); },
      };
    },
  },
} satisfies DemoDefinition;
