import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'tooltip-plain-rich',
  categoryId: 'overlays',
  name: '气泡提示（Plain / Rich）',
  nameEn: 'Plain & Rich Tooltip',
  order: 35,
  summary: 'Plain Tooltip 只显示一行说明文字，悬停/聚焦延迟 500 ms 出现；Rich Tooltip 含标题、正文与操作链接，可交互并支持点击固定。',
  explanation: '像物品上的小标签：图标看不懂时鼠标放上去冒出一行字（Plain）；更复杂的功能则会弹出一张带标题和“了解更多”的小卡片（Rich）。',
  tags: ['Tooltip', '气泡提示', 'Plain Tooltip', 'Rich Tooltip', '悬停提示', 'Popover', 'title'],
  references: {
    web: { keyword: 'role="tooltip" + aria-describedby · Popover API (popover="hint") · CSS anchor positioning' },
    flutter: { keyword: 'Tooltip(message) · RichTooltip / OverlayPortal · JustTheTooltip' },
    swiftui: { keyword: '.help("说明") · .popover(isPresented:) · TipKit' },
    compose: { keyword: 'TooltipBox(PlainTooltip / RichTooltip, rememberTooltipState)' },
  },
  prompt: {
    requirements: [
      'Plain：悬停 500 ms 或键盘聚焦后显示，最大宽度 200px，12px 文字，距触发元素 4–8px；离开 / 失焦 / Esc 立即隐藏；用 aria-describedby 关联，不放置可点击内容。',
      'Rich：包含可选标题、正文（≤ 3 行）与最多 2 个文本操作；可由悬停（鼠标移入气泡不关闭）或点击触发并固定，Esc / 点击外部关闭；宽度 ≤ 312px，圆角 12px，1 级阴影。',
      '自动翻转：下方空间不足时改为上方；触控设备改为长按触发；prefers-reduced-motion 下去除缩放动画仅保留淡入。',
    ],
    acceptance: [
      '键盘 Tab 聚焦触发元素即显示 Plain 提示，Esc 可关闭。',
      '鼠标从触发元素移入 Rich 气泡时不闪退，点击「了解更多」有明确反馈。',
    ],
  },
  preview: {
    hint: '悬停或聚焦左侧图标看 Plain；点击右侧「富提示」按钮固定显示 Rich。',
    styles: `
      .tt-stage { position: relative; width: min(100%, 22rem); height: 11.5rem; border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); display: flex; align-items: center; justify-content: center; gap: 48px; }
      .tt-anchor { position: relative; display: inline-flex; }
      .tt-icon-btn { width: 44px; height: 44px; border-radius: 50%; border: 1px solid rgba(255,255,255,.14); background: #27272a; color: #f4f4f5; display: grid; place-items: center; }
      .tt-plain { position: absolute; left: 50%; bottom: calc(100% + 8px); transform: translate(-50%, 4px); padding: 4px 8px; border-radius: 6px; background: #fafaf9; color: #18181b; font-size: .75rem; white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 120ms, transform 120ms; }
      .tt-plain[data-on="true"] { opacity: 1; transform: translate(-50%, 0); }
      .tt-rich { position: absolute; left: 50%; top: calc(100% + 8px); transform: translate(-50%, -4px); width: 13rem; padding: 12px 14px; border-radius: 12px; background: #fafaf9; color: #1c1917; display: grid; gap: 4px; font-size: .75rem; box-shadow: 0 8px 22px rgba(0,0,0,.4); opacity: 0; pointer-events: none; transition: opacity 150ms, transform 150ms; z-index: 3; }
      .tt-rich[data-on="true"] { opacity: 1; pointer-events: auto; transform: translate(-50%, 0); }
      .tt-rich strong { font-size: .8125rem; }
      .tt-rich p { color: #57534e; line-height: 1.45; }
      .tt-link { justify-self: start; border: 0; background: transparent; color: #3f6b58; font-weight: 800; font-size: .75rem; padding: 2px 0; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'tt-stage');
      const a1 = element('div', 'tt-anchor');
      const b1 = element('button', 'tt-icon-btn', '✎');
      b1.type = 'button';
      b1.setAttribute('aria-label', '编辑');
      b1.setAttribute('aria-describedby', 'tt-plain');
      const plain = element('div', 'tt-plain', '编辑此条目（E）');
      plain.id = 'tt-plain';
      plain.setAttribute('role', 'tooltip');
      a1.append(b1, plain);

      const a2 = element('div', 'tt-anchor');
      const b2 = button('富提示', 'demo-control demo-control-light');
      b2.setAttribute('aria-expanded', 'false');
      const rich = element('div', 'tt-rich');
      rich.setAttribute('role', 'dialog');
      rich.setAttribute('aria-label', '自动保存说明');
      const link = element('button', 'tt-link', '了解更多');
      link.type = 'button';
      rich.append(element('strong', '', '自动保存'), element('p', '', '每 30 秒将更改同步到云端，离线时在联网后补传。'), link);
      a2.append(b2, rich);
      stage.append(a1, a2);
      const status = element('p', 'demo-caption', '悬停 / 聚焦 / 点击以查看提示');
      status.setAttribute('aria-live', 'polite');
      stack.append(stage, status);
      host.append(stack);

      let timer = 0;
      const showPlain = () => { window.clearTimeout(timer); timer = window.setTimeout(() => { plain.dataset.on = 'true'; }, 500); };
      const hidePlain = () => { window.clearTimeout(timer); plain.dataset.on = 'false'; };
      b1.addEventListener('pointerenter', showPlain);
      b1.addEventListener('focus', () => { window.clearTimeout(timer); plain.dataset.on = 'true'; });
      b1.addEventListener('pointerleave', hidePlain);
      b1.addEventListener('blur', hidePlain);
      b1.addEventListener('keydown', (e) => { if (e.key === 'Escape') hidePlain(); });
      function setRich(on: boolean): void { rich.dataset.on = String(on); b2.setAttribute('aria-expanded', String(on)); }
      b2.addEventListener('click', () => setRich(rich.dataset.on !== 'true'));
      link.addEventListener('click', () => { status.textContent = '已点击「了解更多」'; setRich(false); b2.focus(); });
      host.addEventListener('keydown', (e) => { if (e.key === 'Escape') setRich(false); });
      host.addEventListener('pointerdown', (e) => { if (!a2.contains(e.composedPath()[0] as Node)) setRich(false); });
      return {
        replay() { setRich(rich.dataset.on !== 'true'); plain.dataset.on = plain.dataset.on === 'true' ? 'false' : 'true'; },
        destroy() { window.clearTimeout(timer); },
      };
    },
  },
} satisfies DemoDefinition;
