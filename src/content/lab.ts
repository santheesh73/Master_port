import type { LabItem } from './types';

export const lab: LabItem[] = [
  {
    id: 'craftlyst',
    name: 'CraftLyst',
    eyebrow: 'Open source · Dev tools',
    oneLiner:
      'Frontend Craft: an installable skill that pushes AI coding agents (Claude Code first) toward distinctive, production-quality frontends — with a design contract, executable “Slop Lint” checks and proof reports.',
    tags: ['Agent skill', 'Claude Code', 'CLI', 'TypeScript'],
    links: [{ label: 'GitHub', href: 'https://github.com/santheesh73/CraftLyst' }],
    repo: 'santheesh73/CraftLyst',
    soloBuild: false,
    cover: {
      kind: 'terminal',
      lines: [
        '$ craft lint ./app',
        '✗ slop/centered-hero-three-cards',
        '✗ slop/default-gradient-blob',
        '✓ contract .craft/direction.md',
        'no receipt, no claim.',
      ],
    },
  },
  {
    id: 'orchestrate-skill',
    name: 'Orchestrate-skill',
    eyebrow: 'Claude skill · Hackathon tooling',
    oneLiner:
      'A community toolkit for HackerRank Orchestrate: understand the challenge contract, direct your coding assistant, measure changes and check a submission before upload.',
    tags: ['Claude skill', 'Python', 'Evals'],
    links: [{ label: 'GitHub', href: 'https://github.com/santheesh73/Orchestrate-skill' }],
    repo: 'santheesh73/Orchestrate-skill',
    soloBuild: false,
    cover: {
      kind: 'code',
      lines: [
        'understand  → contract.md',
        'build       → evidence first',
        'measure     → before / after',
        'verify      → selfcheck.json ✓',
      ],
    },
  },
  {
    id: 'ghosttrace',
    name: 'GHOSTTRACE',
    eyebrow: 'HackerRank Orchestrate · Oct 2026',
    oneLiner:
      'A proof-carrying, temporal, policy-aware deletion auditor for the “ghost data still exists” challenge: replays evidence to the audit time, applies deletion rules and emits contract-exact steps — deterministically, with zero model calls in the final run.',
    tags: ['Python', 'Temporal identity graph', 'OCR', 'Validation'],
    links: [
      { label: 'GitHub', href: 'https://github.com/santheesh73/GhostData-Orchestrate-Oct-26' },
    ],
    repo: 'santheesh73/GhostData-Orchestrate-Oct-26',
    soloBuild: true,
    cover: {
      kind: 'terminal',
      lines: [
        'ingest   ▸ csv · json · sql · logs · ocr',
        'resolve  ▸ replay to audit_at',
        'policy   ▸ deletion_rules.csv',
        'emit     ▸ steps_json',
        'model calls: 0',
      ],
    },
  },
  {
    id: 'buy-or-wait',
    name: 'Buy or Wait',
    eyebrow: 'HackerRank Orchestrate · Sep 2026',
    oneLiner:
      'A financial agent that decides whether someone can safely afford an expense — pay in full, pay partially, use instalments, wait, or don’t — after forecasting recurring costs, pending payments and income.',
    tags: ['Python', 'Agents', 'Forecasting'],
    links: [{ label: 'GitHub', href: 'https://github.com/santheesh73/BUYorNOT-Hackerrank' }],
    repo: 'santheesh73/BUYorNOT-Hackerrank',
    soloBuild: true,
    cover: {
      kind: 'code',
      lines: [
        'ask("Can I afford this laptop?")',
        '  balance      ₹ —',
        '  recurring    − rent, emi',
        '  min_balance  hold',
        '→ decision: WAIT',
      ],
    },
  },
  {
    id: 'all-rounder',
    name: 'All-rounder',
    eyebrow: 'Open source · Agent skill',
    oneLiner:
      'An evidence-driven engineering workflow for AI coding agents: pick the right depth, follow the playbook that owns the decision, stay inside its authority and claim only what was verified.',
    tags: ['Agent Skills spec', 'Security policy', 'Evals'],
    links: [{ label: 'GitHub', href: 'https://github.com/santheesh73/All-rounder-skill' }],
    repo: 'santheesh73/All-rounder-skill',
    soloBuild: false,
    cover: {
      kind: 'terminal',
      lines: [
        'checks:',
        '  unit        PASSED',
        '  e2e         NOT RUN',
        '  migration   PASSED',
        'claim only what ran.',
      ],
    },
  },
];
