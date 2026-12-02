import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled, play } from '../../ui/preview';

const sampleComments = [
  '高音太稳了，开口跪！',
  '这版混响很有现场感',
  '前排点歌《富士山下》',
  '转音丝滑，再来一首',
  '深夜电台氛围拉满',
] as const;

export default {
  id: 'ktv-danmaku-gift',
  categoryId: 'music-ktv',
  name: 'K歌房弹幕与礼物连击飘屏',
  nameEn: 'KTV Danmaku & Gift Combo Banner',
  order: 65,
  summary: '多泳道防追尾碰撞的匀速横向弹幕流，配合侧边滑入的礼物胶囊与 X1→X99 数字弹性放大连击反馈。',
  explanation: '像线上 K 歌房里观众一边刷弹幕喝彩、一边狂点送花：弹幕分三排整齐飘过绝不叠字，左下角礼物条每点一下数字就“砰”地放大 +1。',
  tags: ['弹幕飘屏', '礼物连击', 'K歌房互动', 'Danmaku', 'Gift Combo', '防碰撞泳道', '直播动效'],
  references: {
    web: { keyword: 'Lane collision scheduler · Web Animations translateX · DOM node recycling' },
    flutter: { keyword: 'Stack + SlideTransition · Ticker lane allocator · ScaleTransition' },
    swiftui: { keyword: 'TimelineView · matchedGeometry / keyframe scale combo badge' },
    compose: { keyword: 'BoxWithConstraints · Animatable(offsetX) · AnimatedContent(comboCount)' },
  },
  prompt: {
    requirements: [
      '划分 2–3 条固定高度弹幕泳道（lanes），记录每条泳道末尾弹幕的入场时间戳与宽度，优先投放到最早空闲的泳道以避免文字追尾重叠。',
      '弹幕使用纯 transform: translate3d() 自右向左匀速滑过（4.5–6 s），结束后立即回收或移除节点防止内存堆积。',
      '侧边礼物横幅首次触发以 240 ms 缓出滑入，有效期内重复送礼重置消失倒计时并仅对 `×N` 连击数字做 180 ms 过冲缩放（scale 1.4 → 1.0）。',
    ],
    acceptance: [
      '连续快速点击发弹幕时，多条评论自动分流至不同泳道，不发生同轨文字叠压。',
      '连续点击送礼按钮时横幅保持驻留，连击数字丝滑累加跳动，闲置超时后柔和淡出。',
    ],
  },
  preview: {
    hint: '点击「发送喝彩弹幕」测试三泳道分流，连续点击「送出金麦 ×1」触发连击数字弹跳。',
    styles: `
      .dm-stage {
        position: relative; width: min(100%, 23rem); height: 12rem; overflow: hidden;
        border-radius: var(--radius-lg); border: 1px solid var(--stage-rule);
        background: linear-gradient(180deg, #1c1917, #141417); color: #f8fafc;
      }
      .dm-room-tag {
        position: absolute; top: 10px; left: 12px; padding: 3px 8px; border-radius: 999px;
        background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12);
        font-size: 0.6875rem; color: #d4d4d8;
      }
      .dm-lanes { position: absolute; inset: 36px 0 auto; display: grid; gap: 6px; pointer-events: none; }
      .dm-lane { position: relative; height: 1.625rem; overflow: hidden; }
      .dm-chip {
        position: absolute; left: 100%; top: 0; white-space: nowrap;
        padding: 2px 10px; border-radius: 999px;
        background: rgba(24, 24, 27, 0.72); border: 1px solid rgba(255, 255, 255, 0.16);
        font-size: 0.75rem; color: #f4f4f5;
      }
      .dm-gift {
        position: absolute; left: 12px; bottom: 12px; display: inline-flex; align-items: center; gap: 8px;
        padding: 6px 12px; border-radius: 999px;
        background: rgba(245, 158, 11, 0.16); border: 1px solid rgba(251, 191, 36, 0.45);
        color: #fef3c7; font-size: 0.75rem; font-weight: 650;
        transform: translateX(-120%); opacity: 0;
        transition: transform 240ms cubic-bezier(0.2, 0.85, 0.25, 1), opacity 220ms ease;
      }
      .dm-gift[data-visible="true"] { transform: translateX(0); opacity: 1; }
      .dm-combo { font: 800 1.0625rem/1 var(--app-mono); color: #fbbf24; display: inline-block; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'dm-stage');
      stage.append(element('span', 'dm-room-tag', 'LIVE 歌房 · 麦位演唱中'));

      const lanesWrap = element('div', 'dm-lanes');
      const lanes = [0, 1, 2].map(() => {
        const l = element('div', 'dm-lane');
        lanesWrap.append(l);
        return { el: l, freeAt: 0 };
      });

      const giftBanner = element('div', 'dm-gift');
      giftBanner.setAttribute('aria-live', 'polite');
      const comboNum = element('span', 'dm-combo', '×1');
      giftBanner.append(element('span', '', '听众送出 复古金麦'), comboNum);
      stage.append(lanesWrap, giftBanner);

      const actions = element('div', 'demo-actions');
      const sendDm = button('发送喝彩弹幕', 'demo-control');
      const sendGift = button('送出金麦连击 +1', 'demo-control demo-control-light');
      actions.append(sendDm, sendGift);
      stack.append(stage, actions);
      host.append(stack);

      const activeAnims = new Set<Animation>();
      let seq = 0;
      let combo = 0;
      let hideTimer = 0;
      let comboAnim: Animation | undefined;

      function pushDanmaku(): void {
        const text = sampleComments[seq % sampleComments.length] ?? '好听！';
        seq += 1;
        const now = performance.now();
        let chosen = lanes[0]!;
        for (const lane of lanes) {
          if (lane.freeAt < chosen.freeAt) chosen = lane;
        }
        chosen.freeAt = Math.max(now, chosen.freeAt) + 950;

        const chip = element('span', 'dm-chip', text);
        chosen.el.append(chip);
        if (!motionEnabled()) {
          chip.style.left = '12px';
          window.setTimeout(() => chip.remove(), 1800);
          return;
        }
        const stageW = stage.clientWidth || 340;
        const chipW = chip.offsetWidth || 130;
        const anim = chip.animate(
          [{ transform: 'translateX(0)' }, { transform: `translateX(-${stageW + chipW + 24}px)` }],
          { duration: 4600, easing: 'linear' },
        );
        activeAnims.add(anim);
        anim.onfinish = () => {
          activeAnims.delete(anim);
          chip.remove();
        };
      }

      function triggerGift(): void {
        window.clearTimeout(hideTimer);
        combo += 1;
        comboNum.textContent = `×${combo}`;
        giftBanner.dataset.visible = 'true';
        comboAnim?.cancel();
        comboAnim = play(comboNum, [
          { transform: 'scale(1.45)' },
          { transform: 'scale(1)' },
        ], { duration: 200, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' });
        hideTimer = window.setTimeout(() => {
          giftBanner.dataset.visible = 'false';
          combo = 0;
        }, 2800);
      }

      sendDm.addEventListener('click', pushDanmaku);
      sendGift.addEventListener('click', triggerGift);
      pushDanmaku();
      triggerGift();

      return {
        replay() {
          pushDanmaku();
          triggerGift();
        },
        destroy() {
          window.clearTimeout(hideTimer);
          comboAnim?.cancel();
          for (const a of activeAnims) a.cancel();
          activeAnims.clear();
        },
      };
    },
  },
} satisfies DemoDefinition;
