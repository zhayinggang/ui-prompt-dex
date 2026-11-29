import type { CategoryDefinition } from './types';

export const categories: readonly CategoryDefinition[] = ([
  { id: 'transitions', name: '页面转场', nameEn: 'Transitions', icon: 'layers', order: 10 },
  { id: 'mask-reveal', name: '遮罩揭示', nameEn: 'Mask Reveal', icon: 'scan', order: 20 },
  { id: 'motion', name: '运动动画', nameEn: 'Motion', icon: 'orbit', order: 30 },
  { id: 'micro-interactions', name: '微交互', nameEn: 'Micro-interactions', icon: 'pointer', order: 40 },
  { id: 'liquid-glass', name: '液态玻璃', nameEn: 'Liquid Glass', icon: 'droplet', order: 50 },
  { id: 'music-ktv', name: '音乐与 KTV', nameEn: 'Music & KTV', icon: 'audio', order: 60 },
  { id: 'components', name: '界面组件', nameEn: 'Components', icon: 'component', order: 70 },
] satisfies CategoryDefinition[]).sort((first, second) => first.order - second.order);

const byId = new Map(categories.map((category) => [category.id, category]));

export function getCategory(id: string): CategoryDefinition | undefined {
  return byId.get(id);
}
