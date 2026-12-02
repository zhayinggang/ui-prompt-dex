import { button, element, setButtonLabel } from './dom';

async function copyText(value: string, field?: HTMLTextAreaElement): Promise<boolean> {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // The Clipboard API can be unavailable when the app is opened from a local file.
  }

  const active = document.activeElement;
  const target = field?.value === value ? field : element('textarea', 'clipboard-fallback');
  const temporary = target !== field;
  if (temporary) {
    target.value = value;
    target.readOnly = true;
    (document.querySelector('dialog[open]') ?? document.body).append(target);
  }
  target.focus({ preventScroll: true });
  target.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    // Keep the text selected for manual copying.
  } finally {
    if (temporary) target.remove();
    if ((copied || temporary) && active instanceof HTMLElement) active.focus({ preventScroll: true });
  }
  return copied;
}

interface CopyOptions {
  readonly label: string;
  readonly classes: string;
  readonly readText: () => string;
  readonly announce: (message: string) => void;
  readonly field?: HTMLTextAreaElement;
}

export function copyControl({ label, classes, readText, announce, field }: CopyOptions) {
  const control = button(label, `button copy-button ${classes}`, 'copy');
  let timer: number | undefined;

  function reset(): void {
    window.clearTimeout(timer);
    setButtonLabel(control, label, 'copy');
    control.disabled = !readText();
  }

  control.addEventListener('click', async () => {
    const value = readText();
    if (!value) return;
    const copied = await copyText(value, field);
    if (!control.isConnected || readText() !== value) return;
    window.clearTimeout(timer);
    if (copied) {
      setButtonLabel(control, '已复制', 'check');
      announce('已复制到剪贴板');
      timer = window.setTimeout(reset, 1800);
    } else {
      setButtonLabel(control, field ? '手动复制' : '复制失败', 'copy');
      announce(field ? '已选中文本，可使用系统复制快捷键。' : '当前浏览器无法写入剪贴板。');
      timer = window.setTimeout(reset, 3000);
    }
  });
  return { control, reset };
}
