import type { PlatformDefinition } from './types';

export const defaultPlatform: PlatformDefinition = {
  id: 'generic',
  name: '通用 UI',
  instructions: [
    '遵循项目已有的组件、设计变量和交互约定。根据项目环境选择实现机制。',
  ],
};

export const platforms: readonly PlatformDefinition[] = [
  defaultPlatform,
  {
    id: 'web',
    name: 'Web',
    instructions: [
      '沿用项目的 Web 框架和样式体系。使用语义化控件，并为键盘操作提供等效入口。',
      '优先用 transform 和 opacity 表现位移或淡入淡出。响应 prefers-reduced-motion。',
    ],
  },
  {
    id: 'flutter',
    name: 'Flutter',
    instructions: [
      '用 Dart 和 Flutter 实现，复用项目现有的主题、路由和组件。',
      '根据交互选择隐式或显式动画。遵循系统减少动态效果设置，释放自建动画控制器。',
    ],
  },
  {
    id: 'swiftui',
    name: 'SwiftUI',
    instructions: [
      '用 Swift 和 SwiftUI 实现，复用项目现有的视图和设计变量。',
      '考虑系统 Reduce Motion 设置、Dynamic Type 和 VoiceOver 下的交互体验。',
    ],
  },
];

export function getPlatform(id: string): PlatformDefinition {
  return platforms.find((platform) => platform.id === id) ?? defaultPlatform;
}
