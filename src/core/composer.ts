import { getPlatformReference } from './platforms';
import type { DemoContent, PlatformDefinition } from './types';

export interface ComposeOptions {
  readonly demos: readonly DemoContent[];
  readonly platform: PlatformDefinition;
  readonly scenario?: string;
}

export function composePrompt({ demos, platform, scenario }: ComposeOptions): string {
  if (!demos.length) return '';

  const lines = [`# UI 实现任务（${platform.name}）`];
  const context = scenario?.trim();
  if (context) lines.push('', '## 业务场景', context);
  lines.push('', '## 效果与验收');

  for (const demo of demos) {
    const title = demo.nameEn ? `${demo.name}（${demo.nameEn}）` : demo.name;
    lines.push('', `### ${title}`, demo.summary);
    const reference = getPlatformReference(demo, platform);
    if (reference) lines.push(`实现参考：${reference.keyword}`);
    lines.push(
      '',
      '实现要求',
      ...demo.prompt.requirements.map((requirement) => `- ${requirement}`),
      '',
      '验收标准',
      ...demo.prompt.acceptance.map((check) => `- [ ] ${check}`),
    );
  }

  lines.push(
    '',
    '## 目标技术栈',
    platform.name,
    ...platform.instructions.map((instruction) => `- ${instruction}`),
  );

  if (demos.length > 1) {
    lines.push(
      '',
      '## 组合规则',
      '- 以业务操作顺序组织触发点，明确各效果的起止状态、衔接和可取消行为。',
      '- 共用设计变量与交互状态。在多个效果同时发生时，优先保证反馈及时且焦点稳定。',
    );
  }

  lines.push(
    '',
    '## 交付',
    '- 提供可运行的实现并说明接入位置。',
    '- 覆盖正向、返回和快速重复触发，并验证键盘操作与减少动态效果时的体验。',
  );
  return lines.join('\n');
}
