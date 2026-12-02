import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { icon } from '../../ui/icons';

export default {
  id: 'vision-ornament',
  categoryId: 'liquid-glass',
  name: 'visionOS 悬浮玻璃挂件',
  nameEn: 'Spatial Floating Glass Ornament',
  order: 16,
  summary: '将工具栏或分段控制器从主窗口内部剥离，作为向前偏置悬浮在主窗口底边或侧边外沿的半跨界玻璃胶囊挂件（Ornament）。',
  explanation: '像空间计算头显里的窗口配件：主画面干干净净展示内容，工具条像一块独立小玻璃片轻轻悬在主窗口下沿偏前一点的位置，既有联系又不挤占主画布。',
  tags: ['visionOS', 'Ornament', '悬浮挂件', '空间玻璃组件', '外挂工具栏', 'Z轴分层', 'Spatial UI'],
  references: {
    web: { keyword: 'position: absolute; bottom: -18px · z-index elevation shadow · perspective parallax' },
    flutter: { keyword: 'Stack(clipBehavior: Clip.none) + Positioned(bottom: -20) + BackdropFilter' },
    swiftui: { keyword: '.ornament(attachmentAnchor: .scene(.bottom), contentAlignment: .center)' },
    compose: { keyword: 'Box / SpatialOrnament (Jetpack XR) · graphicsLayer(shadowElevation, translationY)' },
  },
  prompt: {
    requirements: [
      '主窗口保持圆角（如 18px）与完整内容视口，挂件（Ornament）采用全圆角胶囊（999px）跨骑在主窗口底边或左边外侧（约 50% 重叠主窗底沿、50% 向外探出），并在 Z 轴投下独立柔和阴影表达前景高度差。',
      '挂件内部控件间距紧凑（内边距 5–6px），使用高于主窗口一级的模糊与镜面顶边高光，使两层玻璃界限分明不糊成一团。',
      '指针移动或切换挂件锚点位置（底部外挂 vs 左侧竖向外挂）时平滑过渡；减少透明度时二者均回退为带清晰边框的实色分层卡片。',
    ],
    acceptance: [
      '挂件清晰悬浮于主窗口边缘前方，阴影准确投射在主窗口边缘与外部舞台之上。',
      '支持在「底部水平挂件」与「左侧垂直工具挂件」两种标准空间布局间顺滑切换。',
    ],
  },
  preview: {
    hint: '点击挂件内的工具切换视图，或点击「切换挂件锚点（底边 / 侧边）」体验空间外挂布局。',
    styles: `
      .orn-stage {
        position: relative; display: grid; place-items: center; width: min(100%, 23rem); height: 13.75rem;
        padding: 18px 24px 28px;
      }
      .orn-window {
        position: relative; width: min(100%, 19rem); height: 10.25rem; border-radius: 18px;
        border: 1px solid rgba(255, 255, 255, 0.24); overflow: visible;
        background: rgba(24, 24, 27, 0.62); backdrop-filter: blur(18px);
        box-shadow: 0 18px 36px rgba(0, 0, 0, 0.42);
      }
      .orn-content {
        width: 100%; height: 100%; border-radius: 17px; overflow: hidden; position: relative;
      }
      .orn-content img { width: 100%; height: 100%; object-fit: cover; opacity: 0.85; }
      .orn-caption {
        position: absolute; top: 10px; left: 12px; padding: 3px 9px; border-radius: 999px;
        background: rgba(24, 24, 27, 0.68); color: #f8fafc; font-size: 0.75rem; backdrop-filter: blur(8px);
      }
      .orn-bar {
        position: absolute; left: 50%; bottom: -18px; transform: translateX(-50%);
        display: flex; align-items: center; gap: 4px; padding: 5px; border-radius: 999px;
        background: rgba(39, 39, 42, 0.68); backdrop-filter: blur(22px) saturate(1.3);
        border: 1px solid rgba(255, 255, 255, 0.38);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 12px 26px rgba(0, 0, 0, 0.52);
        transition: all 280ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .orn-window[data-anchor="side"] .orn-bar {
        left: -20px; bottom: auto; top: 50%; transform: translateY(-50%); flex-direction: column;
      }
      .orn-tool {
        display: inline-flex; align-items: center; gap: 5px; min-height: 2rem; padding: 0 10px;
        border: 0; border-radius: 999px; background: transparent; color: #e4e4e7;
        font-size: 0.75rem; font-weight: 600; white-space: nowrap;
      }
      .orn-window[data-anchor="side"] .orn-tool { padding: 0; width: 2.125rem; justify-content: center; }
      .orn-window[data-anchor="side"] .orn-tool span { display: none; }
      .orn-tool[aria-pressed="true"] { background: rgba(255, 255, 255, 0.24); color: #ffffff; }
      @media (prefers-reduced-transparency: reduce) {
        .orn-window, .orn-bar { background: #27272a; backdrop-filter: none; }
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'orn-stage');
      const win = element('div', 'orn-window');
      win.dataset.anchor = 'bottom';

      const content = element('div', 'orn-content');
      const img = element('img');
      img.src = canyon;
      img.alt = '空间主窗口摄影视图';
      const label = element('span', 'orn-caption', '空间相册 · 全景检视');
      content.append(img, label);

      const bar = element('div', 'orn-bar');
      bar.setAttribute('role', 'toolbar');
      bar.setAttribute('aria-label', '窗口悬浮挂件工具栏');
      const tools = [
        { name: '图库', glyph: 'image' as const },
        { name: '图层', glyph: 'layers' as const },
        { name: '收藏', glyph: 'star' as const },
      ];
      let activeTool = 0;
      let sideAnchor = false;

      const toolBtns = tools.map((t, idx) => {
        const b = element('button', 'orn-tool');
        b.type = 'button';
        b.title = t.name;
        b.setAttribute('aria-label', t.name);
        b.append(icon(t.glyph), element('span', '', t.name));
        b.addEventListener('click', () => {
          activeTool = idx;
          sync();
        });
        bar.append(b);
        return b;
      });

      win.append(content, bar);
      stage.append(win);

      const anchorBtn = button('切换锚点：底部悬浮挂件', 'demo-control demo-control-light');
      stack.append(stage, anchorBtn);
      host.append(stack);

      function sync(): void {
        win.dataset.anchor = sideAnchor ? 'side' : 'bottom';
        toolBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === activeTool)));
        label.textContent = `空间窗口 · 当前模块「${tools[activeTool]?.name ?? ''}」`;
        anchorBtn.textContent = sideAnchor ? '切换锚点：左侧竖向挂件' : '切换锚点：底部水平挂件';
      }

      anchorBtn.addEventListener('click', () => {
        sideAnchor = !sideAnchor;
        sync();
      });
      sync();

      return {
        replay() {
          sideAnchor = !sideAnchor;
          sync();
        },
      };
    },
  },
} satisfies DemoDefinition;
