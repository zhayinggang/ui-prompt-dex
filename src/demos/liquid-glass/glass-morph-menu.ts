import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { icon } from '../../ui/icons';

export default {
  id: 'glass-morph-menu',
  categoryId: 'liquid-glass',
  name: '玻璃按钮变形弹出面板',
  nameEn: 'Glass Button Morphing Popover',
  order: 52,
  summary: '单颗悬浮液态玻璃圆钮点击后原地连贯生长为多操作玻璃胶囊面板，共享同一模糊采样面而无嵌套重影。',
  explanation: '像一颗安静悬在画面角落的磨砂水滴按钮，一点就原地舒展长成一排快捷菜单面板，选完任意一项又顺滑收拢回单颗小圆钮。',
  tags: ['玻璃变形菜单', '按钮弹出面板', 'Glass Morphing Menu', 'Liquid Glass Popover', 'GlassEffectContainer', '原地展开', '悬浮菜单'],
  references: {
    web: { keyword: 'Single shared backdrop-filter shell morphing max-width/border-radius + inert' },
    flutter: { keyword: 'AnimatedSize + ClipRRect + single BackdropFilter parent' },
    swiftui: { keyword: 'GlassEffectContainer + .glassEffectID() morphing' },
    compose: { keyword: 'AnimatedContent / animateContentSize inside single Haze glass container' },
  },
  prompt: {
    requirements: [
      '用单一外层玻璃容器包裹触发圆钮与展开菜单项（严禁玻璃套玻璃双重采样），点击后在 300–360 ms 内以弹性曲线（cubic-bezier(0.2, 0.85, 0.25, 1.05)）展开容器宽度。',
      '触发加号顺时针旋转 45° 变为关闭叉号，子操作项通过 inert 控制收起态不可被键盘聚焦，展开后按顺序淡入。',
      '采用中性烟熏或暖石半透材质加 1px 顶部微白内高光，支持点击菜单项或按 Escape 键收起并归还焦点。',
    ],
    acceptance: [
      '圆钮展开为胶囊面板与收起过程中，玻璃边框与模糊底色浑然一体无接缝。',
      '收起态下 Tab 键不会落入隐藏菜单项，按 Esc 可直接闭合面板。',
    ],
  },
  preview: {
    hint: '点击圆形玻璃加号按钮，观察它原地平滑融汇展开为三项操作胶囊面板。',
    styles: `
      .gmorph-stage {
        position: relative; display: grid; place-items: center; width: min(100%, 23rem); height: 11.25rem;
        border-radius: var(--radius-lg); border: 1px solid var(--stage-rule);
        background: #18181b; overflow: hidden; isolation: isolate;
      }
      .gmorph-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.75; z-index: -1; }
      .gmorph-shell {
        display: inline-flex; align-items: center; padding: 5px; border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.34);
        background: rgba(24, 24, 27, 0.6); backdrop-filter: blur(20px) saturate(1.2);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.42), 0 14px 30px rgba(0, 0, 0, 0.45);
        transition: gap 300ms cubic-bezier(0.2, 0.85, 0.25, 1.05), padding 300ms ease;
      }
      .gmorph-shell[data-open="true"] { gap: 6px; padding-inline: 6px 10px; }
      .gmorph-fab {
        display: grid; place-items: center; width: 2.625rem; height: 2.625rem; flex: none;
        border-radius: 999px; border: 0; background: rgba(255, 255, 255, 0.18); color: #ffffff;
        transition: transform 280ms cubic-bezier(0.2, 0.85, 0.25, 1.15), background 180ms ease;
      }
      .gmorph-shell[data-open="true"] .gmorph-fab { transform: rotate(45deg); background: rgba(255, 255, 255, 0.28); }
      .gmorph-items {
        display: flex; align-items: center; gap: 4px; overflow: hidden;
        max-width: 0; opacity: 0;
        transition: max-width 340ms cubic-bezier(0.2, 0.85, 0.25, 1.05), opacity 220ms ease;
      }
      .gmorph-shell[data-open="true"] .gmorph-items { max-width: 15rem; opacity: 1; }
      .gmorph-action {
        display: inline-flex; align-items: center; gap: 5px; min-height: 2.25rem;
        padding: 0 11px; border: 0; border-radius: 999px; background: transparent;
        color: #f8fafc; font-size: 0.8125rem; font-weight: 600; white-space: nowrap;
        transition: background 160ms ease;
      }
      .gmorph-action:hover { background: rgba(255, 255, 255, 0.18); }
      @media (prefers-reduced-transparency: reduce) {
        .gmorph-shell { background: #1c1917; backdrop-filter: none; }
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'gmorph-stage');
      const bg = element('img', 'gmorph-bg');
      bg.src = canyon;
      bg.alt = '';

      const shell = element('div', 'gmorph-shell');
      const fab = element('button', 'gmorph-fab');
      fab.type = 'button';
      fab.setAttribute('aria-label', '展开玻璃快捷菜单');
      fab.setAttribute('aria-expanded', 'false');
      fab.append(icon('plus'));

      const itemsWrap = element('div', 'gmorph-items');
      itemsWrap.inert = true;
      const actions = [
        { label: '批注', glyph: 'edit' as const },
        { label: '复制', glyph: 'copy' as const },
        { label: '归档', glyph: 'star' as const },
      ];
      for (const act of actions) {
        const btn = element('button', 'gmorph-action');
        btn.type = 'button';
        btn.append(icon(act.glyph), element('span', '', act.label));
        btn.addEventListener('click', () => {
          status.textContent = `已执行「${act.label}」并平滑收拢回单圆钮`;
          setOpen(false);
          fab.focus();
        });
        itemsWrap.append(btn);
      }

      shell.append(fab, itemsWrap);
      stage.append(bg, shell);
      const status = element('p', 'demo-caption', '点击加号玻璃圆钮展开操作面板');
      status.setAttribute('aria-live', 'polite');
      stack.append(stage, status);
      host.append(stack);

      let open = false;
      function setOpen(next: boolean): void {
        open = next;
        shell.dataset.open = String(open);
        fab.setAttribute('aria-expanded', String(open));
        fab.setAttribute('aria-label', open ? '收起玻璃快捷菜单' : '展开玻璃快捷菜单');
        itemsWrap.inert = !open;
        if (open) status.textContent = '单层玻璃已连贯舒展为胶囊操作面板';
      }

      fab.addEventListener('click', () => setOpen(!open));
      host.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && open) {
          setOpen(false);
          fab.focus();
        }
      });

      return {
        replay() { setOpen(!open); },
      };
    },
  },
} satisfies DemoDefinition;
