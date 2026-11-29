import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const input = args[0];
const demoPath = /^[a-z0-9]+(?:-[a-z0-9]+)*\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

if (args.length !== 1 || !input || !demoPath.test(input)) {
  console.error('用法：npm run new:demo -- <category>/<id>');
  console.error('示例：npm run new:demo -- transitions/card-expand');
  process.exit(1);
}

const [category = '', id = ''] = input.split('/');
const directory = new URL(`../src/demos/${category}/`, import.meta.url);
const destination = new URL(`${id}.ts`, directory);
const nameEn = id.split('-').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');

const template = `import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

export default {
  id: '${id}',
  categoryId: '${category}',
  name: '${nameEn}',
  nameEn: '${nameEn}',
  order: 100,
  summary: '简要描述用户能看到或触发的效果。',
  explanation: '用一个日常类比解释交互。',
  tags: ['${id}'],
  prompt: {
    requirements: [
      '定义触发条件、初始状态、结束状态与取消行为。',
      '提供键盘入口与减少动态效果时的替代反馈。',
    ],
    acceptance: ['重复触发后，界面与语义状态保持一致。'],
  },
  preview: {
    hint: '点击按钮切换示例状态。',
    mount(host) {
      const stack = element('div', 'demo-stack');
      const control = button('切换状态', 'demo-control demo-control-light');
      const status = element('p', 'demo-caption', '初始状态');
      status.setAttribute('aria-live', 'polite');
      stack.append(control, status);
      host.append(stack);
      let active = false;

      function replay(): void {
        active = !active;
        status.textContent = active ? '切换后状态' : '初始状态';
      }
      control.addEventListener('click', replay);
      return { replay };
    },
  },
} satisfies DemoDefinition;
`;

try {
  await mkdir(directory, { recursive: true });
  await writeFile(destination, template, { encoding: 'utf-8', flag: 'wx' });
  console.log(`已生成 ${fileURLToPath(destination)}`);
  console.log('如果使用了新分类，请先在 src/core/categories.ts 登记其元数据。');
} catch (error) {
  if (error instanceof Error && 'code' in error && error.code === 'EEXIST') {
    console.error(`词条已存在：${fileURLToPath(destination)}`);
  } else {
    console.error(error);
  }
  process.exitCode = 1;
}
