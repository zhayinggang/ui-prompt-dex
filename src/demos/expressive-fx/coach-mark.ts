import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

const steps = [
  { target: 'a', title: '1 / 3 · 搜索', text: '点击这里可以按名称或标签快速检索词条。' },
  { target: 'b', title: '2 / 3 · 收藏', text: '把常用效果加入收藏，下次一键找到。' },
  { target: 'c', title: '3 / 3 · 新建', text: '随时创建你自己的词条并复制提示词。' },
] as const;

export default {
  id: 'coach-mark',
  categoryId: 'expressive-fx',
  name: '聚光灯新手引导',
  nameEn: 'Coach Mark Spotlight Tour',
  order: 55,
  summary: '全屏半透明遮罩在目标控件处挖出聚光洞，旁边的提示气泡逐步引导用户了解界面功能，可跳过或回退。',
  explanation: '像舞台追光灯：整个界面暗下来，只有你要介绍的那个按钮被照亮，旁边弹出一句说明，点“下一步”灯光就移到下一个按钮。',
  tags: ['新手引导', 'Coach Mark', '聚光灯', 'Onboarding Tour', 'Spotlight', '功能引导', 'Feature Discovery'],
  references: {
    web: { keyword: 'box-shadow: 0 0 0 9999px rgba(0,0,0,.6) 或 SVG mask 挖洞 · driver.js · shepherd.js' },
    flutter: { keyword: 'tutorial_coach_mark · Overlay + CustomPainter 挖洞 · ShowcaseView' },
    swiftui: { keyword: '.overlay + .mask(Rectangle().reverseMask { }) · TipKit (Tips)' },
    compose: { keyword: 'drawWithContent + BlendMode.Clear 挖洞 · Popup(tooltip) · androidx.compose TipKit 替代库' },
  },
  prompt: {
    requirements: [
      '遮罩层使用 rgba(0,0,0,0.6)，在目标元素包围盒外扩 6–8px 处以圆角矩形挖洞（可用超大 box-shadow 或 SVG mask），洞口位置与尺寸在步骤切换时以 280 ms standard 曲线平移缩放。',
      '提示气泡自动选择上/下方放置避免出屏，包含标题、正文、步骤进度（n / N）以及「上一步 / 下一步 / 跳过」；聚焦自动移至气泡内首个按钮并锁定背景交互（inert）。',
      '支持 Esc 退出、方向键切换，完成或跳过后将焦点返回触发入口并记录“已引导”标记，避免重复打扰；prefers-reduced-motion 下不做洞口位移动画。',
    ],
    acceptance: [
      '每一步聚光洞准确包住对应控件且不被遮挡，窗口尺寸变化后重新定位。',
      '键盘可完整走完引导；跳过后背景恢复可交互。',
    ],
  },
  preview: {
    hint: '点击「开始引导」，依次查看聚光灯与提示气泡，可使用 ← → 与 Esc。',
    styles: `
      .cm-stage { position: relative; width: min(100%, 22rem); height: 14rem; border-radius: var(--radius-lg); overflow: hidden; background: #27272a; border: 1px solid var(--stage-rule); }
      .cm-bar { display: flex; gap: 10px; padding: 14px; }
      .cm-chip { height: 40px; padding: 0 16px; border-radius: 12px; background: #3f3f46; color: #f4f4f5; border: 0; font-size: .8125rem; }
      .cm-body { padding: 0 14px; display: grid; gap: 8px; }
      .cm-line { height: 10px; border-radius: 5px; background: #3f3f46; }
      .cm-spot { position: absolute; border-radius: 14px; box-shadow: 0 0 0 9999px rgba(9,9,11,.68); pointer-events: none; transition: left 280ms cubic-bezier(.2,0,0,1), top 280ms cubic-bezier(.2,0,0,1), width 280ms cubic-bezier(.2,0,0,1), height 280ms cubic-bezier(.2,0,0,1); z-index: 5; }
      .cm-tip { position: absolute; z-index: 6; width: 13.5rem; padding: 12px; border-radius: 14px; background: #fafaf9; color: #18181b; display: grid; gap: 6px; font-size: .75rem; box-shadow: 0 12px 28px rgba(0,0,0,.4); }
      .cm-tip strong { font-size: .8125rem; }
      .cm-tip-actions { display: flex; gap: 6px; justify-content: flex-end; margin-top: 4px; }
      .cm-tip-actions button { padding: 4px 10px; border-radius: 8px; border: 1px solid #d6d3d1; background: #fff; color: #18181b; font-size: .75rem; }
      .cm-tip-actions .cm-primary { background: #18181b; color: #fafaf9; border-color: #18181b; }
      .cm-stage[data-tour="false"] .cm-spot, .cm-stage[data-tour="false"] .cm-tip { display: none; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'cm-stage');
      stage.dataset.tour = 'false';
      const bar = element('div', 'cm-bar');
      const targets: Record<string, HTMLElement> = {};
      for (const [id, label] of [['a', '搜索'], ['b', '收藏'], ['c', '新建']] as const) {
        const c = element('button', 'cm-chip', label);
        c.type = 'button';
        targets[id] = c;
        bar.append(c);
      }
      const body = element('div', 'cm-body');
      for (let i = 0; i < 4; i++) body.append(element('div', 'cm-line'));
      const spot = element('div', 'cm-spot');
      const tip = element('div', 'cm-tip');
      const tTitle = element('strong');
      const tText = element('span');
      const actions = element('div', 'cm-tip-actions');
      const skip = element('button', '', '跳过'); skip.type = 'button';
      const prev = element('button', '', '上一步'); prev.type = 'button';
      const next = element('button', 'cm-primary', '下一步'); next.type = 'button';
      actions.append(skip, prev, next);
      tip.append(tTitle, tText, actions);
      stage.append(bar, body, spot, tip);
      const start = button('开始引导', 'demo-control demo-control-light', 'play');
      stack.append(stage, start);
      host.append(stack);

      let i = 0;
      function show(n: number): void {
        i = Math.max(0, Math.min(steps.length - 1, n));
        const s = steps[i];
        if (!s) return;
        const t = targets[s.target];
        if (!t) return;
        const sr = stage.getBoundingClientRect();
        const tr = t.getBoundingClientRect();
        const pad = 6;
        spot.style.left = `${tr.left - sr.left - pad}px`;
        spot.style.top = `${tr.top - sr.top - pad}px`;
        spot.style.width = `${tr.width + pad * 2}px`;
        spot.style.height = `${tr.height + pad * 2}px`;
        tTitle.textContent = s.title;
        tText.textContent = s.text;
        tip.style.top = `${tr.bottom - sr.top + pad + 10}px`;
        tip.style.left = `${Math.max(8, Math.min(sr.width - tip.offsetWidth - 8, tr.left - sr.left - 8))}px`;
        prev.disabled = i === 0;
        next.textContent = i === steps.length - 1 ? '完成' : '下一步';
        next.focus();
      }
      function open(): void { stage.dataset.tour = 'true'; bar.inert = true; body.inert = true; show(0); }
      function close(): void { stage.dataset.tour = 'false'; bar.inert = false; body.inert = false; start.focus(); }
      next.addEventListener('click', () => { if (i >= steps.length - 1) close(); else show(i + 1); });
      prev.addEventListener('click', () => show(i - 1));
      skip.addEventListener('click', close);
      start.addEventListener('click', open);
      stage.addEventListener('keydown', (e) => {
        if (stage.dataset.tour !== 'true') return;
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowRight') show(i + 1);
        else if (e.key === 'ArrowLeft') show(i - 1);
      });
      return { replay() { if (stage.dataset.tour === 'true') close(); else open(); } };
    },
  },
} satisfies DemoDefinition;
