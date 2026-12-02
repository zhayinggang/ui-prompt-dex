import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

const tabs = ['推荐', '关注', '热门', '收藏'] as const;

export default {
  id: 'elastic-indicator',
  categoryId: 'micro-interactions',
  name: '液态弹性滑动指示条',
  nameEn: 'Elastic Stretch Tab Indicator',
  order: 65,
  summary: '切换标签时指示条先被拉伸到覆盖起点与终点，再收缩落定在目标标签下，前缘快、后缘慢，形成液态拉伸感。',
  explanation: '像一条橡皮筋：往右跳时前端先冲过去，把身体拉长，后端再慢慢跟上，最后缩成目标标签那么宽。',
  tags: ['弹性指示条', 'Elastic Indicator', '液态拉伸', 'Tab Indicator', 'stretch', '标签切换', 'gooey underline'],
  references: {
    web: { keyword: 'WAAPI 三段关键帧：left/width stretch → settle · transform-origin 变化' },
    flutter: { keyword: 'TabBar(indicator: custom Decoration) · AnimationController + Interval 前后缘错相' },
    swiftui: { keyword: 'matchedGeometryEffect + .animation(.spring) 前后缘不同 delay' },
    compose: { keyword: 'Animatable leftEdge / rightEdge 使用不同 spring stiffness' },
  },
  prompt: {
    requirements: [
      '把指示条的左右边缘看作两个独立动画值：移动方向上的前缘使用较高刚度（≈ 400）先到达目标，后缘使用较低刚度（≈ 180）延迟跟随；总时长约 350–420 ms。',
      '用 WAAPI 关键帧实现：起点 (l0, w0) → 中点 (min(l0, l1), |l1 - l0| + max(w0, w1)) → 终点 (l1, w1)，中点占 45% 时间。',
      '保持标签文本不参与动画；提供键盘左右方向键切换；prefers-reduced-motion 下直接定位。',
    ],
    acceptance: [
      '向右与向左切换时均表现为前缘先行、中途最长，到达后宽度等于目标标签。',
      '快速连续点击不会出现指示条漂移，最终停在最后一次选择的标签上。',
    ],
  },
  preview: {
    hint: '点击不同标签（也可用左右方向键）观察指示条先拉伸再收缩。',
    styles: `
      .ei-bar { position: relative; display: flex; gap: 6px; padding: 6px 8px 12px; width: min(100%, 21rem); border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); }
      .ei-tab { position: relative; z-index: 1; padding: 8px 16px; border: 0; background: transparent; color: #a1a1aa; font-size: .875rem; font-weight: 600; border-radius: 10px; }
      .ei-tab[aria-selected="true"] { color: #fafaf9; }
      .ei-ind { position: absolute; bottom: 6px; height: 3px; border-radius: 3px; background: #fafaf9; left: 0; width: 0; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const bar = element('div', 'ei-bar');
      bar.setAttribute('role', 'tablist');
      const ind = element('span', 'ei-ind');
      const btns = tabs.map((t, i) => {
        const b = element('button', 'ei-tab', t);
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.addEventListener('click', () => select(i));
        b.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight') { select((i + 1) % tabs.length); btns[(i + 1) % tabs.length]?.focus(); }
          if (e.key === 'ArrowLeft') { select((i + tabs.length - 1) % tabs.length); btns[(i + tabs.length - 1) % tabs.length]?.focus(); }
        });
        bar.append(b);
        return b;
      });
      bar.append(ind);
      const status = element('p', 'demo-caption');
      status.setAttribute('aria-live', 'polite');
      stack.append(bar, status);
      host.append(stack);

      let current = -1;
      let anim: Animation | undefined;
      function rect(i: number): { l: number; w: number } {
        const b = btns[i];
        return { l: (b?.offsetLeft ?? 0) + 6, w: Math.max(0, (b?.offsetWidth ?? 0) - 12) };
      }
      function select(i: number): void {
        const prev = current;
        current = i;
        btns.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
        status.textContent = `当前标签：${tabs[i] ?? ''}`;
        const to = rect(i);
        anim?.cancel();
        if (prev < 0 || !motionEnabled()) {
          ind.style.left = `${to.l}px`; ind.style.width = `${to.w}px`;
          return;
        }
        const from = { l: ind.offsetLeft, w: ind.offsetWidth };
        const left = Math.min(from.l, to.l);
        const width = Math.max(from.l + from.w, to.l + to.w) - left;
        ind.style.left = `${to.l}px`; ind.style.width = `${to.w}px`;
        anim = ind.animate([
          { left: `${from.l}px`, width: `${from.w}px` },
          { left: `${left}px`, width: `${width}px`, offset: 0.45 },
          { left: `${to.l}px`, width: `${to.w}px` },
        ], { duration: 400, easing: 'cubic-bezier(0.3, 0, 0.1, 1)' });
      }
      requestAnimationFrame(() => select(0));
      return {
        replay() { select((current + 1) % tabs.length); },
        destroy() { anim?.cancel(); },
      };
    },
  },
} satisfies DemoDefinition;
