import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'venetian-blinds',
  categoryId: 'mask-reveal',
  name: '百叶窗分段揭示',
  nameEn: 'Venetian Blinds Slice Reveal',
  order: 30,
  summary: '将画幅切分为多道等宽平行百叶条，按微弱阶梯延迟同步旋转扩宽遮罩缝隙，直至无缝拼合为完整图像。',
  explanation: '像清晨拉动窗边的百叶帘，一排排叶片依次转开透进光线，最后连成一整扇明亮的落地窗画面。',
  tags: ['百叶窗转场', '分段切片揭示', 'Venetian Blinds', 'Slice Wipe', '条纹遮罩', 'repeating-linear-gradient', '错峰切片'],
  references: {
    web: { keyword: 'mask-image: repeating-linear-gradient(...) · staggered slice clip-path' },
    flutter: { keyword: 'CustomClipper multi-rect Path · Interval staggered AnimationController' },
    swiftui: { keyword: 'Canvas / HStack mask strips with staggered animation delay' },
    compose: { keyword: 'drawWithContent + clipPath(multi-slat Path) · Animatable' },
  },
  prompt: {
    requirements: [
      '将揭示容器划分为 7–10 道等分切片（条带），每道条带仅通过自身遮罩宽度（scaleX 0 → 1）展开，内部背景或图片按整体坐标系对齐保证拼接严丝合缝无错位。',
      '相邻切片之间施加 25–35 ms 线性交错延迟，单条展开时长 380–440 ms（cubic-bezier(0.22, 1, 0.36, 1)），呈现轻盈的韵律波浪。',
      '完全闭合或完全展开后合并/稳定渲染层避免亚像素竖缝；prefers-reduced-motion 下停用分段延迟，整体平直切换。',
    ],
    acceptance: [
      '展开过程中各叶片按序顺滑扩张，图像在叶片间连续对齐不重复缩放。',
      '完全展开后画面无残留黑线裂隙，支持随时反向合上百叶。',
    ],
  },
  preview: {
    hint: '点击「开启 / 闭合百叶窗」，观察 8 道等分遮罩条错峰开合拼出完整画幅。',
    styles: `
      .vb-stage {
        position: relative; width: min(100%, 21.5rem); height: 11.75rem; border-radius: var(--radius-lg);
        overflow: hidden; border: 1px solid var(--stage-rule); background: #18181b;
      }
      .vb-back {
        position: absolute; inset: 0; display: grid; place-items: center;
        background: #202024; color: #a1a1aa; font-size: 0.8125rem;
      }
      .vb-slats { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(8, 1fr); }
      .vb-slat {
        position: relative; overflow: hidden; transform-origin: left center;
        transform: scaleX(1.01);
        transition: transform 400ms cubic-bezier(0.22, 1, 0.36, 1);
        transition-delay: calc(var(--i) * 30ms);
      }
      .vb-stage[data-open="false"] .vb-slat { transform: scaleX(0); }
      .vb-slat-img {
        position: absolute; top: 0; height: 100%; max-width: none; object-fit: cover;
        width: calc(100% * 8); left: calc(var(--i) * -100%);
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'vb-stage');
      stage.dataset.open = 'true';
      stage.append(element('div', 'vb-back', '底层画布 · 百叶已闭合'));

      const slats = element('div', 'vb-slats');
      for (let i = 0; i < 8; i++) {
        const slat = element('div', 'vb-slat');
        slat.style.setProperty('--i', String(i));
        const img = element('img', 'vb-slat-img');
        img.src = canyon;
        img.alt = i === 0 ? '百叶窗揭示的峡谷图像' : '';
        slat.append(img);
        slats.append(slat);
      }
      stage.append(slats);

      const toggleBtn = button('闭合百叶窗', 'demo-control demo-control-light', 'replay');
      const status = element('p', 'demo-caption', '8 道百叶遮罩已错峰展开');
      status.setAttribute('aria-live', 'polite');
      stack.append(stage, toggleBtn, status);
      host.append(stack);

      let open = true;
      function toggle(): void {
        open = !open;
        stage.dataset.open = String(open);
        toggleBtn.textContent = open ? '闭合百叶窗' : '开启百叶窗';
        status.textContent = open ? '8 道百叶遮罩已错峰展开' : '百叶叶片已依次合拢';
      }

      toggleBtn.addEventListener('click', toggle);
      return { replay: toggle };
    },
  },
} satisfies DemoDefinition;
