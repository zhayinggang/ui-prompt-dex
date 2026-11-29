import { getCategory } from './categories';
import { demoKey, isDemoKey } from './types';
import type { CustomDemoDefinition, DemoKey } from './types';

const FAVORITES_KEY = 'ui-prompt-dex:favorites:v1';
const CUSTOM_DEMOS_KEY = 'ui-prompt-dex:custom-demos:v1';

function read(key: string): unknown {
  try {
    const value = window.localStorage.getItem(key);
    return value === null ? undefined : JSON.parse(value);
  } catch {
    return undefined;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTextArray(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((item: unknown) => typeof item === 'string');
}

function isCustomDemo(value: unknown): value is CustomDemoDefinition {
  if (!isRecord(value) || !isRecord(value.prompt)) return false;
  return typeof value.id === 'string' && typeof value.categoryId === 'string' &&
    isDemoKey(demoKey({ id: value.id, categoryId: value.categoryId })) && !!getCategory(value.categoryId) &&
    typeof value.name === 'string' && !!value.name.trim() && typeof value.nameEn === 'string' &&
    typeof value.summary === 'string' && typeof value.explanation === 'string' &&
    isTextArray(value.tags) && isTextArray(value.prompt.requirements) &&
    isTextArray(value.prompt.acceptance) &&
    !('preview' in value) && !('coverImage' in value) && !('order' in value);
}

export function loadFavorites(): Set<DemoKey> {
  const value = read(FAVORITES_KEY);
  return new Set(Array.isArray(value)
    ? value.filter((item: unknown): item is DemoKey => typeof item === 'string' && isDemoKey(item))
    : []);
}

export function saveFavorites(favorites: ReadonlySet<DemoKey>): boolean {
  return write(FAVORITES_KEY, [...favorites]);
}

export function loadCustomDemos(): CustomDemoDefinition[] {
  const value = read(CUSTOM_DEMOS_KEY);
  if (!Array.isArray(value)) return [];

  const demos = new Map<DemoKey, CustomDemoDefinition>();
  for (const item of value) {
    if (isCustomDemo(item)) demos.set(demoKey(item), item);
  }
  return [...demos.values()];
}

export function saveCustomDemos(demos: readonly CustomDemoDefinition[]): boolean {
  return write(CUSTOM_DEMOS_KEY, demos);
}
