import { buildCommands, filterCommands } from '@/components/palette/commands';
import { validate, mailtoHref } from '@/sections/Contact/ContactForm';
import { makeKolam } from '@/components/loader/kolam';
import { formatIST } from '@/hooks/useIST';
import { profile } from '@/content';

describe('command palette', () => {
  it('has navigation, project, action and link commands', () => {
    const groups = new Set(buildCommands().map((c) => c.group));
    expect([...groups]).toEqual(['Go to', 'Projects', 'Actions', 'Links']);
  });
  it('filters by label and hint, case-insensitively', () => {
    const cmds = buildCommands();
    expect(filterCommands(cmds, 'LAB').map((c) => c.id)).toContain('go-lab');
    expect(filterCommands(cmds, 'claim').map((c) => c.id)).toEqual(['project-claimpilot']);
    expect(filterCommands(cmds, '')).toHaveLength(cmds.length);
    expect(filterCommands(cmds, 'zzzz')).toHaveLength(0);
  });
});

describe('contact form', () => {
  it('validates name, email and message', () => {
    expect(validate({ name: '', email: 'x', message: 'hi' })).toEqual({
      name: expect.any(String),
      email: expect.any(String),
      message: expect.any(String),
    });
    expect(
      validate({ name: 'Asha', email: 'asha@example.com', message: 'Hello there, let us talk.' }),
    ).toEqual({});
  });
  it('builds a prefilled mailto link', () => {
    const href = mailtoHref({ name: 'Asha', email: 'asha@example.com', message: 'Hello there' });
    expect(href.startsWith(`mailto:${profile.email}?subject=`)).toBe(true);
    expect(decodeURIComponent(href)).toContain('Hello there');
  });
});

describe('kolam', () => {
  it('generates an n×n dot grid and loops', () => {
    const k = makeKolam(5, 28);
    expect(k.dots).toHaveLength(25);
    expect(k.paths.length).toBe(14); // 13 dot loops + outer petal
  });
});

describe('IST clock', () => {
  it('formats in Asia/Kolkata', () => {
    expect(formatIST(new Date('2026-01-01T14:43:00Z'))).toBe('8:13 pm');
    expect(formatIST(new Date('2026-01-01T14:43:00Z'), true)).toBe('20:13');
  });
});
