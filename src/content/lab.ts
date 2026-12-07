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
      kind: 'beforeAfter',
      before: 'slop/centered-hero-three-cards',
      after: 'contract .craft/direction.md ✓',
      illustrative: true,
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
      kind: 'checklist',
      items: [
        { step: 'understand', detail: 'contract.md' },
        { step: 'build', detail: 'evidence first' },
        { step: 'measure', detail: 'before / after' },
        { step: 'verify', detail: 'selfcheck.json' },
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
      kind: 'timeline',
      events: [
        { t: 'T0', label: 'record created' },
        { t: 'T1', label: 'deletion requested' },
        { t: 'T2', label: 'copy still in a log', ghost: true },
        { t: 'audit_at', label: 'replayed → step emitted' },
      ],
      illustrative: true,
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
      kind: 'chart',
      points: [62, 58, 64, 70, 66, 61, 55, 57, 52, 49, 51, 46],
      decision: 'WAIT',
      illustrative: true,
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
      kind: 'repoStats',
      stats: [
        { value: '16', label: 'playbooks' },
        { value: '21', label: 'routing eval cases' },
        { value: '5', label: 'agent CLI adapters' },
      ],
      source: 'README: 16 playbooks; 21 routing cases; adapters for 5 agent CLIs',
    },
  },
];
