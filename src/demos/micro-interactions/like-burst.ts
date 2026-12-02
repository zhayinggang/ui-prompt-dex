import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'like-burst',
  categoryId: 'micro-interactions',
  name: '点赞爆发与粒子飞溅',
  nameEn: 'Like Burst & Particle Splash',
  order: 75,
  summary: '点击点赞时图标弹性放大并填充，周围放射出一圈扩散环与 8 颗向外飞散渐隐的小粒子。',
  explanation: '像放小烟花：点一下，心先“咚”地鼓起来变实心，周围炸开一圈小火花，然后很快散掉。',
  tags: ['点赞爆发', 'Like Burst', '粒子飞溅', '烟花', '点赞动效', '粒子', 'particle'],
  references: {
    web: { keyword: 'WAAPI 径向 translate + opacity · 动态创建 span 粒子并 onfinish 移除' },
    flutter: { keyword: 'AnimationController + CustomPainter 粒子 · like_button 包' },
    swiftui: { keyword: '.symbolEffect(.bounce) · KeyframeAnimator · Canvas particles' },
    compose: { keyword: 'Animatable(scale) + Canvas drawCircle with progress · Lottie' },
  },
  prompt: {
    requirements: [
      '点赞态切换：图标 scale 1 → 0.8 → 1.25 → 1（共 360 ms，spring 感），填充色由描边灰过渡为暖琥珀/柔和珊瑚（饱和度克制）；取消点赞仅 120 ms 淡回，不触发粒子。',
      '在图标中心生成 8 颗均匀分布（间隔 45° 并加 ±8° 抖动）的粒子，飞行距离 22–34px，时长 420–520 ms，opacity 1→0，scale 1→0.3；同时一圈细环 scale 0.4→1.6、opacity 0.5→0。',
      '粒子数量有上限并在动画结束后立即移除节点；aria-pressed 同步状态；prefers-reduced-motion 下只做颜色切换。',
    ],
    acceptance: [
      '快速连点不会累积残留粒子，最终状态与点击次数奇偶一致。',
      '取消点赞没有爆发效果，计数同步 -1。',
    ],
  },
  preview: {
    hint: '点击心形图标点赞，再次点击取消。',
    styles: `
      .lb-wrap { display: grid; gap: 12px; justify-items: center; }
      .lb-btn { position: relative; display: inline-flex; align-items: center; gap: 10px; padding: 12px 22px; border-radius: 999px; border: 1px solid rgba(255,255,255,.14); background: #27272a; color: #d4d4d8; font-weight: 650; overflow: visible; }
      .lb-heart { position: relative; width: 26px; height: 26px; display: grid; place-items: center; }
      .lb-heart svg { width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 1.8; transition: fill 160ms, stroke 160ms; }
      .lb-btn[aria-pressed="true"] { color: #f0a38a; }
      .lb-btn[aria-pressed="true"] .lb-heart svg { fill: #f0a38a; }
      .lb-dot { position: absolute; left: 50%; top: 50%; width: 6px; height: 6px; margin: -3px; border-radius: 50%; background: #f0a38a; pointer-events: none; }
      .lb-ring { position: absolute; left: 50%; top: 50%; width: 30px; height: 30px; margin: -15px; border-radius: 50%; border: 1.5px solid #f0a38a; pointer-events: none; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const wrap = element('div', 'lb-wrap');
      const btn = element('button', 'lb-btn');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', 'false');
      const heart = element('span', 'lb-heart');
      heart.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.6 3 5.5 6.2 5.5c2 0 3.4 1.1 4.3 2.4L12 10l1.5-2.1c.9-1.3 2.3-2.4 4.3-2.4 3.2 0 5 3.1 3.7 6.3C19.500 16.400 12 21 12 21Z" stroke-linejoin="round"/></svg>';
      const count = element('span', '', '128');
      btn.append(heart, count);
      wrap.append(btn);
      const status = element('p', 'demo-caption', '未点赞');
      status.setAttribute('aria-live', 'polite');
      stack.append(wrap, status);
      host.append(stack);

      let liked = false;
      let n = 128;
      const anims = new Set<Animation>();
      const track = (a: Animation, cleanup: () => void) => { anims.add(a); a.onfinish = () => { anims.delete(a); cleanup(); }; };

      function burst(): void {
        if (!motionEnabled()) return;
        const ring = element('span', 'lb-ring');
        heart.append(ring);
        track(ring.animate([{ transform: 'scale(.4)', opacity: 0.5 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 460, easing: 'ease-out' }), () => ring.remove());
        for (let i = 0; i < 8; i++) {
          const angle = ((i * 45 + (Math.random() * 16 - 8)) * Math.PI) / 180;
          const dist = 22 + Math.random() * 12;
          const dot = element('span', 'lb-dot');
          heart.append(dot);
          track(dot.animate([
            { transform: 'translate(0,0) scale(1)', opacity: 1 },
            { transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px) scale(.3)`, opacity: 0 },
          ], { duration: 420 + Math.random() * 100, easing: 'cubic-bezier(.2,.7,.3,1)' }), () => dot.remove());
        }
        track(heart.animate([{ transform: 'scale(1)' }, { transform: 'scale(.8)', offset: .2 }, { transform: 'scale(1.25)', offset: .6 }, { transform: 'scale(1)' }], { duration: 360 }), () => undefined);
      }
      function toggle(): void {
        liked = !liked;
        n += liked ? 1 : -1;
        btn.setAttribute('aria-pressed', String(liked));
        count.textContent = String(n);
        status.textContent = liked ? '已点赞' : '已取消点赞';
        if (liked) burst();
      }
      btn.addEventListener('click', toggle);
      return {
        replay: toggle,
        destroy() { anims.forEach((a) => a.cancel()); anims.clear(); },
      };
    },
  },
} satisfies DemoDefinition;
