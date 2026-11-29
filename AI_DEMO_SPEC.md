# 新增 UI 词条规范

请为请求中的交互效果生成一个 TypeScript 词条，保存为 `src/demos/<category>/<id>.ts`。已有分类见 `src/core/categories.ts`。文件名、`id` 和分类目录使用小写 kebab-case。默认导出对象，并用 `satisfies DemoDefinition` 校验。注册器会自动读取该文件。

## 内容

| 字段 | 填写方式 |
| --- | --- |
| `id` / `categoryId` | 分别与文件名和目录一致。组合后用作收藏、链接与拼装的稳定标识。 |
| `name` / `nameEn` | 中文名称和英文名称，优先使用常见术语。 |
| `order` | 分类内排序权重，数值越小越靠前。 |
| `summary` | 一句话描述触发和可见效果。 |
| `explanation` | 用日常类比解释效果及其与原状态的关系。 |
| `tags` | 可用于搜索的同义词、常见写法和场景。 |
| `prompt.requirements` | 分项描述触发条件、状态变化、时序、返回、可访问性和边界。 |
| `prompt.acceptance` | 列出可以观察或实际操作验证的条件。 |
| `preview.hint` | 一句话告诉用户怎样操作预览。 |
| `preview.mount(host)` | 在传入容器中创建预览，返回拥有 `replay()` 的控制器。 |
| `preview.styles` | 可选。只在当前词条的 Shadow DOM 中生效。 |
| `coverImage` | 可选。通过 Vite 导入本地图片，在速查网格显示。 |

## 预览约定

- 把演示 DOM、样式和逻辑放在词条文件中。使用 `src/ui/dom.ts` 的辅助函数，动态文字通过 `textContent` 写入。
- 预览运行在 Shadow DOM 内，可以使用 `.demo-stack`、`.demo-control`、`.demo-control-light` 和根样式中的 CSS 变量。词条样式可写在 `preview.styles`。
- 一项词条需要一个明确的操作入口，并让 `replay()` 能反复触发核心效果。使用原生控件管理键盘操作、焦点与可访问名称。
- CSS 动效遵循预览的减少动态效果样式。使用 Web Animations 时可调用 `src/ui/preview.ts` 的 `play()`。自行创建的计时器、动画帧、动画和全局监听器在 `destroy()` 中清理。
- 词条通过本地资源运行。将图片等资源放到 `src/assets/`，从 TypeScript 导入以兼容静态构建和单文件打包。
- Prompt 描述交互目标和验收规则。目标框架的实现约束由 `src/core/platforms.ts` 合成。

## 模板

```ts
import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: 'state-feedback',
  categoryId: 'micro-interactions',
  name: '按钮状态反馈',
  nameEn: 'Button State Feedback',
  order: 100,
  summary: '点击后用文字和语义状态显示选择结果。',
  explanation: '像按下按钮后留下的标记，看一眼就知道当前是哪一档。',
  tags: ['按钮', '状态', '反馈'],
  prompt: {
    requirements: ['点击或按空格切换状态，同时更新文字和可访问状态。'],
    acceptance: ['连续操作后，可见文字和可访问状态一致。'],
  },
  preview: {
    hint: '点击按钮切换状态。',
    styles: `.state-button[aria-pressed="true"] { background: var(--sand); }`,
    mount(host) {
      const control = button('选择此项', 'demo-control demo-control-light state-button');
      const status = element('p', 'demo-caption', '尚未选择');
      status.setAttribute('aria-live', 'polite');
      control.setAttribute('aria-pressed', 'false');
      const stack = element('div', 'demo-stack');
      stack.append(control, status);
      host.append(stack);

      function replay(): void {
        const active = control.getAttribute('aria-pressed') !== 'true';
        control.setAttribute('aria-pressed', String(active));
        status.textContent = active ? '已选择' : '尚未选择';
      }
      control.addEventListener('click', replay);
      return { replay };
    },
  },
} satisfies DemoDefinition;
```

交付前运行 `npx tsc --noEmit`、`npm run build` 和 `npm run build:single`，并在工作台验证一次操作和重播。
