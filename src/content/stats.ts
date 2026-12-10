import type { Stat } from './types';

/**
 * Proof, not counters: each number is an outcome measured in the project's own repo docs.
 * Ordered so the row never reads as a countdown.
 */
export const stats: Stat[] = [
  {
    label: 'ClaimPilot rubric eval',
    value: 98,
    suffix: '%',
    meaning: '59 of 60 verdicts correct over three passes of 20 denial cases.',
    href: '#project-claimpilot',
    linkLabel: 'How the verdict is decided',
    source: 'Agentic-AI-hack-ClaimPilot/README.md — one model, one day, stand-in policy',
  },
  {
    label: 'Kural safety eval',
    value: 0,
    meaning: 'reads mistaken for writes, across 200 Tamil-dialect utterances.',
    href: '#project-kural',
    linkLabel: 'Why writes need your voice',
    source: 'Kural-version1/docs/evals.md — keyword planner, transcripts only',
  },
  {
    label: 'Pulse test suite',
    value: 694,
    meaning: 'backend tests at 95% statement and branch coverage.',
    href: '#project-pulse',
    linkLabel: 'The guarantees they pin',
    source: 'PagerDuty/docs/AUDIT.md',
  },
  {
    // TODO(santheesh): confirm 3 (Sep + Oct entries found on GitHub; August entry not found).
    label: 'HackerRank Orchestrate',
    value: 3,
    meaning: 'solo 24-hour entries between August and October 2026.',
    href: '#lab',
    linkLabel: 'See them in the Lab',
    source: 'Lab: Buy or Wait (Sep), GHOSTTRACE (Oct)',
  },
];
