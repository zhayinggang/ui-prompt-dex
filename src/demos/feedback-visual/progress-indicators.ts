import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'progress-indicators',
  categoryId: 'feedback-visual',
  name: '线性与环形进度条',
  nameEn: 'Linear & Circular Progress (Determinate / Indeterminate)',
  order: 30,
  summary: '已知进度用确定型（填充随百分比增长），未知耗时用不确定型（循环动画）；线性适合页面/列表顶部，环形适合按钮内与卡片内。',
  explanation: '像下载条和转圈圈：知道进度到哪就画一条会变长的线或一个会变满的圆；不知道要多久，就让一小段在轨道上不停地跑。',
  tags: ['进度条', 'Progress Indicator', '确定进度', '不确定进度', 'Linear Progress', 'Circular Progress', 'Loading'],
  references: {
    web: { keyword: '<progress value max> / role="progressbar" aria-valuenow · SVG circle stroke-dasharray · @keyframes indeterminate' },
    flutter: { keyword: 'LinearProgressIndicator(value) · CircularProgressIndicator(value: null 即不确定)' },
    swiftui: { keyword: 'ProgressView(value:total:) · ProgressView() · .progressViewStyle(.linear / .circular)' },
    compose: { keyword: 'LinearProgressIndicator(progress = { }) · CircularProgressIndicator() · animateFloatAsState' },
  },
  prompt: {
    requirements: [
      '确定型：role="progressbar" + aria-valuemin/max/now，填充变化用 200–300 ms linear/standard 过渡（避免回退动画），完成到 100% 后停留 400 ms 再淡出；数值文本使用 tabular-nums。',
      '不确定型：线性使用双条交错（主条 2 s、副条 2 s 延迟 1 s）循环，环形用 1.4 s 旋转 + 弧长伸缩；未知耗时超过 10 s 时追加文案提示，不再无限转圈。',
      '线性高 4px、圆角 2px，环形直径 24–48px、线宽 3–4px；轨道色为前景色 12%–16%；prefers-reduced-motion 下不确定型改为低频脉冲或静态“处理中…”文本。',
    ],
    acceptance: [
      '确定型进度到 100% 触发完成态；不确定型可随时切换为确定型而不跳变。',
      '读屏可读出“n%”，不确定型读出“加载中”。',
    ],
  },
  preview: {
    hint: '点击「开始」模拟下载，切换不确定型，或拖动滑杆手动设置进度。',
    styles: `
      .pg-card { width: min(100%, 22rem); padding: 20px; border-radius: var(--radius-lg); background: #18181b; border: 1px solid var(--stage-rule); color: #f4f4f5; display: grid; gap: 16px; }
      .pg-lin { position: relative; height: 4px; border-radius: 2px; background: rgba(255,255,255,.14); overflow: hidden; }
      .pg-lin-fill { height: 100%; width: 0; background: #e7e5e4; border-radius: 2px; transition: width 220ms linear; }
      .pg-lin[data-indet="true"] .pg-lin-fill { position: absolute; width: 40%; transition: none; animation: pg-slide 1.6s cubic-bezier(.4,0,.2,1) infinite; }
      @keyframes pg-slide { 0% { left: -40%; } 100% { left: 100%; } }
      .pg-row { display: flex; align-items: center; gap: 18px; }
      .pg-ring { position: relative; width: 56px; height: 56px; flex: none; }
      .pg-ring svg { width: 100%; height: 100%; transform: rotate(-90deg); }
      .pg-ring circle { fill: none; stroke-width: 5; }
      .pg-track { stroke: rgba(255,255,255,.14); }
      .pg-arc { stroke: #e7e5e4; stroke-linecap: round; stroke-dasharray: 125.66; stroke-dashoffset: 125.66; transition: stroke-dashoffset 220ms linear; }
      .pg-ring[data-indet="true"] svg { animation: pg-rot 1.4s linear infinite; }
      .pg-ring[data-indet="true"] .pg-arc { stroke-dashoffset: 90; transition: none; }
      @keyframes pg-rot { to { transform: rotate(270deg); } }
      .pg-num { position: absolute; inset: 0; display: grid; place-items: center; font: 700 .6875rem var(--app-mono); font-variant-numeric: tabular-nums; }
      .pg-ctrl { display: flex; gap: 10px; align-items: center; font-size: .75rem; color: #a1a1aa; }
      .pg-ctrl input { flex: 1; accent-color: #f4f4f5; }
      .pg-text { font-size: .8125rem; color: #d4d4d8; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'pg-card');
      const text = element('p', 'pg-text');
      text.setAttribute('aria-live', 'polite');
      const lin = element('div', 'pg-lin');
      lin.setAttribute('role', 'progressbar');
      lin.setAttribute('aria-valuemin', '0');
      lin.setAttribute('aria-valuemax', '100');
      lin.setAttribute('aria-label', '下载进度');
      const fill = element('div', 'pg-lin-fill');
      lin.append(fill);
      const row = element('div', 'pg-row');
      const ring = element('div', 'pg-ring');
      ring.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="pg-track" cx="24" cy="24" r="20"/><circle class="pg-arc" cx="24" cy="24" r="20"/></svg>';
      const arc = ring.querySelector<SVGCircleElement>('.pg-arc');
      const num = element('span', 'pg-num');
      ring.append(num);
      row.append(ring, text);
      const ctrl = element('label', 'pg-ctrl');
      const slider = element('input');
      slider.type = 'range'; slider.min = '0'; slider.max = '100'; slider.value = '0';
      slider.setAttribute('aria-label', '手动设置进度');
      ctrl.append(element('span', '', '手动'), slider);
      const actions = element('div', 'demo-actions');
      const start = button('开始下载', 'demo-control demo-control-light', 'play');
      const indet = button('不确定型：关', 'demo-control');
      actions.append(start, indet);
      card.append(lin, row, ctrl, actions);
      stack.append(card);
      host.append(stack);

      let p = 0;
      let indeterminate = false;
      let timer = 0;
      function render(): void {
        const pct = Math.round(p);
        lin.dataset.indet = String(indeterminate);
        ring.dataset.indet = String(indeterminate);
        if (indeterminate) {
          lin.removeAttribute('aria-valuenow');
          num.textContent = '';
          text.textContent = '处理中，请稍候…';
        } else {
          lin.setAttribute('aria-valuenow', String(pct));
          fill.style.width = `${p}%`;
          arc?.setAttribute('stroke-dashoffset', String(125.66 * (1 - p / 100)));
          num.textContent = `${pct}`;
          text.textContent = pct >= 100 ? '下载完成 ✓' : `已下载 ${pct}%`;
        }
        slider.value = String(pct);
        indet.textContent = `不确定型：${indeterminate ? '开' : '关'}`;
      }
      function run(): void {
        window.clearInterval(timer);
        indeterminate = false;
        p = 0;
        render();
        timer = window.setInterval(() => {
          p = Math.min(100, p + (motionEnabled() ? 4 : 20) + Math.random() * 3);
          render();
          if (p >= 100) window.clearInterval(timer);
        }, 220);
      }
      start.addEventListener('click', run);
      indet.addEventListener('click', () => { window.clearInterval(timer); indeterminate = !indeterminate; render(); });
      slider.addEventListener('input', () => { window.clearInterval(timer); indeterminate = false; p = slider.valueAsNumber; render(); });
      render();
      return { replay: run, destroy() { window.clearInterval(timer); } };
    },
  },
} satisfies DemoDefinition;
