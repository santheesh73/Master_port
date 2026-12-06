import { useUI } from '@/store/ui';

describe('ui store', () => {
  it('toggles theme, writes the html attribute and persists', () => {
    useUI.getState().setTheme('dark');
    useUI.getState().toggleTheme();
    expect(useUI.getState().theme).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('ss-theme')).toBe('light');
  });
  it('sound is off by default and toggles', () => {
    expect(useUI.getState().sound).toBe(false);
    useUI.getState().toggleSound();
    expect(localStorage.getItem('ss-sound')).toBe('on');
  });
});
