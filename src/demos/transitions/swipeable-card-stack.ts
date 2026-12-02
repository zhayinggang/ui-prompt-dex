import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

const items = ['峡谷日落', '雾中松林', '深海灯塔', '雪山营地', '沙漠星空'] as const;
const tones = ['#44403c', '#3f4a44', '#3b4654', '#4b4b52', '#4a3f3a'] as const;

export default {
  id: 'swipeable-card-stack',
  categoryId: 'transitions',
  name: '卡片堆叠滑选',
  nameEn: 'Swipeable Card Stack',
  order: 75,
  summary: '多张卡片按景深堆叠，拖动顶牌随位移旋转，越过 90px 阈值松手飞出并让下层卡片递补上浮，否则弹回。',
  explanation: '像 Tinder 的选牌：一张张卡片叠在一起，手指把最上面那张往左或往右一甩就走了，下面那张自动顶上来。',
  tags: ['卡片堆叠', 'Swipeable Card Stack', '左右滑选', 'Tinder', '甩牌', '卡片飞出', 'swipe cards'],
  references: {
    web: { keyword: 'Pointer Events drag · transform translate/rotate · WAAPI fly-out' },
    flutter: { keyword: 'Draggable / GestureDetector + Transform.rotate · flutter_card_swiper' },
    swiftui: { keyword: 'DragGesture · .rotationEffect · ZStack offset by index' },
    compose: { keyword: 'Modifier.pointerInput(detectDragGestures) · Animatable<Offset> · graphicsLayer rotationZ' },
  },
  prompt: {
    requirements: [
      '渲染前 3 张卡片：第 i 张 scale(1 - 0.05i)、translateY(10i px)、opacity(1 - 0.18i)。顶牌随指针位移 dx，旋转角 = dx / 12 度（上限 ±18°），并显示「保留 / 跳过」方向提示，透明度随位移线性增强。',
      '松手判定：|dx| > 90px 或速度 > 0.5 px/ms 则沿拖动方向以 260 ms 飞出屏幕（translateX ±360px，旋转 ±24°），其余卡片 200 ms 内上浮递补；否则 220 ms 弹簧回弹至原位。',
      '提供「跳过 / 保留」按钮与键盘 ← → 等效操作，空栈时展示重置入口。',
    ],
    acceptance: [
      '拖动时旋转与位移严格跟手，未过阈值松手必须回弹到中心。',
      '飞出后下一张自动成为顶牌并可继续操作，计数文案同步更新。',
    ],
  },
  preview: {
    hint: '左右拖动顶部卡片，或点击下方「跳过 / 保留」。',
    styles: `
      .sc-area { position: relative; width: 14rem; height: 12.5rem; touch-action: none; }
      .sc-card { position: absolute; inset: 0; border-radius: 18px; display: grid; align-content: end; padding: 14px; color: #fafaf9; font-weight: 700; border: 1px solid rgba(255,255,255,.16); box-shadow: 0 12px 26px rgba(0,0,0,.4); user-select: none; transition: transform 220ms cubic-bezier(.2,.8,.2,1), opacity 220ms ease; will-change: transform; }
      .sc-card[data-drag="true"] { transition: none; cursor: grabbing; }
      .sc-hint { position: absolute; top: 12px; padding: 3px 9px; border-radius: 6px; border: 1.5px solid currentColor; font-size: .75rem; opacity: 0; }
      .sc-keep { left: 12px; color: #bbf7d0; }
      .sc-skip { right: 12px; color: #fecaca; }
      .sc-empty { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; color: #a1a1aa; font-size: .8125rem; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const area = element('div', 'sc-area');
      const actions = element('div', 'demo-actions');
      const skip = button('← 跳过', 'demo-control');
      const keep = button('保留 →', 'demo-control demo-control-light');
      const reset = button('重置', 'demo-control');
      actions.append(skip, keep, reset);
      const status = element('p', 'demo-caption');
      status.setAttribute('aria-live', 'polite');
      stack.append(area, actions, status);
      host.append(stack);

      let index = 0;
      let startX = 0;
      let dx = 0;
      let startT = 0;
      let dragging = false;
      let timer = 0;

      function layout(): void {
        area.replaceChildren();
        const visible = items.slice(index, index + 3);
        if (!visible.length) {
          area.append(element('div', 'sc-empty', '已全部浏览'));
        }
        [...visible.keys()].reverse().forEach((i) => {
          const card = element('div', 'sc-card', items[index + i] ?? '');
          card.style.background = tones[(index + i) % tones.length] ?? '#444';
          card.style.zIndex = String(10 - i);
          card.style.transform = `translateY(${i * 10}px) scale(${1 - i * 0.05})`;
          card.style.opacity = String(1 - i * 0.18);
          if (i === 0) {
            const k = element('span', 'sc-hint sc-keep', '保留');
            const s = element('span', 'sc-hint sc-skip', '跳过');
            card.append(k, s);
            card.addEventListener('pointerdown', (e) => {
              dragging = true; startX = e.clientX; startT = performance.now(); dx = 0;
              card.dataset.drag = 'true';
              card.setPointerCapture(e.pointerId);
            });
            card.addEventListener('pointermove', (e) => {
              if (!dragging) return;
              dx = e.clientX - startX;
              card.style.transform = `translateX(${dx}px) rotate(${Math.max(-18, Math.min(18, dx / 12))}deg)`;
              k.style.opacity = String(Math.max(0, Math.min(1, dx / 90)));
              s.style.opacity = String(Math.max(0, Math.min(1, -dx / 90)));
            });
            const end = () => {
              if (!dragging) return;
              dragging = false;
              delete card.dataset.drag;
              const v = Math.abs(dx) / Math.max(1, performance.now() - startT);
              if (Math.abs(dx) > 90 || v > 0.5) dismiss(dx >= 0 ? 1 : -1);
              else {
                card.style.transform = '';
                card.style.transform = 'translateY(0) scale(1)';
                k.style.opacity = '0'; s.style.opacity = '0';
              }
            };
            card.addEventListener('pointerup', end);
            card.addEventListener('pointercancel', end);
          }
          area.append(card);
        });
        status.textContent = `剩余 ${Math.max(0, items.length - index)} / ${items.length} 张`;
      }
      function dismiss(dir: 1 | -1): void {
        const top = area.querySelector<HTMLElement>('.sc-card[style*="z-index: 10"]');
        if (!top || index >= items.length) return;
        window.clearTimeout(timer);
        top.style.transition = motionEnabled() ? 'transform 260ms ease-in, opacity 260ms ease-in' : 'none';
        top.style.transform = `translateX(${dir * 360}px) rotate(${dir * 24}deg)`;
        top.style.opacity = '0';
        status.textContent = dir > 0 ? `已保留「${items[index] ?? ''}」` : `已跳过「${items[index] ?? ''}」`;
        timer = window.setTimeout(() => { index += 1; layout(); }, motionEnabled() ? 240 : 0);
      }
      skip.addEventListener('click', () => dismiss(-1));
      keep.addEventListener('click', () => dismiss(1));
      reset.addEventListener('click', () => { index = 0; layout(); });
      host.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') dismiss(-1);
        else if (e.key === 'ArrowRight') dismiss(1);
      });
      layout();
      return {
        replay() { if (index >= items.length) { index = 0; layout(); } else dismiss(1); },
        destroy() { window.clearTimeout(timer); },
      };
    },
  },
} satisfies DemoDefinition;
