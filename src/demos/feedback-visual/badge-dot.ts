import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { icon } from '../../ui/icons';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'badge-dot',
  categoryId: 'feedback-visual',
  name: '角标与红点提醒',
  nameEn: 'Badge & Notification Dot',
  order: 10,
  summary: '图标右上角用小红点（无数字）或数字角标提示未读，超过上限显示 99+，数值变化时角标轻弹，清零后消失。',
  explanation: '像手机 App 图标上的小红圈：只是红点就表示“有新东西”，带数字就告诉你有几条，点进去看过了红点就消失。',
  tags: ['角标', 'Badge', '红点', '未读数', 'Notification Dot', '99+', '消息提醒'],
  references: {
    web: { keyword: 'position: absolute 角标 · aria-label 含未读数 · aria-live="polite"' },
    flutter: { keyword: 'Badge(label: Text, isLabelVisible, child) · Badge.count' },
    swiftui: { keyword: '.badge(count) (TabView / List) · overlay 自绘' },
    compose: { keyword: 'BadgedBox(badge = { Badge { Text(count) } }) · Badge()' },
  },
  prompt: {
    requirements: [
      '小红点（Small Badge）直径 6–8px，用于“有更新但无需计数”；数字角标（Large Badge）高 16px、最小宽 16px、圆角 8px、字号 11px 加粗，数字 > 99 显示 “99+”。角标锚定在图标右上角，向外偏移 4–6px，与背景间留 1.5px 描边保证可辨。',
      '数值变化时角标执行 180 ms 弹跳（scale 1→1.25→1）；归零时 120 ms 缩放淡出并从无障碍树移除；颜色使用暖红（#c4574a）而非高饱和纯红，文字对比度 ≥ 4.5:1。',
      '宿主图标的 aria-label 必须包含未读信息（如“通知，3 条未读”）；不依赖颜色单独表达（数字/形状同时存在）；批量变化合并后再播报。',
    ],
    acceptance: [
      '点击加号到 100 后显示 99+；点击清零后角标消失且 aria-label 更新。',
      '红点与数字两种形态都不遮挡图标主体，在深浅背景下均清晰。',
    ],
  },
  preview: {
    hint: '点击「新消息」增加未读，「全部已读」清零，右侧开关切换红点/数字形态。',
    styles: `
      .bd-card { width: min(100%, 20rem); padding: 22px; border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); display: grid; gap: 18px; justify-items: center; color: #f4f4f5; }
      .bd-row { display: flex; gap: 36px; align-items: center; }
      .bd-host { position: relative; width: 48px; height: 48px; border-radius: 14px; background: #27272a; display: grid; place-items: center; color: #e4e4e7; border: 1px solid rgba(255,255,255,.1); }
      .bd-host .ui-icon { width: 1.375rem; height: 1.375rem; }
      .bd-badge { position: absolute; top: -6px; right: -6px; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px; background: #c4574a; color: #fff; font: 800 .6875rem/18px var(--app-mono); text-align: center; box-shadow: 0 0 0 2px #18181b; }
      .bd-badge[data-dot="true"] { min-width: 10px; width: 10px; height: 10px; padding: 0; top: -3px; right: -3px; font-size: 0; }
      .bd-badge[hidden] { display: none; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'bd-card');
      const row = element('div', 'bd-row');
      const h1 = element('div', 'bd-host');
      h1.append(icon('star'));
      const b1 = element('span', 'bd-badge');
      h1.append(b1);
      const h2 = element('div', 'bd-host');
      h2.append(icon('menu'));
      const b2 = element('span', 'bd-badge');
      b2.dataset.dot = 'true';
      h2.append(b2);
      row.append(h1, h2);
      const actions = element('div', 'demo-actions');
      const addBtn = button('新消息 +1', 'demo-control demo-control-light', 'plus');
      const bulk = button('+25', 'demo-control');
      const clear = button('全部已读', 'demo-control', 'check');
      actions.append(addBtn, bulk, clear);
      const status = element('p', 'demo-caption');
      status.setAttribute('aria-live', 'polite');
      card.append(row, actions, status);
      stack.append(card);
      host.append(stack);

      let n = 3;
      const anims = new Set<Animation>();
      function render(bump: boolean): void {
        b1.hidden = n === 0;
        b2.hidden = n === 0;
        b1.textContent = n > 99 ? '99+' : String(n);
        h1.setAttribute('aria-label', `收藏动态，${n} 条未读`);
        h2.setAttribute('aria-label', n ? '菜单，有新提醒' : '菜单');
        status.textContent = n ? `未读 ${n > 99 ? '99+' : n} 条` : '没有未读消息';
        if (bump && n && motionEnabled()) {
          const a = b1.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 180 });
          anims.add(a); a.onfinish = () => anims.delete(a);
        }
      }
      addBtn.addEventListener('click', () => { n += 1; render(true); });
      bulk.addEventListener('click', () => { n += 25; render(true); });
      clear.addEventListener('click', () => { n = 0; render(false); });
      render(false);
      return {
        replay() { n = n === 0 ? 3 : n >= 99 ? 0 : n + 40; render(true); },
        destroy() { anims.forEach((a) => a.cancel()); anims.clear(); },
      };
    },
  },
} satisfies DemoDefinition;
