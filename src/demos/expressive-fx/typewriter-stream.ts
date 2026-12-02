import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';
import { motionEnabled } from '../../ui/preview';

export default {
  id: 'typewriter-stream',
  categoryId: 'expressive-fx',
  name: 'AI 流式打字机动画',
  nameEn: 'AI Streaming Typewriter',
  order: 100,
  summary: '逐字或按语义分片平滑输出回复文本，末尾伴随呼吸闪烁光标，支持随时一键跳过直出全文。',
  explanation: '像对话助手实时边思考边落笔，节奏紧凑自然，同时允许急性子用户点一下直接看完整答案。',
  tags: ['打字机', 'Typewriter', 'AI 流式输出', 'Streaming Text', '光标闪烁', 'Chat UI'],
  prompt: {
    requirements: [
      '以 25–45 ms 的稳定节拍（或跟随真实 SSE Token 流）逐字追加文本内容，末尾紧跟一条 1 s 周期呼吸闪烁的光标；输出完毕后隐藏光标。',
      '提供「跳过 / 全部显示」与「重播」操作；容器预设最小高度防止输出首行时版面剧烈抖动。',
      '避免对每个字符高频触发屏幕阅读器播报（输出完毕后再更新完整摘要或合理节流 aria-live）；prefers-reduced-motion 下直接呈现完整文本。',
    ],
    acceptance: [
      '输出流畅且支持随时中断或重播，组件销毁时正确清理定时器。',
      '跳过后立即展示完整段落并熄灭末尾光标。',
    ],
  },
  preview: {
    hint: '观看流式逐字输出，或点击「立即显示全文」与「重新生成」测试中断控制。',
    styles: `
      .type-card {
        width: min(100%, 22.5rem); min-height: 8.5rem; padding: var(--space-4);
        border-radius: var(--radius-md); border: 1px solid var(--stage-rule);
        background: rgba(15, 23, 42, 0.85); color: #f8fafc;
        font-size: 0.875rem; line-height: 1.7; box-shadow: 0 14px 28px rgba(2, 6, 23, 0.38);
      }
      .type-badge { display: inline-block; margin-bottom: 0.375rem; font-size: 0.75rem; font-weight: 700; color: #a5b4fc; }
      .type-caret {
        display: inline-block; width: 0.45rem; height: 1em; margin-inline-start: 0.15rem;
        vertical-align: -0.14em; border-radius: 2px; background: #818cf8;
        animation: caret-blink 0.9s steps(1) infinite;
      }
      .type-caret[hidden] { display: none; }
      @keyframes caret-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const card = element('div', 'type-card');
      const body = element('p');
      const textNode = element('span');
      const caret = element('span', 'type-caret');
      caret.setAttribute('aria-hidden', 'true');
      body.append(textNode, caret);
      card.append(element('span', 'type-badge', 'AI Assistant · Streaming'), body);

      const actions = element('div', 'demo-actions');
      const replayBtn = button('重新生成', 'demo-control demo-control-light', 'replay');
      const skipBtn = button('立即显示全文', 'demo-control');
      actions.append(replayBtn, skipBtn);
      stack.append(card, actions);
      host.append(stack);

      const fullText = '已为你组装完成：采用共享元素转场衔接列表与详情页，并搭配液态玻璃悬浮导航与 60fps 骨架屏占位。';
      const chars = Array.from(fullText);
      let timer: number | undefined;
      let cursor = 0;

      function finish(): void {
        window.clearInterval(timer);
        cursor = chars.length;
        textNode.textContent = fullText;
        caret.hidden = true;
      }

      function start(): void {
        window.clearInterval(timer);
        if (!motionEnabled()) {
          finish();
          return;
        }
        cursor = 0;
        textNode.textContent = '';
        caret.hidden = false;
        timer = window.setInterval(() => {
          cursor += 1;
          textNode.textContent = chars.slice(0, cursor).join('');
          if (cursor >= chars.length) finish();
        }, 42);
      }

      replayBtn.addEventListener('click', start);
      skipBtn.addEventListener('click', finish);
      start();

      return {
        replay: start,
        destroy() { window.clearInterval(timer); },
      };
    },
  },
} satisfies DemoDefinition;
