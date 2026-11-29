import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { play } from '../../ui/preview';

export default {
  id: 'stack-push',
  categoryId: 'transitions',
  name: '叠层推入',
  nameEn: 'Stack Push Transition',
  order: 20,
  summary: '把详情页从右侧推入视口，同时让上一层轻微后退缩放并压暗，建立清晰的空间层级。',
  explanation: '像把一张新卡片叠到旧卡片上方，旧卡片往后退一点让出焦点。返回时抽走上层，下面的原页面立刻接上。',
  tags: ['路由', '导航', '层级', '推入', 'iOS Navigation', 'Push', 'Forward and Backward'],
  prompt: {
    requirements: [
      '新页面从右侧（RTL 环境下从左侧）平移进入，同时底层页面向反方向位移 12%–20% 并轻微缩放（约 0.92）叠加微暗遮罩，时长控制在 350–420 ms。',
      '保持底层页面在内存中的滚动位置与表单输入状态，转场完成后将键盘焦点移入新页面标题或返回按钮，并将底层设为 inert。',
      '支持返回按钮或边缘右滑手势触发逆向退场，退场结束后恢复原触发控件的焦点。',
    ],
    acceptance: [
      '连续前进和返回时无空白帧、层级错乱或底层状态丢失。',
      '开启 prefers-reduced-motion 时直接切换视图并保持完整的导航与焦点语义。',
    ],
  },
  preview: {
    hint: '点击「打开行程」观察新页面推入与底层后退缩放的层次感。',
    styles: `
      .push-frame {
        position: relative; width: min(100%, 21rem); height: 14.5rem; overflow: clip;
        border-radius: var(--radius-md); border: 1px solid var(--stage-rule);
        background: var(--stage-deep); box-shadow: 0 16px 32px rgba(2, 6, 23, 0.4);
      }
      .push-layer {
        position: absolute; inset: 0; display: grid; place-content: center; justify-items: start;
        gap: var(--space-3); padding: var(--space-5);
        transition: transform 400ms cubic-bezier(0.2, 0.8, 0.2, 1), filter 400ms ease;
      }
      .push-list { background: var(--plate); color: var(--ink); }
      .push-detail {
        inset-inline-start: 10%; transform: translateX(102%);
        border-inline-start: 1px solid var(--rule);
        background: linear-gradient(135deg, #eef2ff, #ffffff); color: var(--ink);
        box-shadow: -12px 0 28px rgba(15, 23, 42, 0.18);
      }
      .push-frame[data-open="true"] .push-list { transform: translateX(-14%) scale(0.92); filter: brightness(0.86); }
      .push-frame[data-open="true"] .push-detail { transform: translateX(0); }
      .push-title { font-size: 1.25rem; font-weight: 750; letter-spacing: -0.02em; }
      .push-sub { font-size: 0.875rem; color: var(--muted); }
    `,
    mount(host) {
      const frame = element('div', 'push-frame');
      const list = element('div', 'push-layer push-list');
      const detail = element('div', 'push-layer push-detail');
      const open = button('打开行程', 'demo-control', 'right');
      const back = button('返回列表', 'demo-control', 'left');
      list.append(element('p', 'push-title', '周末行程'), element('p', 'push-sub', '峡谷步道 · 08:30 出发'), open);
      detail.append(element('p', 'push-title', '峡谷步道'), element('p', 'push-sub', '在东侧观景入口集合'), back);
      frame.append(list, detail);
      host.append(frame);
      let animation: Animation | undefined;
      detail.inert = true;

      function show(opened: boolean, moveFocus: boolean): void {
        animation?.cancel();
        frame.dataset.open = String(opened);
        const target = opened ? detail : list;
        target.inert = false;
        if (moveFocus) (opened ? back : open).focus();
        (opened ? list : detail).inert = true;
      }

      open.addEventListener('click', () => show(true, true));
      back.addEventListener('click', () => show(false, true));
      return {
        replay() {
          const alreadyOpen = frame.dataset.open === 'true';
          show(true, false);
          if (alreadyOpen) {
            animation = play(detail, [{ transform: 'translateX(102%)' }, { transform: 'none' }],
              { duration: 400, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
          }
        },
        destroy() { animation?.cancel(); },
      };
    },
  },
} satisfies DemoDefinition;
