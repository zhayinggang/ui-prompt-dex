import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

const states = {
  empty: { title: '还没有收藏', text: '浏览内容时点击星标，收藏的内容会出现在这里。', action: '去逛逛' },
  noresult: { title: '没有找到结果', text: '换个关键词试试，或清除筛选条件。', action: '清除筛选' },
  error: { title: '加载失败', text: '网络似乎开小差了，请检查连接后重试。', action: '重新加载' },
} as const;

export default {
  id: 'empty-error-state',
  categoryId: 'feedback-visual',
  name: '空状态与异常重试缺省页',
  nameEn: 'Empty / Error State with Retry',
  order: 20,
  summary: '内容为空、搜索无结果或加载失败时，用插图 + 标题 + 一句原因 + 明确主操作代替空白页，错误态可重试并展示加载过渡。',
  explanation: '像商店里“暂时缺货”的牌子：不是让你对着一片空白发呆，而是告诉你为什么没东西、接下来可以做什么（去逛逛 / 重试）。',
  tags: ['空状态', 'Empty State', '缺省页', '错误重试', 'Error State', '无结果', 'ContentUnavailableView'],
  references: {
    web: { keyword: 'role="status" / role="alert" · 插图 <svg> + <button> · aria-busy 重试加载' },
    flutter: { keyword: 'Center(Column(Icon/Image, Text, FilledButton)) · RefreshIndicator 包裹 · AsyncValue.error' },
    swiftui: { keyword: 'ContentUnavailableView(label:description:actions:) · ContentUnavailableView.search' },
    compose: { keyword: 'Column(Alignment.CenterHorizontally) { Icon; Text; Button } · pullToRefresh' },
  },
  prompt: {
    requirements: [
      '区分三类状态并使用不同文案：首次为空（引导创建/添加）、搜索无结果（建议修改条件，显示当前关键词）、加载失败（说明原因并提供「重试」）；每种仅一个主操作，必要时附一个次要文字链接。',
      '布局：内容在可视区垂直居中偏上（约 40%），插图 96–160px 中性线稿，标题 18–20px、说明 14px 最多两行；说明文字使用次要文本色但对比度 ≥ 4.5:1。',
      '重试：点击后按钮进入 loading（禁用 + 转圈 + aria-busy），1–3 s 内成功则过渡到内容，失败则保持错误态并给出“仍然失败”轻提示；错误态使用 role="alert"，其他使用 role="status"。',
    ],
    acceptance: [
      '三种状态的插图、标题、说明与按钮文案均不同且可一眼区分。',
      '点击「重新加载」出现加载态，随后成功/失败两条路径均有明确反馈。',
    ],
  },
  preview: {
    hint: '切换三种缺省状态；在错误态点击「重新加载」体验重试（第 2 次成功）。',
    styles: `
      .es-card { width: min(100%, 22rem); height: 15rem; border-radius: var(--radius-lg); background: #fafaf9; color: #1c1917; border: 1px solid var(--stage-rule); display: grid; place-content: center; gap: 8px; text-align: center; padding: 20px; justify-items: center; }
      .es-art { width: 76px; height: 76px; border-radius: 50%; background: #e7e5e4; display: grid; place-items: center; font-size: 1.75rem; color: #78716c; }
      .es-card h3 { margin: 0; font-size: 1.0625rem; }
      .es-card p { margin: 0; font-size: .8125rem; color: #57534e; max-width: 17rem; line-height: 1.5; }
      .es-act { margin-top: 6px; padding: 9px 20px; border: 0; border-radius: 999px; background: #18181b; color: #fafaf9; font-weight: 700; font-size: .8125rem; display: inline-flex; gap: 8px; align-items: center; }
      .es-act:disabled { opacity: .65; }
      .es-spin { width: 12px; height: 12px; border-radius: 50%; border: 2px solid rgba(255,255,255,.35); border-top-color: #fff; animation: es-spin 700ms linear infinite; }
      @keyframes es-spin { to { transform: rotate(360deg); } }
      .es-tabs { display: flex; gap: 6px; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'es-card');
      const art = element('div', 'es-art');
      art.setAttribute('aria-hidden', 'true');
      const h = element('h3');
      const p = element('p');
      const act = element('button', 'es-act');
      act.type = 'button';
      card.append(art, h, p, act);
      const tabs = element('div', 'es-tabs');
      const keys = Object.keys(states) as (keyof typeof states)[];
      const btns = (['空状态', '无结果', '加载失败'] as const).map((l, i) => {
        const b = button(l, 'demo-control');
        b.addEventListener('click', () => show(keys[i] ?? 'empty'));
        tabs.append(b);
        return b;
      });
      const status = element('p', 'demo-caption');
      status.setAttribute('aria-live', 'polite');
      stack.append(card, tabs, status);
      host.append(stack);

      let key: keyof typeof states = 'empty';
      let tries = 0;
      let timer = 0;
      function show(k: keyof typeof states): void {
        window.clearTimeout(timer);
        key = k;
        const s = states[k];
        art.textContent = k === 'empty' ? '☆' : k === 'noresult' ? '⌕' : '!';
        h.textContent = s.title;
        p.textContent = s.text;
        act.textContent = s.action;
        act.disabled = false;
        act.removeAttribute('aria-busy');
        card.setAttribute('role', k === 'error' ? 'alert' : 'status');
        btns.forEach((b, i) => b.setAttribute('aria-pressed', String(keys[i] === k)));
        status.textContent = `当前状态：${s.title}`;
      }
      act.addEventListener('click', () => {
        if (key !== 'error') { status.textContent = `已执行：${states[key].action}`; return; }
        tries += 1;
        act.disabled = true;
        act.setAttribute('aria-busy', 'true');
        act.replaceChildren(element('span', 'es-spin'), document.createTextNode('加载中…'));
        timer = window.setTimeout(() => {
          if (tries % 2 === 0) {
            art.textContent = '✓'; h.textContent = '加载成功'; p.textContent = '内容已恢复，正在为你展示。';
            act.textContent = '完成'; act.disabled = false; act.removeAttribute('aria-busy');
            card.setAttribute('role', 'status');
            status.textContent = '重试成功';
          } else {
            show('error');
            status.textContent = '仍然失败，请再试一次';
          }
        }, 1100);
      });
      show('empty');
      return {
        replay() { show(keys[(keys.indexOf(key) + 1) % keys.length] ?? 'empty'); },
        destroy() { window.clearTimeout(timer); },
      };
    },
  },
} satisfies DemoDefinition;
