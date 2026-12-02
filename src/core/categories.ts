import type { CategoryDefinition } from './types';

export const categories: readonly CategoryDefinition[] = ([
  { id: 'music-ktv', name: '音乐与 K 歌', nameEn: 'Music & KTV', icon: 'audio', order: 10 },
  { id: 'liquid-glass', name: '液态玻璃', nameEn: 'Liquid Glass', icon: 'droplet', order: 20 },
  { id: 'mask-reveal', name: '遮罩与揭示', nameEn: 'Mask Reveal', icon: 'scan', order: 30 },
  { id: 'transitions', name: '页面与容器转场', nameEn: 'Transitions', icon: 'layers', order: 40 },
  { id: 'motion', name: '缓动与物理动效', nameEn: 'Motion & Physics', icon: 'orbit', order: 50 },
  { id: 'micro-interactions', name: '交互微动效与手势', nameEn: 'Micro-interactions', icon: 'pointer', order: 60 },
  { id: 'expressive-fx', name: '进阶与特效动画', nameEn: 'Expressive FX', icon: 'star', order: 70 },
  { id: 'navigation', name: '导航架构', nameEn: 'Navigation', icon: 'menu', order: 80 },
  { id: 'overlays', name: '弹窗与浮层', nameEn: 'Overlays', icon: 'expand', order: 90 },
  { id: 'inputs', name: '表单与输入控件', nameEn: 'Inputs & Controls', icon: 'edit', order: 100 },
  { id: 'layout', name: '滚动与布局模式', nameEn: 'Scroll & Layout', icon: 'grid', order: 110 },
  { id: 'feedback-visual', name: '状态反馈与视觉', nameEn: 'Feedback & Visuals', icon: 'component', order: 120 },
] satisfies CategoryDefinition[]).sort((first, second) => first.order - second.order);

const byId = new Map(categories.map((category) => [category.id, category]));

export function getCategory(id: string): CategoryDefinition | undefined {
  return byId.get(id);
}
