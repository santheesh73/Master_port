import type { TerminalContent } from './types';

export const terminal: TerminalContent = {
  fileName: 'santheesh.agent.ts',
  code: [
    'const engineer = {',
    '  name: "Santheesh S",',
    '  role: "AI Software Engineer",',
    '  base: "Coimbatore, IN",',
    '  stack: ["TypeScript", "React", "Python", "Django", "LLMs"],',
    '  building: ["Kural", "ClaimPilot", "CodeSentra", "Pulse"],',
    '  status: "open_to_internships",',
    '};',
  ],
  branch: 'main',
  language: 'TypeScript',
  hint: '▶ click the screen to run agent',
  agentRun: [
    { tag: 'info', text: 'agent.run(engineer) — task: "meet the visitor"' },
    { tag: 'plan', text: 'read profile → pick projects → open contact' },
    { tag: 'tool', text: 'github.repos() → 4 featured, 5 in the lab' },
    { tag: 'tool', text: 'clock.now("Asia/Kolkata")' },
    { tag: 'act', text: 'render portfolio · theme from your system' },
    { tag: 'verify', text: 'links resolve · contrast AA · reduced motion ok ✓' },
    { tag: 'done', text: 'ready for your task.' },
  ],
};
