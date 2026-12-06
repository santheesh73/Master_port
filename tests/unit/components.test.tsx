import { render, screen, fireEvent } from '@testing-library/react';
import { Stats } from '@/sections/Stats/Stats';
import { LinkList } from '@/components/ui/LinkList';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { stats } from '@/content';
import { useUI } from '@/store/ui';

describe('components', () => {
  it('Stats renders every stat from content', () => {
    render(<Stats />);
    for (const s of stats) expect(screen.getByText(s.caption)).toBeInTheDocument();
  });
  it('LinkList never renders TODO placeholders as links', () => {
    render(
      <LinkList
        links={[
          { label: 'GitHub', href: 'https://github.com/x' },
          { label: 'Live demo', href: 'TODO(santheesh): demo' },
        ]}
      />,
    );
    expect(screen.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com/x',
    );
    expect(screen.queryByRole('link', { name: /Live demo/ })).toBeNull();
    expect(screen.getByText(/Live demo · soon/)).toBeInTheDocument();
  });
  it('ThemeToggle flips the theme', () => {
    useUI.getState().setTheme('dark');
    render(<ThemeToggle />);
    fireEvent.click(screen.getByRole('button', { name: /light theme/i }));
    expect(useUI.getState().theme).toBe('light');
  });
});
