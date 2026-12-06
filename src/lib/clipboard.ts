import { useUI } from '@/store/ui';
import { play } from './sound';

export async function copyText(text: string, label = 'Copied') {
  try {
    await navigator.clipboard.writeText(text);
    useUI.getState().toast(`${label} — ${text}`);
    play('success');
  } catch {
    useUI.getState().toast(`Copy failed. ${text}`);
  }
}
