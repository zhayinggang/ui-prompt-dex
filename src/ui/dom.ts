import { platforms } from '../core/platforms';
import { icon } from './icons';
import type { IconName } from './icons';

export function element<Tag extends keyof HTMLElementTagNameMap>(
  tag: Tag,
  classes = '',
  text = '',
): HTMLElementTagNameMap[Tag] {
  const node = document.createElement(tag);
  node.className = classes;
  node.textContent = text;
  return node;
}

export function button(label: string, classes: string, glyph?: IconName, iconOnly = false): HTMLButtonElement {
  const control = element('button', classes);
  control.type = 'button';
  setButtonLabel(control, label, glyph, iconOnly);
  return control;
}

export function setButtonLabel(control: HTMLButtonElement, label: string, glyph?: IconName, iconOnly = false): void {
  if (iconOnly) {
    control.setAttribute('aria-label', label);
    control.title = label;
  }
  const children: Node[] = glyph ? [icon(glyph)] : [];
  if (!iconOnly) children.push(element('span', '', label));
  control.replaceChildren(...children);
}

export function platformField(id: string, onChange: (id: string) => void) {
  const field = element('div', 'platform-field');
  const label = element('label', 'field-label', '目标技术栈');
  label.htmlFor = id;
  const select = element('select', 'select-control');
  select.id = id;
  select.name = 'platform';
  for (const platform of platforms) {
    const option = element('option', '', platform.name);
    option.value = platform.id;
    select.append(option);
  }
  select.addEventListener('change', () => onChange(select.value));
  const wrap = element('span', 'select-wrap');
  wrap.append(select, icon('down'));
  field.append(label, wrap);
  return { field, select };
}

export function openableDialog(classes: string, title: string, id: string) {
  const dialog = element('dialog', classes);
  dialog.setAttribute('aria-labelledby', id);
  const header = element('header', 'dialog-header');
  const heading = element('h2', 'dialog-title', title);
  heading.id = id;
  const close = button('关闭', 'icon-button', 'close', true);
  close.addEventListener('click', () => dialog.close());
  header.append(heading, close);
  dialog.append(header);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  return { dialog, heading, close };
}

export function restoreControlFocus(region: HTMLElement, key: string | undefined): void {
  if (!key) return;
  for (const control of region.querySelectorAll<HTMLElement>('[data-focus-key]')) {
    if (control.dataset.focusKey === key) {
      control.focus({ preventScroll: true });
      break;
    }
  }
}

export function activeControlKey(region: HTMLElement): string | undefined {
  const active = document.activeElement;
  return active instanceof HTMLElement && region.contains(active) ? active.dataset.focusKey : undefined;
}
