import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'pulse-ripple',
  categoryId: 'expressive-fx',
  name: '呼吸脉冲与雷达波纹',
  nameEn: 'Pulse & Radar Ripple',
  order: 90,
  summary: '在线状态点、实时录制或定位信标向外持续扩散柔和波纹圆环，低干扰传达「正在活跃运行」。',
  explanation: '像水面持续荡开的涟漪或雷达信号波，不需要刺眼的文字闪烁，就能让用户一眼看出服务在线或正在录音。',
  tags: ['脉冲', 'Pulse', '波纹', 'Ripple', '在线状态', 'Live Dot', 'Radar', '呼吸灯'],
  prompt: {
    requirements: [
      '采用「静态实心核心点 + 1–2 个错峰扩散波纹环」结构，仅动画化 transform: scale(1 → 2.6) 与 opacity(0.65 → 0)，周期控制在 1.6–2.2 s 缓出循环。',
      '波纹层标注 aria-hidden="true" 且不影响父容器尺寸；配合清晰可读的状态文字（如「服务在线」「录制中」），确保色弱用户也能准确识别。',
      '支持随时切换在线/离线状态暂停动画；在 prefers-reduced-motion 下停止扩散波纹，保留高对比度静态状态点与外环。',
    ],
    acceptance: [
      '波纹扩散平滑无卡顿，切换离线状态后立即停止扩散并变为中性灰点。',
      '不引发布局尺寸变化，开启减少动态效果后仍能清楚辨别活跃状态。',
    ],
  },
  preview: {
    hint: '切换不同活跃状态，观察核心状态点与同心波纹的呼吸扩散。',
    styles: `
      .pulse-pill {
        display: inline-flex; align-items: center; gap: 0.75rem;
        padding: 0.75rem 1.25rem; border-radius: 999px;
        border: 1px solid var(--stage-rule); background: rgba(15, 23, 42, 0.78);
        color: #ffffff; font-size: 0.875rem; font-weight: 650;
      }
      .pulse-beacon { position: relative; display: grid; place-items: center; width: 0.75rem; height: 0.75rem; }
      .pulse-core { width: 0.625rem; height: 0.625rem; border-radius: 50%; background: var(--beacon, #10b981); position: relative; z-index: 2; }
      .pulse-ring {
        position: absolute; inset: 0; border-radius: 50%; background: var(--beacon, #10b981);
        animation: beacon-ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
      }
      .pulse-ring.delayed { animation-delay: 0.9s; }
      .pulse-pill[data-live="false"] .pulse-ring { animation: none; opacity: 0; }
      @keyframes beacon-ping {
        0% { transform: scale(0.9); opacity: 0.75; }
        100% { transform: scale(2.8); opacity: 0; }
      }
      @media (prefers-reduced-motion: reduce) { .pulse-ring { animation: none; opacity: 0.25; transform: scale(1.6); } }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const pill = element('div', 'pulse-pill');
      const beacon = element('span', 'pulse-beacon');
      beacon.setAttribute('aria-hidden', 'true');
      beacon.append(element('span', 'pulse-ring'), element('span', 'pulse-ring delayed'), element('span', 'pulse-core'));
      const text = element('span', '', '服务实时在线 · 24ms');
      text.setAttribute('aria-live', 'polite');
      pill.append(beacon, text);

      const actions = element('div', 'demo-actions');
      const states = [
        { label: '在线', color: '#10b981', live: true, desc: '服务实时在线 · 24ms' },
        { label: '录制中', color: '#f43f5e', live: true, desc: '正在录制音频信号…' },
        { label: '离线', color: '#64748b', live: false, desc: '节点已暂停连接' },
      ];
      let current = 0;

      function applyState(idx: number): void {
        current = idx;
        const s = states[idx];
        if (!s) return;
        pill.style.setProperty('--beacon', s.color);
        pill.dataset.live = String(s.live);
        text.textContent = s.desc;
        btns.forEach((b, i) => { b.className = i === idx ? 'demo-control demo-control-light' : 'demo-control'; });
      }

      const btns = states.map((s, idx) => {
        const b = button(s.label, 'demo-control');
        b.addEventListener('click', () => applyState(idx));
        actions.append(b);
        return b;
      });

      stack.append(pill, actions);
      host.append(stack);
      applyState(0);

      return { replay() { applyState((current + 1) % states.length); } };
    },
  },
} satisfies DemoDefinition;
