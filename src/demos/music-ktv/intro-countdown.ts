import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled, play } from '../../ui/preview';

export default {
  id: 'intro-countdown',
  categoryId: 'music-ktv',
  name: '前奏 3-2-1 开唱倒计时',
  nameEn: 'Intro 3-2-1 Vocal Cue Countdown',
  order: 18,
  summary: '前奏尾声提前四拍浮现圆点引导条并逐颗缩减熄灭，配合 3-2-1 节拍呼吸数字精准提示歌手起唱时机。',
  explanation: '像 KTV 大屏幕上每段间奏快结束时，第一句歌词左上角亮起的四颗小圆点“滴、滴、滴、唱”，防止抢拍或漏唱。',
  tags: ['开唱倒计时', '前奏提示', '321倒数', '进拍圆点', 'KTV倒计时', 'Vocal Cue', '跳过前奏'],
  references: {
    web: { keyword: 'HTMLMediaElement timeupdate / rAF · Web Animations API beat pulse' },
    flutter: { keyword: 'AnimationController · TweenSequence · Row of AnimatedScale dots' },
    swiftui: { keyword: 'TimelineView · KeyframeAnimator · sensoryFeedback(.impact)' },
    compose: { keyword: 'LaunchedEffect(beatIndex) · Animatable · Row dot indicators' },
  },
  prompt: {
    requirements: [
      '在首句歌词入唱前 4 拍（如 T - 3.2s）渐显倒数引导层：并排展示 4 颗节拍圆点与当前拍数（3 → 2 → 1 → 开唱），每过一拍熄灭最右侧或最左侧一颗圆点。',
      '每拍切换时数字执行 220 ms 轻快缩放脉冲（scale 1.28 → 1.0），待唱首句歌词从半透预备态平滑提亮至高对比就绪态。',
      '若前奏剩余时长 > 5s，提供「跳过前奏」快捷胶囊直接定位至倒数第 3 拍；prefers-reduced-motion 下停用缩放弹跳，仅保留圆点递减与数字切换。',
    ],
    acceptance: [
      '四拍圆点缩减节奏均匀准确，倒数归零瞬间首句歌词无缝进入高亮开唱状态。',
      '重复点击重播或中途跳过前奏时不会残留多重定时器导致乱拍。',
    ],
  },
  preview: {
    hint: '点击「重播进拍倒数」观察四颗节拍圆点逐拍熄灭并切入首句开唱。',
    styles: `
      .cue-card {
        display: grid; gap: var(--space-3); width: min(100%, 22.5rem); padding: var(--space-5);
        border-radius: var(--radius-lg); border: 1px solid var(--stage-rule);
        background: #18181b; color: #f8fafc;
      }
      .cue-badge-row { display: flex; align-items: center; justify-content: space-between; min-height: 2.25rem; }
      .cue-dots { display: flex; align-items: center; gap: 7px; }
      .cue-dot {
        width: 10px; height: 10px; border-radius: 50%; background: #f59e0b;
        transition: transform 200ms ease, opacity 200ms ease, background-color 200ms ease;
      }
      .cue-dot[data-lit="false"] { transform: scale(0.55); opacity: 0.22; background: #71717a; }
      .cue-num {
        font: 800 1.25rem/1 var(--app-mono); color: #fde68a; min-width: 4.5rem; text-align: end;
      }
      .cue-first-line {
        font-size: 1.0625rem; font-weight: 700; color: rgba(248, 250, 252, 0.45);
        transition: color 240ms ease, transform 240ms ease; transform-origin: left center;
      }
      .cue-card[data-singing="true"] .cue-first-line { color: #fde68a; transform: scale(1.03); }
      .cue-next-line { font-size: 0.875rem; color: rgba(248, 250, 252, 0.3); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'cue-card');
      const badgeRow = element('div', 'cue-badge-row');
      const dotsWrap = element('div', 'cue-dots');
      const dots = [0, 1, 2, 3].map(() => {
        const d = element('span', 'cue-dot');
        dotsWrap.append(d);
        return d;
      });
      const numEl = element('span', 'cue-num', '前奏中');
      badgeRow.append(dotsWrap, numEl);

      const firstLine = element('p', 'cue-first-line', '海平面升起第一道微光');
      const nextLine = element('p', 'cue-next-line', '像昨夜未写完的那封长信');
      card.append(badgeRow, firstLine, nextLine);

      const actions = element('div', 'demo-actions');
      const startBtn = button('重播进拍倒数', 'demo-control demo-control-light', 'replay');
      const skipBtn = button('跳过长前奏 → 3拍前', 'demo-control');
      actions.append(startBtn, skipBtn);
      const status = element('p', 'demo-caption', '准备进入首句前四拍提示');
      status.setAttribute('aria-live', 'polite');
      stack.append(card, actions, status);
      host.append(stack);

      let timer = 0;
      let anim: Animation | undefined;

      function renderBeat(remaining: number): void {
        card.dataset.singing = String(remaining === 0);
        dots.forEach((dot, idx) => {
          dot.dataset.lit = String(idx < remaining);
        });
        if (remaining > 0) {
          numEl.textContent = remaining === 4 ? '准备 4' : `倒数 ${remaining}`;
          status.textContent = `距离首句起唱还有 ${remaining} 拍`;
          anim?.cancel();
          anim = play(numEl, [{ transform: 'scale(1.26)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'ease-out' });
        } else {
          numEl.textContent = '开唱 ●';
          status.textContent = '已准时切入首句演唱态';
        }
      }

      function startSequence(fromBeat: number): void {
        window.clearInterval(timer);
        let beat = fromBeat;
        renderBeat(beat);
        const stepMs = motionEnabled() ? 650 : 450;
        timer = window.setInterval(() => {
          beat -= 1;
          renderBeat(beat);
          if (beat <= 0) window.clearInterval(timer);
        }, stepMs);
      }

      startBtn.addEventListener('click', () => startSequence(4));
      skipBtn.addEventListener('click', () => startSequence(3));
      startSequence(4);

      return {
        replay() { startSequence(4); },
        destroy() {
          window.clearInterval(timer);
          anim?.cancel();
        },
      };
    },
  },
} satisfies DemoDefinition;
