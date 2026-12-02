import type { DemoDefinition } from '../../core/types';
import { element } from '../../ui/dom';
import { icon } from '../../ui/icons';

export default {
  id: 'card-flip-3d',
  categoryId: 'expressive-fx',
  name: '3D 透视翻转卡片',
  nameEn: '3D Perspective Card Flip',
  order: 50,
  summary: '点击或触发卡片时沿 Y 轴在三维透视空间旋转 180°，平滑展现背面的详细信息或核验内容。',
  explanation: '像把一张精致的实体名片或闪卡在指尖翻过背面，正面转过去的同时背面顺势迎上来，正反内容互不干扰。',
  tags: ['3D 翻转', 'Card Flip', 'perspective', 'preserve-3d', '闪卡', 'backface-visibility', '正反面'],
  prompt: {
    requirements: [
      '外层容器设置 perspective: 1000px，内层旋转体启用 transform-style: preserve-3d 并在 520–650 ms 内沿 rotateY(180deg) 翻转（cubic-bezier(0.2, 0.85, 0.25, 1)）。',
      '正反两面绝对定位重叠且均设置 backface-visibility: hidden，背面预先旋转 rotateY(180deg)，避免翻转过半时出现镜像文字或闪烁。',
      '使用原生 button 或交互控件触发翻转并同步 aria-pressed 状态；开启 prefers-reduced-motion 时改为直接交叉淡切正反两面。',
    ],
    acceptance: [
      '正反两面在任意角度均无文字穿透、镜像倒置或边缘锯齿闪烁。',
      '连续点击可平滑往返翻转，键盘回车/空格可独立操作并读出当前面信息。',
    ],
  },
  preview: {
    hint: '点击卡片在三维空间翻转查看背面详情，再次点击翻回正面。',
    styles: `
      .flip-scene { width: min(100%, 19.5rem); height: 12rem; perspective: 1000px; }
      .flip-card {
        position: relative; width: 100%; height: 100%; padding: 0; border: 0; background: transparent;
        transform-style: preserve-3d;
        transition: transform 600ms cubic-bezier(0.2, 0.85, 0.25, 1);
      }
      .flip-card[aria-pressed="true"] { transform: rotateY(180deg); }
      .flip-face {
        position: absolute; inset: 0; display: grid; align-content: space-between;
        padding: var(--space-5); border-radius: var(--radius-lg);
        backface-visibility: hidden; -webkit-backface-visibility: hidden; text-align: start;
        box-shadow: 0 16px 32px rgba(2, 6, 23, 0.42);
      }
      .flip-front {
        border: 1px solid rgba(255, 255, 255, 0.24);
        background: linear-gradient(135deg, #4f46e5, #7c3aed); color: #ffffff;
      }
      .flip-back {
        transform: rotateY(180deg); border: 1px solid var(--rule);
        background: var(--plate); color: var(--ink);
      }
      .flip-top { display: flex; align-items: center; justify-content: space-between; font-size: 0.75rem; font-weight: 650; opacity: 0.85; }
      .flip-title { font-size: 1.2rem; font-weight: 750; letter-spacing: -0.02em; }
      .flip-note { font-size: 0.8125rem; opacity: 0.85; line-height: 1.5; }
      .flip-back .flip-note { color: var(--muted); opacity: 1; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const scene = element('div', 'flip-scene');
      const card = element('button', 'flip-card');
      card.type = 'button';
      card.setAttribute('aria-pressed', 'false');

      const front = element('span', 'flip-face flip-front');
      const fTop = element('span', 'flip-top');
      fTop.append(element('span', '', 'FRONT · 闪卡正面'), icon('orbit'));
      front.append(fTop, element('span', 'flip-title', 'CSS 3D 透视翻转'), element('span', 'flip-note', '点击卡片查看背面实现要点 →'));

      const back = element('span', 'flip-face flip-back');
      const bTop = element('span', 'flip-top');
      bTop.append(element('span', '', 'BACK · 实现要点'), icon('code'));
      back.append(bTop, element('span', 'flip-title', 'preserve-3d + backface'), element('span', 'flip-note', '背面预设 rotateY(180deg) 并隐藏背面渲染，确保翻转无镜像闪烁。'));

      card.append(front, back);
      scene.append(card);
      const status = element('p', 'demo-caption', '当前朝向：正面（点击翻转）');
      status.setAttribute('aria-live', 'polite');
      stack.append(scene, status);
      host.append(stack);

      let flipped = false;
      function toggle(): void {
        flipped = !flipped;
        card.setAttribute('aria-pressed', String(flipped));
        status.textContent = flipped ? '当前朝向：背面详情' : '当前朝向：卡片正面';
      }

      card.addEventListener('click', toggle);
      return { replay: toggle };
    },
  },
} satisfies DemoDefinition;
