import { categories, getCategory } from '../core/categories';
import { demoKey } from '../core/types';
import type { CustomDemoDefinition, DemoKey } from '../core/types';
import { button, element, openableDialog } from './dom';
import { icon } from './icons';

interface CustomDemoActions {
  save(demo: CustomDemoDefinition, previousKey: DemoKey | undefined): void;
  remove(key: DemoKey): void;
}

function textField(label: string, name: string, maxLength: number, required = true) {
  const field = element('label', 'text-field');
  const input = element('input', 'text-control');
  input.type = 'text';
  input.name = name;
  input.maxLength = maxLength;
  input.required = required;
  field.append(element('span', 'field-label', label), input);
  return { field, input };
}

function areaField(label: string, name: string, maxLength: number, rows: number) {
  const field = element('label', 'text-field');
  const input = element('textarea', 'text-control');
  input.name = name;
  input.rows = rows;
  input.maxLength = maxLength;
  input.required = true;
  field.append(element('span', 'field-label', label), input);
  return { field, input };
}

export function createCustomDemoModal(actions: CustomDemoActions) {
  const { dialog, heading } = openableDialog('app-dialog custom-dialog', '新建词条', 'custom-demo-title');
  const form = element('form', 'custom-form');
  const body = element('div', 'dialog-body custom-form-body');
  const name = textField('词条名称', 'name', 60);
  name.input.autofocus = true;
  const nameEn = textField('英文名称（选填）', 'nameEn', 80, false);
  const tags = textField('关键词（选填，逗号分隔）', 'tags', 180, false);
  const summary = areaField('效果简介', 'summary', 220, 2);
  const explanation = areaField('大白话解读', 'explanation', 600, 2);
  const requirements = areaField('实现要求（每行一项）', 'requirements', 1600, 3);
  const acceptance = areaField('验收标准（每行一项）', 'acceptance', 1600, 3);
  const category = element('select', 'select-control');
  category.id = 'custom-demo-category';
  category.name = 'category';
  category.required = true;
  for (const { id, name: label } of categories) {
    const option = element('option', '', label);
    option.value = id;
    category.append(option);
  }
  const categoryField = element('div', 'text-field');
  const categoryLabel = element('label', 'field-label', '分类');
  categoryLabel.htmlFor = category.id;
  const categoryWrap = element('span', 'select-wrap');
  categoryWrap.append(category, icon('down'));
  categoryField.append(categoryLabel, categoryWrap);
  const pair = element('div', 'editor-pair');
  pair.append(name.field, categoryField, nameEn.field, tags.field);
  const promptFields = element('div', 'editor-pair');
  promptFields.append(requirements.field, acceptance.field);
  body.append(pair, summary.field, explanation.field, promptFields);

  const footer = element('footer', 'dialog-footer');
  const remove = button('删除词条', 'button button-quiet editor-delete', 'trash');
  const cancel = button('取消', 'button button-secondary');
  cancel.addEventListener('click', () => dialog.close());
  const save = button('保存词条', 'button button-primary', 'check');
  save.type = 'submit';
  const formActions = element('div', 'editor-actions');
  formActions.append(cancel, save);
  footer.append(remove, formActions);
  form.append(body, footer);
  dialog.append(form);

  let editing: CustomDemoDefinition | undefined;
  const requiredFields = [name.input, summary.input, explanation.input, requirements.input, acceptance.input];
  for (const input of requiredFields) input.addEventListener('input', () => input.setCustomValidity(''));

  function open(initialCategory: string, demo?: CustomDemoDefinition): void {
    editing = demo;
    form.reset();
    for (const input of requiredFields) input.setCustomValidity('');
    heading.textContent = demo ? '编辑词条' : '新建词条';
    remove.hidden = !demo;
    category.value = demo?.categoryId ?? (getCategory(initialCategory)?.id ?? categories[0]?.id ?? '');
    name.input.value = demo?.name ?? '';
    nameEn.input.value = demo?.nameEn ?? '';
    tags.input.value = demo?.tags.join('，') ?? '';
    summary.input.value = demo?.summary ?? '';
    explanation.input.value = demo?.explanation ?? '';
    requirements.input.value = demo?.prompt.requirements.join('\n') ?? '';
    acceptance.input.value = demo?.prompt.acceptance.join('\n') ?? '';
    dialog.showModal();
    name.input.focus();
  }

  remove.addEventListener('click', () => {
    if (!editing || !window.confirm(`删除「${editing.name}」？`)) return;
    const key = demoKey(editing);
    dialog.close();
    actions.remove(key);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const missing = requiredFields.find((input) => !input.value.trim());
    if (missing) {
      missing.setCustomValidity('请输入有效内容。');
      missing.reportValidity();
      return;
    }

    const lines = (value: string) => value.split('\n').map((line) => line.trim()).filter(Boolean);
    const randomId = () => Array.from(crypto.getRandomValues(new Uint32Array(2)), (value) => value.toString(36)).join('-');
    const demo: CustomDemoDefinition = {
      id: editing?.id ?? `custom-${randomId()}`,
      categoryId: category.value,
      name: name.input.value.trim(),
      nameEn: nameEn.input.value.trim(),
      summary: summary.input.value.trim(),
      explanation: explanation.input.value.trim(),
      tags: [...new Set(tags.input.value.split(/[,，]/u).map((tag) => tag.trim()).filter(Boolean))],
      prompt: { requirements: lines(requirements.input.value), acceptance: lines(acceptance.input.value) },
    };
    const previousKey = editing ? demoKey(editing) : undefined;
    dialog.close();
    actions.save(demo, previousKey);
  });

  return { dialog, open };
}
