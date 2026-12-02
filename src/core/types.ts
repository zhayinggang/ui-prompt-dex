export type CategoryIcon =
  | 'layers'
  | 'scan'
  | 'orbit'
  | 'pointer'
  | 'droplet'
  | 'audio'
  | 'component'
  | 'star'
  | 'menu'
  | 'expand'
  | 'edit'
  | 'grid';

export interface CategoryDefinition {
  readonly id: string;
  readonly name: string;
  readonly nameEn: string;
  readonly icon: CategoryIcon;
  readonly order: number;
}

export interface PlatformDefinition {
  readonly id: string;
  readonly name: string;
  readonly instructions: readonly string[];
  readonly references?: Readonly<Record<string, PlatformReference>>;
}

export interface PlatformReference {
  readonly keyword: string;
  readonly url?: string;
}

export interface PromptDetails {
  readonly requirements: readonly string[];
  readonly acceptance: readonly string[];
}

export interface PreviewController {
  replay(): void;
  destroy?(): void;
}

export interface PreviewDefinition {
  readonly hint: string;
  readonly styles?: string;
  mount(host: HTMLElement): PreviewController;
}

export interface DemoContent {
  readonly id: string;
  readonly categoryId: string;
  readonly name: string;
  readonly nameEn: string;
  readonly summary: string;
  readonly explanation: string;
  readonly tags: readonly string[];
  readonly prompt: PromptDetails;
  readonly references?: Readonly<Record<string, PlatformReference>>;
}

export interface DemoDefinition extends DemoContent {
  readonly order: number;
  readonly coverImage?: string;
  readonly preview: PreviewDefinition;
}

export interface CustomDemoDefinition extends DemoContent {
  readonly order?: never;
  readonly coverImage?: never;
  readonly preview?: never;
}

export type LibraryDemo = DemoDefinition | CustomDemoDefinition;
export type DemoKey = `${string}/${string}`;

export function demoKey(demo: Pick<DemoContent, 'categoryId' | 'id'>): DemoKey {
  return `${demo.categoryId}/${demo.id}`;
}

export function isDemoKey(value: string): value is DemoKey {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}
