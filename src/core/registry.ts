import { getCategory } from './categories';
import { demoKey, isDemoKey } from './types';
import type { DemoDefinition, LibraryDemo } from './types';

const modules = import.meta.glob<DemoDefinition>('../demos/**/*.ts', { eager: true, import: 'default' });

export const builtInDemos: readonly DemoDefinition[] = Object.entries(modules).map(([path, demo]) => {
  const key = path.slice('../demos/'.length, -'.ts'.length);
  if (!demo || !isDemoKey(key) || key !== demoKey(demo) || !getCategory(demo.categoryId)) {
    throw new Error(`词条目录、id 或分类配置无效：${path}`);
  }
  return demo;
}).sort((first, second) => {
  const firstCategory = getCategory(first.categoryId)?.order ?? 0;
  const secondCategory = getCategory(second.categoryId)?.order ?? 0;
  return firstCategory - secondCategory || first.order - second.order || first.id.localeCompare(second.id);
});

function normalizeSearch(text: string): string {
  return text.normalize('NFKC').toLowerCase();
}

export function searchDemos(demos: readonly LibraryDemo[], query: string): readonly LibraryDemo[] {
  const words = normalizeSearch(query).trim().split(/\s+/u).filter(Boolean);
  if (!words.length) return demos;

  return demos.filter((demo) => {
    const category = getCategory(demo.categoryId);
    const haystack = normalizeSearch([
      demo.id, demo.name, demo.nameEn, demo.summary, ...demo.tags,
      category?.id, category?.name, category?.nameEn,
    ].join(' '));
    return words.every((word) => haystack.includes(word));
  });
}
