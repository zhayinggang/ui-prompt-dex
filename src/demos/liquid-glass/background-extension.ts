import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'background-extension',
  categoryId: 'liquid-glass',
  name: '背景镜像延伸',
  nameEn: 'Background Extension Mirroring',
  order: 24,
  summary: '当侧边栏或顶栏与主视觉图相邻时，将图片交界边缘水平镜像翻转并叠加重度磨砂模糊，消除突兀的纯色硬切分割线。',
  explanation: '像把海报左边边缘的颜色像倒影一样顺着拉进左侧目录栏再磨砂虚化：目录和主画面像长在同一块玻璃上，不会突然断成生硬的一黑一白两半。',
  tags: ['背景镜像延伸', 'Background Extension', 'backgroundExtensionEffect', '侧栏无缝衔接', '边缘倒影模糊', 'iOS 26', 'Split View'],
  references: {
    web: { keyword: 'transform: scaleX(-1) mirrored edge image + filter: blur(26px) + frosted overlay' },
    flutter: { keyword: 'Transform.flip(flipX: true) + ImageFiltered(ImageFilter.blur) under NavigationRail' },
    swiftui: { keyword: '.backgroundExtensionEffect() (iOS 26 / macOS Tahoe)' },
    compose: { keyword: 'Modifier.scale(scaleX = -1f, scaleY = 1f) + Modifier.blur(28.dp)' },
  },
  prompt: {
    requirements: [
      '在分栏导航（Sidebar）或宽屏抽屉底层放置与右侧主内容区同一张主图，在交界线处施加水平镜像翻转（scaleX(-1)）使交界像素色彩 100% 连续衔接而无跳色断层。',
      '对延伸层施加 blur(24px–32px) 与中性半透遮罩（如深色 rgba(24,24,27,0.58) 或浅色 rgba(250,250,249,0.72)），抹平镜像具象轮廓、只保留连续的冷暖色温过渡。',
      '仅保留 1px 极淡内描边区分导航区与内容区；在 prefers-reduced-transparency 下关闭镜像延伸，使用标准中性实底侧栏。',
    ],
    acceptance: [
      '开启背景镜像延伸后，侧边栏与主图交界处的冷暖亮暗自然贯通，无生硬色块割裂。',
      '侧边栏导航文字在重度柔化遮罩保护下清晰可读，不受镜像细节干扰。',
    ],
  },
  preview: {
    hint: '点击切换「镜像延伸开启」与「传统纯色硬切侧栏」，对比左右分栏交界处的融合质感。',
    styles: `
      .bge-frame {
        display: grid; grid-template-columns: 7.25rem minmax(0, 1fr);
        width: min(100%, 23rem); height: 12.25rem; border-radius: var(--radius-lg);
        overflow: hidden; border: 1px solid var(--stage-rule); background: #18181b;
      }
      .bge-sidebar {
        position: relative; display: grid; align-content: start; gap: 6px; padding: 12px 10px;
        overflow: hidden; isolation: isolate; border-right: 1px solid rgba(255, 255, 255, 0.14);
        color: #f4f4f5;
      }
      .bge-mirror {
        position: absolute; inset: -24px; z-index: -2;
        background-size: cover; background-position: left center;
        transform: scaleX(-1); filter: blur(24px) saturate(1.15);
        transition: opacity 280ms ease;
      }
      .bge-tint {
        position: absolute; inset: 0; z-index: -1;
        background: rgba(24, 24, 27, 0.56);
        transition: background-color 280ms ease;
      }
      .bge-frame[data-extended="false"] .bge-mirror { opacity: 0; }
      .bge-frame[data-extended="false"] .bge-tint { background: #18181b; }
      .bge-nav-title { font: 700 0.6875rem/1.2 var(--app-mono); color: rgba(248,250,252,0.62); margin-bottom: 4px; }
      .bge-nav-item {
        padding: 5px 8px; border-radius: 7px; font-size: 0.75rem; font-weight: 600;
        color: rgba(248, 250, 252, 0.85);
      }
      .bge-nav-item[data-active="true"] { background: rgba(255, 255, 255, 0.18); color: #ffffff; }
      .bge-main { position: relative; overflow: hidden; }
      .bge-main img { width: 100%; height: 100%; object-fit: cover; object-position: left center; }
      .bge-main-label {
        position: absolute; left: 12px; bottom: 10px; padding: 4px 10px; border-radius: 8px;
        background: rgba(24, 24, 27, 0.68); backdrop-filter: blur(8px); color: #f8fafc; font-size: 0.75rem;
      }
      @media (prefers-reduced-transparency: reduce) {
        .bge-mirror { display: none; }
        .bge-tint { background: #18181b; }
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const frame = element('div', 'bge-frame');
      frame.dataset.extended = 'true';

      const sidebar = element('aside', 'bge-sidebar');
      const mirror = element('div', 'bge-mirror');
      mirror.style.backgroundImage = `url(${canyon})`;
      sidebar.append(mirror, element('div', 'bge-tint'), element('div', 'bge-nav-title', 'LIBRARY'));
      for (const [idx, label] of ['峡谷特辑', '光影胶片', '地质档案'].entries()) {
        const item = element('div', 'bge-nav-item', label);
        if (idx === 0) item.dataset.active = 'true';
        sidebar.append(item);
      }

      const main = element('div', 'bge-main');
      const img = element('img');
      img.src = canyon;
      img.alt = '主栏风蚀峡谷封面';
      main.append(img, element('span', 'bge-main-label', '主画幅左缘色彩镜像漫入侧栏'));
      frame.append(sidebar, main);

      const toggleBtn = button('当前：背景镜像延伸已开启（点击对比硬切）', 'demo-control demo-control-light');
      stack.append(frame, toggleBtn);
      host.append(stack);

      let extended = true;
      function toggle(): void {
        extended = !extended;
        frame.dataset.extended = String(extended);
        toggleBtn.textContent = extended
          ? '当前：背景镜像延伸已开启（点击对比硬切）'
          : '当前：传统纯黑硬切侧栏（点击开启镜像延伸）';
      }

      toggleBtn.addEventListener('click', toggle);
      return { replay: toggle };
    },
  },
} satisfies DemoDefinition;
