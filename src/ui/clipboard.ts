import { button, setButtonLabel } from './dom';

async function copyPrompt(field: HTMLTextAreaElement): Promise<boolean> {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(field.value);
      return true;
    }
  } catch {
    // The Clipboard API can be unavailable when the app is opened from a local file.
  }

  const active = document.activeElement;
  field.focus({ preventScroll: true });
  field.select();
  try {
    if (document.execCommand('copy')) {
      if (active instanceof HTMLElement) active.focus({ preventScroll: true });
      return true;
    }
  } catch {
    // Keep the text selected for manual copying.
  }
  return false;
}

export function copyControl(field: HTMLTextAreaElement, announce: (message: string) => void) {
  const control = button('复制 Prompt', 'button button-secondary copy-button', 'copy');
  let timer: number | undefined;

  function reset(): void {
    window.clearTimeout(timer);
    setButtonLabel(control, '复制 Prompt', 'copy');
    control.disabled = !field.value;
  }

  control.addEventListener('click', async () => {
    if (!field.value) return;
    if (await copyPrompt(field)) {
      window.clearTimeout(timer);
      setButtonLabel(control, '已复制', 'check');
      announce('提示词已复制');
      timer = window.setTimeout(reset, 1800);
    } else {
      window.clearTimeout(timer);
      setButtonLabel(control, '手动复制', 'copy');
      announce('已选中提示词，可使用系统复制快捷键。');
      timer = window.setTimeout(reset, 3000);
    }
  });
  return { control, reset };
}
