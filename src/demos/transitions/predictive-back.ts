import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'predictive-back',
  categoryId: 'transitions',
  name: '预测性返回手势',
  nameEn: 'Predictive Back Gesture',
  order: 65,
  summary: '从屏幕边缘向内滑动时，当前页随手指缩小并偏移，同时预览下层页面；松手超过阈值提交返回，否则回弹取消。',
  explanation: '像掀开一张纸偷看下面是什么：手指慢慢拖，上层页面缩小让出边缘，下层页面露出来；拖得够远松手就真返回，不够就弹回去。',
  tags: ['预测性返回', 'Predictive Back', '边缘返回手势', '返回预览', 'Android 14', '侧滑返回', 'swipe back'],
  references: {
    web: { keyword: 'Pointer Events edge-swipe · transform scale/translate driven by progress · View Transition (swipe)' },
    flutter: { keyword: 'PredictiveBackPageTransitionsBuilder · PopScope(onPopInvokedWithResult)' },
    swiftui: { keyword: 'NavigationStack interactive pop gesture · DragGesture + progress' },
    compose: { keyword: 'PredictiveBackHandler { progress: Flow<BackEventCompat> } · BackHandler' },
  },
  prompt: {
    requirements: [
      '仅在左/右边缘 24px 热区内识别返回手势；拖动进度 p = clamp(dx / 屏宽, 0, 1) 实时映射：上层页 scale 1→0.9、translateX 0→24px、圆角 0→28px，下层页从 scale 0.94 / 不透明度 0.6 过渡至 1。',
      '松手判定：p > 0.35 或速度 > 0.6 px/ms 视为提交，以 220–280 ms decelerate 曲线完成关闭；否则 200 ms 内弹簧回弹至原状并触发取消回调。',
      '提供无手势入口（返回按钮 / Esc）执行同一提交路径；prefers-reduced-motion 下直接淡切。',
    ],
    acceptance: [
      '拖动过程中上层页面与下层预览严格跟手，松手前不改变导航栈。',
      '取消回弹后页面状态与滚动位置保持不变。',
    ],
  },
  preview: {
    hint: '在画面最左侧边缘按住向右拖动，或点击「模拟返回手势」。',
    styles: `
      .pb-phone { position: relative; width: 15rem; height: 17rem; border-radius: 22px; overflow: hidden; background: #09090b; border: 1px solid var(--stage-rule); touch-action: none; user-select: none; }
      .pb-page { position: absolute; inset: 0; display: grid; place-content: center; gap: 6px; text-align: center; padding: 20px; }
      .pb-under { background: #3f3f46; color: #fafaf9; transform-origin: center; }
      .pb-top { background: #fafaf9; color: #18181b; transform-origin: right center; box-shadow: -8px 0 24px rgba(0,0,0,.35); }
      .pb-page strong { font-size: 1rem; }
      .pb-page span { font-size: .75rem; opacity: .7; }
      .pb-edge { position: absolute; left: 0; top: 0; bottom: 0; width: 24px; z-index: 3; cursor: ew-resize; }
      .pb-edge::after { content: ""; position: absolute; left: 4px; top: 40%; bottom: 40%; width: 3px; border-radius: 3px; background: rgba(24,24,27,.3); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const phone = element('div', 'pb-phone');
      const under = element('div', 'pb-page pb-under');
      under.append(element('strong', '', '首页'), element('span', '', '返回后到达此处'));
      const top = element('div', 'pb-page pb-top');
      top.append(element('strong', '', '详情页'), element('span', '从左边缘向右拖动返回'));
      const edge = element('div', 'pb-edge');
      phone.append(under, top, edge);
      const trigger = button('模拟返回手势', 'demo-control demo-control-light', 'left');
      const status = element('p', 'demo-caption', '当前：详情页');
      status.setAttribute('aria-live', 'polite');
      stack.append(phone, trigger, status);
      host.append(stack);

      let raf = 0;
      let startX = 0;
      let dragging = false;
      let progress = 0;
      let committed = false;

      function apply(p: number): void {
        progress = p;
        top.style.transform = `translateX(${p * 24}px) scale(${1 - p * 0.1})`;
        top.style.borderRadius = `${p * 28}px`;
        under.style.transform = `scale(${0.94 + p * 0.06})`;
        under.style.opacity = String(0.6 + p * 0.4);
      }
      function animateTo(target: number, done?: () => void): void {
        cancelAnimationFrame(raf);
        if (!motionEnabled()) { apply(target); done?.(); return; }
        const from = progress;
        const t0 = performance.now();
        const dur = target === 1 ? 240 : 200;
        const step = (now: number) => {
          const t = Math.min(1, (now - t0) / dur);
          apply(from + (target - from) * (1 - Math.pow(1 - t, 3)));
          if (t < 1) raf = requestAnimationFrame(step);
          else done?.();
        };
        raf = requestAnimationFrame(step);
      }
      function reset(): void {
        committed = false;
        top.style.display = '';
        apply(0);
        status.textContent = '当前：详情页';
      }
      function commit(): void {
        committed = true;
        animateTo(1, () => {
          top.style.display = 'none';
          status.textContent = '已提交返回 → 首页（点击按钮重置）';
        });
      }
      edge.addEventListener('pointerdown', (e) => {
        if (committed) return;
        dragging = true;
        startX = e.clientX;
        edge.setPointerCapture(e.pointerId);
        cancelAnimationFrame(raf);
      });
      edge.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        apply(Math.max(0, Math.min(1, (e.clientX - startX) / (phone.clientWidth * 0.7))));
        status.textContent = progress > 0.35 ? '松手将返回' : '松手将取消';
      });
      const end = () => {
        if (!dragging) return;
        dragging = false;
        if (progress > 0.35) commit();
        else { animateTo(0); status.textContent = '已取消，回到详情页'; }
      };
      edge.addEventListener('pointerup', end);
      edge.addEventListener('pointercancel', end);
      trigger.addEventListener('click', () => { if (committed) reset(); else { apply(0); commit(); } });
      return {
        replay() { if (committed) reset(); else commit(); },
        destroy() { cancelAnimationFrame(raf); },
      };
    },
  },
} satisfies DemoDefinition;
