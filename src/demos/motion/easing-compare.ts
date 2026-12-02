import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

const curves = [
  ['Linear', 'linear', '匀速，适合循环进度与旋转'],
  ['Standard', 'cubic-bezier(0.2, 0, 0, 1)', '标准：起步稍快、缓缓落定，日常位移'],
  ['Emphasized', 'cubic-bezier(0.05, 0.7, 0.1, 1)', '强调减速：入场与重要元素'],
  ['Decelerated', 'cubic-bezier(0, 0, 0, 1)', '纯减速：元素进入屏幕'],
  ['Accelerated', 'cubic-bezier(0.3, 0, 1, 1)', '加速：元素离开屏幕'],
] as const;

export default {
  id: 'easing-compare',
  categoryId: 'motion',
  name: '缓动曲线同台对比',
  nameEn: 'Easing Curve Comparison',
  order: 5,
  summary: '同一距离、同一时长下并排播放 Linear、Standard、Emphasized、Decelerated、Accelerated 五条曲线，直观比较节奏差异。',
  explanation: '像让五辆车同时出发跑同样的路程：有的匀速、有的起步猛后面慢、有的先慢后冲，一眼就能看出该给哪种场景用哪种节奏。',
  tags: ['缓动曲线', 'Easing', 'cubic-bezier', 'Material Motion', 'Standard', 'Emphasized', '加速减速'],
  references: {
    web: { keyword: 'cubic-bezier() · animation-timing-function · linear() easing function' },
    flutter: { keyword: 'Curves.easeInOutCubicEmphasized · Cubic(a,b,c,d) · CurvedAnimation' },
    swiftui: { keyword: 'Animation.timingCurve(_:_:_:_:duration:) · .easeOut / .easeIn' },
    compose: { keyword: 'CubicBezierEasing(a,b,c,d) · tween(durationMillis, easing)' },
  },
  prompt: {
    requirements: [
      '定义统一动效令牌：standard = cubic-bezier(0.2, 0, 0, 1)、emphasized-decelerate = cubic-bezier(0.05, 0.7, 0.1, 1)、emphasized-accelerate = cubic-bezier(0.3, 0, 0.8, 0.15)、linear 仅用于无限循环。',
      '进入屏幕的元素使用减速曲线、退出屏幕使用加速曲线、屏内位移使用标准曲线；时长按位移距离分级：小元素 100–200 ms，面板 250–350 ms，整页 400–500 ms。',
      '提供时长滑杆（200–1500 ms）与同步重播，所有曲线共用同一时长以便公平对比；prefers-reduced-motion 下缩短为淡入淡出。',
    ],
    acceptance: [
      '点击播放后五条轨道同时起跑，可明显看出 Linear 匀速、Decelerated 起步最快、Accelerated 结尾最快。',
      '调节时长后重播，各曲线相对节奏关系保持不变。',
    ],
  },
  preview: {
    hint: '拖动时长滑杆，点击「同时起跑」比较五条缓动曲线。',
    styles: `
      .ec-card { width: min(100%, 23rem); display: grid; gap: 10px; padding: var(--space-4); border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); color: #f4f4f5; }
      .ec-row { display: grid; gap: 4px; }
      .ec-label { display: flex; justify-content: space-between; font-size: .75rem; color: #d4d4d8; }
      .ec-label code { font-family: var(--app-mono); font-size: .6875rem; color: #a1a1aa; }
      .ec-track { position: relative; height: 1.5rem; border-radius: 999px; background: rgba(255,255,255,.07); }
      .ec-dot { position: absolute; left: 3px; top: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fafaf9; }
      .ec-ctrl { display: flex; align-items: center; gap: 10px; font-size: .75rem; color: #a1a1aa; }
      .ec-ctrl input { flex: 1; accent-color: #f4f4f5; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'ec-card');
      const dots: HTMLElement[] = [];
      const tracks: HTMLElement[] = [];
      for (const [name, curve] of curves) {
        const row = element('div', 'ec-row');
        const label = element('div', 'ec-label');
        label.append(element('strong', '', name), element('code', '', curve === 'linear' ? 'linear' : curve.replace('cubic-bezier', 'bezier')));
        const track = element('div', 'ec-track');
        const dot = element('div', 'ec-dot');
        track.append(dot);
        row.append(label, track);
        card.append(row);
        dots.push(dot);
        tracks.push(track);
      }
      const ctrl = element('label', 'ec-ctrl');
      const readout = element('span', '', '时长 800 ms');
      const slider = element('input');
      slider.type = 'range'; slider.min = '200'; slider.max = '1500'; slider.step = '100'; slider.value = '800';
      slider.setAttribute('aria-label', '动画时长');
      ctrl.append(readout, slider);
      const go = button('同时起跑', 'demo-control demo-control-light', 'play');
      card.append(ctrl);
      stack.append(card, go);
      host.append(stack);

      const anims: Animation[] = [];
      function run(): void {
        anims.splice(0).forEach((a) => a.cancel());
        const dur = motionEnabled() ? slider.valueAsNumber : 1;
        dots.forEach((dot, i) => {
          const track = tracks[i];
          const dist = (track?.clientWidth ?? 300) - 24;
          anims.push(dot.animate(
            [{ transform: 'translateX(0)' }, { transform: `translateX(${dist}px)` }],
            { duration: dur, easing: curves[i]?.[1] ?? 'linear', fill: 'forwards' },
          ));
        });
      }
      slider.addEventListener('input', () => { readout.textContent = `时长 ${slider.value} ms`; });
      go.addEventListener('click', run);
      return {
        replay: run,
        destroy() { anims.splice(0).forEach((a) => a.cancel()); },
      };
    },
  },
} satisfies DemoDefinition;
