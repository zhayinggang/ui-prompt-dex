import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'inset-pill-reveal',
  categoryId: 'mask-reveal',
  name: '圆角胶囊展开揭示',
  nameEn: 'Inset Pill Clip Reveal',
  order: 60,
  summary: '通过动态插值 `clip-path: inset(... round ...)` 的四向内缩边距与圆角半径，让居中胶囊视窗平滑撑满为全画幅圆角卡片。',
  explanation: '像透过机舱的一扇圆角小舷窗往外看，镜头一推近，小舷窗无缝拉大变成整面观景玻璃墙，里面的风景却完全没有被拉伸变形。',
  tags: ['胶囊揭示', '圆角内缩遮罩', 'Inset Pill Reveal', 'clip-path round', '舷窗展开', 'Apple 发布会转场', '视窗扩张'],
  references: {
    web: { keyword: 'clip-path: inset(28% 24% round 999px) → inset(0% 0% round 16px)' },
    flutter: { keyword: 'ClipRRect + RectTween / BorderRadiusTween' },
    swiftui: { keyword: '.clipShape(RoundedRectangle(cornerRadius:)) + padding/mask interpolation' },
    compose: { keyword: 'Modifier.graphicsLayer { clip = true; shape = RoundedCornerShape(...) }' },
  },
  prompt: {
    requirements: [
      '采用纯 GPU 裁剪属性 clip-path: inset(top right bottom left round radius)，收起态内缩为居中圆角胶囊（如 inset(32% 24% round 999px)），展开态过渡至 inset(0% 0% round 16px)。',
      '容器内的摄影底图保持全尺寸居中（或仅做 1.08 → 1.0 轻微推镜缩放），避免直接改变容器 width/height 触发昂贵的浏览器重排（Reflow）。',
      '过渡时长 520–620 ms，缓动使用 cubic-bezier(0.22, 1, 0.36, 1)；支持键盘或按钮切换，prefers-reduced-motion 下直接切换裁切范围。',
    ],
    acceptance: [
      '胶囊视窗在放大铺满全框的过程中，圆角从半圆弧平滑收敛为卡片标准圆角，无跳变折角。',
      '画幅内部图片与标题排版稳定，不出现挤压换行。',
    ],
  },
  preview: {
    hint: '点击画面或下方按钮，观察居中胶囊舷窗丝滑扩张为完整摄影卡片。',
    styles: `
      .pill-stage {
        position: relative; width: min(100%, 21.5rem); height: 12rem; border-radius: var(--radius-lg);
        overflow: hidden; border: 1px solid var(--stage-rule); background: #18181b; cursor: pointer;
      }
      .pill-backdrop {
        position: absolute; inset: 0; display: grid; place-items: center;
        color: #71717a; font-size: 0.75rem;
      }
      .pill-viewport {
        position: absolute; inset: 0;
        clip-path: inset(30% 22% 30% 22% round 999px);
        transition: clip-path 560ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .pill-stage[data-expanded="true"] .pill-viewport {
        clip-path: inset(0% 0% 0% 0% round 16px);
      }
      .pill-viewport img {
        width: 100%; height: 100%; object-fit: cover; transform: scale(1.08);
        transition: transform 620ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .pill-stage[data-expanded="true"] .pill-viewport img { transform: scale(1); }
      .pill-label {
        position: absolute; inset: auto 12px 10px; display: flex; justify-content: space-between;
        padding: 5px 10px; border-radius: 8px; background: rgba(24, 24, 27, 0.72);
        backdrop-filter: blur(8px); color: #f8fafc; font-size: 0.75rem;
        opacity: 0; transform: translateY(6px);
        transition: opacity 260ms ease 180ms, transform 260ms ease 180ms;
      }
      .pill-stage[data-expanded="true"] .pill-label { opacity: 1; transform: translateY(0); }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'pill-stage');
      stage.dataset.expanded = 'false';
      stage.append(element('div', 'pill-backdrop', '胶囊裁切视窗 · 点击展开全幅'));

      const viewport = element('div', 'pill-viewport');
      const img = element('img');
      img.src = canyon;
      img.alt = '圆角胶囊展开的峡谷全景';
      const label = element('div', 'pill-label');
      label.append(element('strong', '', 'Slot Canyon · 峡谷全景'), element('span', '', 'inset(0 round 16px)'));
      viewport.append(img, label);
      stage.append(viewport);

      const btn = button('展开胶囊视窗', 'demo-control demo-control-light', 'expand');
      stack.append(stage, btn);
      host.append(stack);

      let expanded = false;
      function toggle(): void {
        expanded = !expanded;
        stage.dataset.expanded = String(expanded);
        btn.textContent = expanded ? '收拢为居中胶囊' : '展开胶囊视窗';
      }

      stage.addEventListener('click', toggle);
      btn.addEventListener('click', toggle);

      return { replay: toggle };
    },
  },
} satisfies DemoDefinition;
