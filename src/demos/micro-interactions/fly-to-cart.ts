import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { icon } from '../../ui/icons';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'fly-to-cart',
  categoryId: 'micro-interactions',
  name: '抛物线飞入购物车',
  nameEn: 'Fly-to-Cart Parabola',
  order: 55,
  summary: '点击加入购物车时，商品缩略图沿抛物线轨迹飞向购物车图标，到达后角标数字累加并轻弹。',
  explanation: '像把东西“扔”进购物车：小图从商品位置划一道弧线落进右上角的车里，车上的数字跳一下 +1。',
  tags: ['加入购物车', '抛物线', 'Fly to Cart', 'Add to Cart', '飞入动画', '角标累加', '电商动效'],
  references: {
    web: { keyword: 'Two-axis WAAPI: translateX linear + translateY cubic-bezier(.5,-.6,.9,.6) · getBoundingClientRect' },
    flutter: { keyword: 'OverlayEntry + Tween<Offset> with parabola curve · add_to_cart_animation' },
    swiftui: { keyword: 'matchedGeometryEffect + KeyframeAnimator (x linear, y ease) · overlay' },
    compose: { keyword: 'Animatable<Offset> + path interpolation · Popup overlay' },
  },
  prompt: {
    requirements: [
      '通过 getBoundingClientRect 取得商品图与购物车图标的屏幕坐标；飞行元素放在最上层覆盖容器，水平方向 linear 位移，垂直方向使用先上抛后下落的缓动（如 cubic-bezier(0.5, -0.6, 0.9, 0.6)），总时长 550–700 ms，同时缩放到 0.2。',
      '到达后移除飞行节点，购物车角标 +1 并执行 180 ms 弹跳（scale 1→1.35→1）；图标执行轻微晃动一次。',
      '飞行期间不阻塞继续点击（支持多个并发）；prefers-reduced-motion 下跳过飞行，仅更新角标并以文字播报“已加入购物车”。',
    ],
    acceptance: [
      '连点按钮可同时存在多个飞行物，均准确落入购物车且角标数值正确。',
      '窗口尺寸变化后再次点击，起终点依然基于最新坐标。',
    ],
  },
  preview: {
    hint: '点击「加入购物车」，观察缩略图抛物线飞入右上角购物车。',
    styles: `
      .fc-stage { position: relative; width: min(100%, 22rem); height: 13rem; border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); overflow: hidden; }
      .fc-cart { position: absolute; right: 16px; top: 14px; width: 44px; height: 44px; border-radius: 14px; display: grid; place-items: center; background: #27272a; color: #fafaf9; }
      .fc-cart .ui-icon { width: 1.25rem; height: 1.25rem; }
      .fc-badge { position: absolute; right: -6px; top: -6px; min-width: 20px; height: 20px; padding: 0 5px; border-radius: 999px; background: #fafaf9; color: #18181b; font: 700 .6875rem/20px var(--app-mono); text-align: center; }
      .fc-product { position: absolute; left: 16px; bottom: 16px; display: flex; gap: 12px; align-items: center; }
      .fc-thumb { width: 64px; height: 64px; border-radius: 14px; background: linear-gradient(135deg, #a8a29e, #57534e); }
      .fc-info { display: grid; gap: 6px; color: #f4f4f5; font-size: .8125rem; }
      .fc-fly { position: absolute; left: 0; top: 0; width: 64px; height: 64px; pointer-events: none; z-index: 4; }
      .fc-fly > div { width: 100%; height: 100%; border-radius: 14px; background: linear-gradient(135deg, #a8a29e, #57534e); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'fc-stage');
      const cart = element('div', 'fc-cart');
      cart.setAttribute('aria-label', '购物车');
      const badge = element('span', 'fc-badge', '0');
      cart.append(icon('layers'), badge);
      const product = element('div', 'fc-product');
      const thumb = element('div', 'fc-thumb');
      const info = element('div', 'fc-info');
      const add = button('加入购物车', 'demo-control demo-control-light', 'plus');
      info.append(element('strong', '', '砂岩陶瓷杯'), add);
      product.append(thumb, info);
      stage.append(cart, product);
      const status = element('p', 'demo-caption', '购物车：0 件');
      status.setAttribute('aria-live', 'polite');
      stack.append(stage, status);
      host.append(stack);

      let count = 0;
      const anims = new Set<Animation>();
      function land(): void {
        count += 1;
        badge.textContent = String(count);
        status.textContent = `购物车：${count} 件，已加入`;
        if (!motionEnabled()) return;
        const a = badge.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 220 });
        anims.add(a);
        a.onfinish = () => anims.delete(a);
      }
      function fly(): void {
        if (!motionEnabled()) { land(); return; }
        const s = stage.getBoundingClientRect();
        const from = thumb.getBoundingClientRect();
        const to = cart.getBoundingClientRect();
        const dx = to.left + to.width / 2 - (from.left + from.width / 2);
        const dy = to.top + to.height / 2 - (from.top + from.height / 2);
        const wrap = element('div', 'fc-fly');
        wrap.style.left = `${from.left - s.left}px`;
        wrap.style.top = `${from.top - s.top}px`;
        const inner = element('div');
        wrap.append(inner);
        stage.append(wrap);
        const ax = wrap.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${dx}px)` }], { duration: 620, easing: 'linear', fill: 'forwards' });
        const ay = inner.animate(
          [{ transform: 'translateY(0) scale(1)' }, { transform: `translateY(${dy}px) scale(0.2)` }],
          { duration: 620, easing: 'cubic-bezier(0.5, -0.6, 0.9, 0.6)', fill: 'forwards' },
        );
        anims.add(ax); anims.add(ay);
        ax.onfinish = () => { anims.delete(ax); anims.delete(ay); wrap.remove(); land(); };
      }
      add.addEventListener('click', fly);
      return {
        replay: fly,
        destroy() { anims.forEach((a) => a.cancel()); anims.clear(); },
      };
    },
  },
} satisfies DemoDefinition;
