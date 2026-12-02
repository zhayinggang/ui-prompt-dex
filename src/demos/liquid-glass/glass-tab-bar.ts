import canyon from '../../assets/wind-carved-canyon.webp';
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { icon } from '../../ui/icons';

export default {
  id: 'glass-tab-bar',
  categoryId: 'liquid-glass',
  name: '悬浮液态玻璃导航栏与水滴滑块',
  nameEn: 'Floating Glass Tab Bar & Droplet Pill',
  order: 40,
  summary: '悬浮在内容上方的胶囊玻璃主导航栏，内置平滑滑动的水滴高亮垫片与右侧独立搜索玻璃球，向下滚动时自动收拢让位。',
  explanation: '像一块轻盈浮在页面底部的烟熏水晶托盘：点哪个导航项，里面的透明水滴垫片就滑向哪一项；往下刷内容时整条托盘还会乖巧缩成小胶囊。',
  tags: ['悬浮玻璃导航栏', '水滴滑块', 'Liquid Glass Tab Bar', 'iOS 26 TabBar', '滚动最小化', '独立搜索球', 'Floating Dock'],
  references: {
    web: { keyword: 'Floating capsule nav + sliding droplet indicator + scroll minimize state' },
    flutter: { keyword: 'Stack + Positioned bottom capsule BackdropFilter + AnimatedAlign pill' },
    swiftui: { keyword: 'TabView + .tabBarMinimizeBehavior(.onScrollDown) (iOS 26)' },
    compose: { keyword: 'Floating NavigationBar capsule + animateIntOffsetAsState droplet' },
  },
  prompt: {
    requirements: [
      '采用脱离底边的悬浮胶囊容器（border-radius: 999px）承载等宽主导航项，右侧分离 1 枚独立的圆形搜索玻璃球；二者共享克制中性烟熏玻璃材质与 1px 顶部高光描边。',
      '激活项由独立的水滴玻璃垫片通过 transform: translateX() 弹性滑动承托（280 ms cubic-bezier(0.2, 0.85, 0.25, 1.05)）；向下滚动时折叠非当前项收缩为紧凑单胶囊。',
      '适配 safe-area-inset-bottom，在 prefers-reduced-transparency 下退化为高对比深炭实底悬浮胶囊。',
    ],
    acceptance: [
      '切换标签时内部水滴玻璃滑块连续平移对齐，无跳闪。',
      '触发向下滚动最小化时导航栏顺滑收窄，点击或回到顶部后完整展开。',
    ],
  },
  preview: {
    hint: '点击切换底部标签观察水滴玻璃滑块平移，或点击「模拟向下滚动」体验自动最小化。',
    styles: `
      .gtab-stage {
        position: relative; display: flex; flex-direction: column; justify-content: flex-end;
        width: min(100%, 23rem); height: 13.25rem; padding: var(--space-3); overflow: clip;
        border-radius: var(--radius-lg); border: 1px solid var(--stage-rule);
        background: #18181b; isolation: isolate;
      }
      .gtab-photo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.72; z-index: -2; }
      .gtab-dim { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(24,24,27,0.2), rgba(24,24,27,0.68)); z-index: -1; }
      .gtab-bg-card {
        position: absolute; inset: var(--space-3) var(--space-3) auto; padding: 10px 12px;
        border-radius: 10px; background: rgba(24, 24, 27, 0.58); backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.16); color: #f4f4f5;
        font-size: 0.75rem; transition: transform 320ms cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .gtab-stage[data-minimized="true"] .gtab-bg-card { transform: translateY(-4px); }
      .gtab-row { position: relative; z-index: 2; display: flex; align-items: center; justify-content: center; gap: 8px; }
      .gtab-pill {
        --tab-idx: 0;
        position: relative; display: grid; grid-template-columns: repeat(3, 4.75rem);
        align-items: center; padding: 4px; border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.3);
        background: rgba(24, 24, 27, 0.62); backdrop-filter: blur(20px) saturate(1.2);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.38), 0 10px 24px rgba(0, 0, 0, 0.45);
        isolation: isolate;
      }
      .gtab-droplet {
        position: absolute; top: 4px; bottom: 4px; left: 4px; width: 4.75rem; z-index: -1;
        border-radius: 999px; background: rgba(255, 255, 255, 0.2);
        border: 1px solid rgba(255, 255, 255, 0.42);
        box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.55);
        transform: translateX(calc(var(--tab-idx) * 100%));
        transition: transform 290ms cubic-bezier(0.2, 0.88, 0.25, 1.06);
      }
      .gtab-stage[data-minimized="true"] .gtab-pill { grid-template-columns: auto; }
      .gtab-stage[data-minimized="true"] .gtab-droplet { display: none; }
      .gtab-item {
        display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-height: 2.25rem;
        padding: 0 8px; border: 0; border-radius: 999px; background: transparent;
        color: rgba(244, 244, 245, 0.78); font-size: 0.75rem; font-weight: 600; white-space: nowrap;
      }
      .gtab-item[aria-selected="true"] { color: #ffffff; font-weight: 700; }
      .gtab-stage[data-minimized="true"] .gtab-item[aria-selected="false"] { display: none; }
      .gtab-stage[data-minimized="true"] .gtab-item[aria-selected="true"] { padding: 0 14px; background: rgba(255,255,255,0.18); }
      .gtab-search {
        display: grid; place-items: center; width: 2.75rem; height: 2.75rem; flex: none;
        border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.3);
        background: rgba(24, 24, 27, 0.62); backdrop-filter: blur(20px);
        color: #ffffff; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.38), 0 10px 24px rgba(0, 0, 0, 0.45);
      }
      @media (prefers-reduced-transparency: reduce) {
        .gtab-pill, .gtab-search { background: #18181b; backdrop-filter: none; }
      }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const stage = element('div', 'gtab-stage');
      const photo = element('img', 'gtab-photo');
      photo.src = canyon;
      photo.alt = '';

      const bgCard = element('div', 'gtab-bg-card');
      const row = element('div', 'gtab-row');
      const pill = element('div', 'gtab-pill');
      pill.setAttribute('role', 'tablist');
      pill.setAttribute('aria-label', '主导航');
      const droplet = element('span', 'gtab-droplet');
      droplet.setAttribute('aria-hidden', 'true');
      pill.append(droplet);

      const tabs = [
        { label: '浏览', glyph: 'grid' as const },
        { label: '电台', glyph: 'orbit' as const },
        { label: '书签', glyph: 'star' as const },
      ];
      let active = 0;
      let minimized = false;

      const tabButtons = tabs.map((tab, idx) => {
        const btn = element('button', 'gtab-item');
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.append(icon(tab.glyph), element('span', '', tab.label));
        btn.addEventListener('click', () => {
          active = idx;
          minimized = false;
          sync();
        });
        pill.append(btn);
        return btn;
      });

      const searchBtn = button('搜索', 'gtab-search', 'search', true);
      searchBtn.addEventListener('click', () => {
        minimized = false;
        sync();
        status.textContent = '已触发右侧独立搜索玻璃球';
      });

      row.append(pill, searchBtn);
      stage.append(photo, element('div', 'gtab-dim'), bgCard, row);

      const toggleScroll = button('模拟向下滚动（最小化）', 'demo-control demo-control-light');
      const status = element('p', 'demo-caption');
      status.setAttribute('aria-live', 'polite');
      stack.append(stage, toggleScroll, status);
      host.append(stack);

      function sync(): void {
        stage.dataset.minimized = String(minimized);
        pill.style.setProperty('--tab-idx', String(active));
        tabButtons.forEach((btn, idx) => btn.setAttribute('aria-selected', String(idx === active)));
        bgCard.textContent = `当前视图：${tabs[active]?.label ?? ''} · ${minimized ? '沉浸阅读收拢态' : '悬浮玻璃导航展开态'}`;
        toggleScroll.textContent = minimized ? '模拟回到顶部（展开导航）' : '模拟向下滚动（最小化）';
        status.textContent = minimized ? '标签栏已折叠非当前项让出视野' : `水滴滑块停靠在「${tabs[active]?.label ?? ''}」`;
      }

      toggleScroll.addEventListener('click', () => {
        minimized = !minimized;
        sync();
      });
      sync();

      return {
        replay() {
          if (minimized) minimized = false;
          else active = (active + 1) % tabs.length;
          sync();
        },
      };
    },
  },
} satisfies DemoDefinition;
