import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

const kinds = {
  info: { text: '新版本已发布，包含性能优化与问题修复。', action: '查看更新', bg: '#3f3f46' },
  warn: { text: '你的订阅将在 3 天后到期，续订以保留全部功能。', action: '立即续订', bg: '#6b5a2e' },
  error: { text: '网络连接已断开，更改将在恢复后自动同步。', action: '重试', bg: '#7a3b34' },
} as const;

export default {
  id: 'banner-persistent',
  categoryId: 'overlays',
  name: '顶部常驻提示横幅',
  nameEn: 'Persistent Top Banner',
  order: 45,
  summary: '内容区顶部的横向通知条，持续显示直至用户处理或关闭，通过语义色区分信息 / 警告 / 错误，并将下方内容推开而非遮挡。',
  explanation: '像网页顶部那条“你的网络断了”的黄条：不会自己消失，会把下面的内容往下顶一点，直到你处理或点掉它。',
  tags: ['Banner', '横幅提示', '常驻通知', '顶部通知条', 'Alert Banner', '系统提示', 'inline alert'],
  references: {
    web: { keyword: 'role="status" | role="alert" · grid-template-rows: 0fr → 1fr 展开 · position: sticky' },
    flutter: { keyword: 'MaterialBanner via ScaffoldMessenger.showMaterialBanner' },
    swiftui: { keyword: '自定义 VStack 顶部 Banner + .transition(.move(edge: .top)) · 无系统组件' },
    compose: { keyword: 'AnimatedVisibility(expandVertically) + Surface Banner Row' },
  },
  prompt: {
    requirements: [
      '横幅占据文档流并将内容下推（高度从 0 → auto，使用 grid-template-rows 0fr→1fr 过渡 240 ms），而非覆盖；包含状态图标、最多两行文案、最多 2 个操作（主 + 关闭）。',
      '语义色区分严重度：信息（中性）、警告（暖琥珀）、错误（暖红）；文字对比度 ≥ 4.5:1。错误用 role="alert" 立即播报，其余 role="status"。',
      '同一时间只展示最高优先级的一条；用户关闭后记录状态，条件复现前不再出现；操作成功后自动收起并给出轻提示。',
    ],
    acceptance: [
      '横幅出现/消失时下方内容平滑上下移动，无跳变。',
      '切换严重度后文案、颜色与按钮同步更新，关闭后焦点落回内容区。',
    ],
  },
  preview: {
    hint: '点击按钮切换三种严重度的横幅，使用「关闭」或操作按钮收起。',
    styles: `
      .bp-phone { width: min(100%, 22rem); height: 14rem; border-radius: var(--radius-lg); overflow: hidden; background: #fafaf9; color: #1c1917; border: 1px solid var(--stage-rule); display: flex; flex-direction: column; }
      .bp-wrap { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 240ms cubic-bezier(.2,0,0,1); }
      .bp-wrap[data-open="true"] { grid-template-rows: 1fr; }
      .bp-inner { overflow: hidden; }
      .bp-banner { display: flex; align-items: center; gap: 10px; padding: 12px 14px; color: #fafaf9; font-size: .75rem; line-height: 1.45; }
      .bp-text { flex: 1; }
      .bp-act { border: 1px solid rgba(255,255,255,.4); background: transparent; color: inherit; padding: 5px 10px; border-radius: 8px; font-weight: 700; font-size: .75rem; }
      .bp-x { border: 0; background: transparent; color: inherit; width: 28px; height: 28px; border-radius: 50%; font-size: 1rem; }
      .bp-content { flex: 1; padding: 14px; display: grid; gap: 8px; align-content: start; }
      .bp-line { height: 12px; border-radius: 6px; background: #e7e5e4; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const phone = element('div', 'bp-phone');
      const wrap = element('div', 'bp-wrap');
      const inner = element('div', 'bp-inner');
      const banner = element('div', 'bp-banner');
      const text = element('span', 'bp-text');
      const act = element('button', 'bp-act'); act.type = 'button';
      const x = element('button', 'bp-x', '×'); x.type = 'button'; x.setAttribute('aria-label', '关闭横幅');
      banner.append(text, act, x);
      inner.append(banner);
      wrap.append(inner);
      const content = element('div', 'bp-content');
      for (const w of ['70%', '92%', '55%', '84%']) { const l = element('div', 'bp-line'); l.style.width = w; content.append(l); }
      phone.append(wrap, content);
      const actions = element('div', 'demo-actions');
      const keys = Object.keys(kinds) as (keyof typeof kinds)[];
      const btns = keys.map((k) => {
        const b = button({ info: '信息', warn: '警告', error: '错误' }[k], 'demo-control');
        b.addEventListener('click', () => show(k));
        actions.append(b);
        return b;
      });
      stack.append(phone, actions);
      host.append(stack);

      let idx = 0;
      let timer = 0;
      function show(k: keyof typeof kinds): void {
        const v = kinds[k];
        idx = keys.indexOf(k);
        banner.style.background = v.bg;
        text.textContent = v.text;
        act.textContent = v.action;
        banner.setAttribute('role', k === 'error' ? 'alert' : 'status');
        wrap.dataset.open = 'true';
        inner.inert = false;
        btns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === idx)));
      }
      function hide(): void {
        wrap.dataset.open = 'false';
        inner.inert = true;
        btns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      }
      x.addEventListener('click', hide);
      act.addEventListener('click', () => {
        window.clearTimeout(timer);
        text.textContent = '已处理 ✓';
        timer = window.setTimeout(hide, motionEnabled() ? 700 : 0);
      });
      show('warn');
      return {
        replay() { if (wrap.dataset.open === 'true') hide(); else show(keys[(idx + 1) % keys.length] ?? 'info'); },
        destroy() { window.clearTimeout(timer); },
      };
    },
  },
} satisfies DemoDefinition;
