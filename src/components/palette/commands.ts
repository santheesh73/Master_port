import { profile, projects } from '@/content';
import { useUI } from '@/store/ui';
import { scrollToId, scrollToY } from '@/lib/scroll';
import { copyText } from '@/lib/clipboard';

export interface Command {
  id: string;
  group: 'Go to' | 'Projects' | 'Actions' | 'Links';
  label: string;
  hint?: string;
  run: () => void;
}

const open = (href: string) => window.open(href, '_blank', 'noopener');

export function buildCommands(): Command[] {
  const ui = useUI.getState();
  return [
    { id: 'go-home', group: 'Go to', label: 'Home', run: () => scrollToY(0) },
    { id: 'go-about', group: 'Go to', label: 'About', run: () => scrollToId('about') },
    { id: 'go-work', group: 'Go to', label: 'Work', run: () => scrollToId('work') },
    { id: 'go-lab', group: 'Go to', label: 'Lab', run: () => scrollToId('lab') },
    {
      id: 'go-journey',
      group: 'Go to',
      label: 'Journey',
      run: () => scrollToId('journey'),
    },
    {
      id: 'go-contact',
      group: 'Go to',
      label: 'Contact',
      run: () => scrollToId('contact'),
    },
    ...projects.map<Command>((p) => ({
      id: `project-${p.id}`,
      group: 'Projects',
      label: `Open ${p.name}`,
      hint: p.title,
      run: () => scrollToId(`project-${p.id}`),
    })),
    {
      id: 'play',
      group: 'Actions',
      label: 'Play Agent Run',
      hint: 'a small platformer',
      run: () => useUI.getState().setGameOn(true),
    },
    {
      id: 'power',
      group: 'Actions',
      label: 'Power menu',
      hint: 'the monitor’s power button',
      run: () => useUI.getState().togglePower(true),
    },
    {
      id: 'copy-email',
      group: 'Actions',
      label: 'Copy email',
      hint: profile.email,
      run: () => void copyText(profile.email, 'Email copied'),
    },
    {
      id: 'theme',
      group: 'Actions',
      label: 'Toggle theme',
      hint: 'dark ⇄ light',
      run: () => ui.toggleTheme(),
    },
    {
      id: 'sound',
      group: 'Actions',
      label: 'Toggle sound',
      run: () => useUI.getState().toggleSound(),
    },
    {
      id: 'resume',
      group: 'Links',
      label: 'Open résumé',
      hint: 'dossier reader',
      run: () => useUI.getState().setReaderOpen(true),
    },
    {
      id: 'resume-pdf',
      group: 'Links',
      label: 'Download résumé PDF',
      hint: 'PDF',
      run: () => open(profile.resumePath),
    },
    {
      id: 'github',
      group: 'Links',
      label: 'Open GitHub',
      hint: profile.links.githubHandle,
      run: () => open(profile.links.github),
    },
    {
      id: 'linkedin',
      group: 'Links',
      label: 'Open LinkedIn',
      hint: profile.links.linkedinHandle,
      run: () => open(profile.links.linkedin),
    },
  ];
}

export function filterCommands(cmds: Command[], q: string): Command[] {
  const s = q.trim().toLowerCase();
  if (!s) return cmds;
  return cmds.filter((c) => `${c.label} ${c.hint ?? ''} ${c.group}`.toLowerCase().includes(s));
}
