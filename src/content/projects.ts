import type { Project } from './types';

export const projects: Project[] = [
  {
    id: 'kural',
    name: 'Kural',
    eyebrow: 'Voice AI, accessibility',
    title: 'Websites that listen in Tamil.',
    summary:
      'Ask “How much is my electricity bill?” and hear the answer. Kural maps a spoken Tamil or English request to a compiled, signed browser skill and speaks the result back.',
    detail:
      'Each skill runs in an isolated Chromium, and Kural never submits anything without your spoken confirmation. That rule is enforced with single-use tokens, not by trusting an LLM.',
    status: 'Prototype',
    statusNote: 'v1 runs end to end against a local practice site; live skills are review drafts.',
    tags: ['Python', 'FastAPI', 'Celery', 'Playwright', 'PostgreSQL', 'Redis', 'PWA', 'TypeScript'],
    pipelines: [
      {
        nodes: ['Tamil speech', 'STT', 'Intent + plan', 'Browser agent', 'Verify', 'Spoken reply'],
      },
    ],
    pipelineCaption: 'Every write waits for your spoken confirmation.',
    howIBuiltIt: [
      'The planner only proposes {skill, slots}; a separate Guard holds the signing key, so a write step needs a single-use token bound to the exact confirmed values.',
      'Skills are deterministic Playwright workflows compiled per task and per site, not free-roaming LLM browsing, so they behave the same way every time for people who can’t see the screen.',
      'Every run executes in a fresh browser context behind a Squid egress proxy whose allow-list is generated from the signed skills.',
      'Each run leaves an encrypted receipt and a hash-chained audit trail, so results are verifiable after the fact.',
      'Evals cover injection pages, a DOM drift fuzzer, a dialect set and latency; speech and LLM adapters run on offline fakes until provider keys exist.',
    ],
    links: [
      { label: 'GitHub', href: 'https://github.com/santheesh73/Kural-version1' },
      { label: 'Live demo', href: 'TODO(santheesh): Kural demo link' },
    ],
    repo: 'santheesh73/Kural-version1',
    hue: 'accent',
  },
  {
    id: 'claimpilot',
    name: 'ClaimPilot',
    eyebrow: 'Agentic AI, health insurance',
    title: 'Fighting claim rejections with an agent.',
    summary:
      'Claim rejections in India are opaque, and checking an insurer’s clause against eighty pages of policy wording is where most people give up.',
    detail:
      'ClaimPilot reads the rejection, searches the policy, runs a six-check rubric, and drafts a cited appeal whose every quote is verified in code. Then it maps the real escalation path and deadlines.',
    status: 'Prototype',
    statusNote: 'Built for an agentic AI hackathon; no public deployment yet.',
    tags: ['Next.js', 'TypeScript', 'PostgreSQL FTS', 'Supabase', 'LLM agents', 'Vitest'],
    pipelines: [
      {
        nodes: ['Denial letter', 'Parse', 'Policy match', 'Evidence', 'Appeal draft', 'Follow-up'],
      },
    ],
    pipelineCaption: 'Every quote in the appeal is checked against the policy in code.',
    howIBuiltIt: [
      'The verdict (STRONG / ARGUABLE / WEAK) is decided by a plain, unit-tested function from the rubric’s answers. The model doesn’t get a vote.',
      'A fuzzy quote matcher (not an LLM) checks every [cite:E#] against the literal policy text; a changed number or a flipped “not” fails, triggers a redraft, and is stripped if it still fails.',
      'Retrieval is Postgres full-text search over queries the model writes from the rejection facts, shown in a trace panel.',
      'A separate red-team pass argues the insurer’s best counter-case; a serious rebuttal forces one more redraft.',
      'Escalation follows the real route: the insurer’s GRO, then IRDAI Bima Bharosa, then the Insurance Ombudsman. It pauses for approval before anything counts as sent.',
    ],
    links: [
      { label: 'GitHub', href: 'https://github.com/santheesh73/Agentic-AI-hack-ClaimPilot' },
      { label: 'Live demo', href: 'TODO(santheesh): ClaimPilot demo link' },
    ],
    repo: 'santheesh73/Agentic-AI-hack-ClaimPilot',
    hue: 'ember',
  },
  {
    id: 'codesentra',
    name: 'CodeSentra',
    eyebrow: 'Developer tools, code intelligence',
    title: 'A second opinion for any codebase.',
    summary:
      'Two systems in one app. Scan reads a zip or a public repo and tells you what the project is, what is done, what is left and what is broken.',
    detail:
      'Pulse checks whether a deployed URL is live, degraded or down. When something is wrong, it hands you a ready-to-paste fix prompt traced back to the exact file and line.',
    status: 'In progress',
    tags: ['TypeScript', 'Node.js', 'pnpm + Turborepo', 'Docker sandbox', 'Workers', 'CLI'],
    pipelines: [
      {
        label: 'S1: Scan',
        nodes: ['Repo / zip', 'Code map', 'Sandbox build', 'Analyse', 'Report'],
      },
      { label: 'S2: Pulse', nodes: ['Live URL', 'Probe', 'Evidence', 'Fix prompt'] },
    ],
    pipelineCaption: 'Scan explains a codebase; Pulse watches it live.',
    howIBuiltIt: [
      'Every sentence in a Scan report cites evidence; claims that cannot be verified are dropped rather than softened.',
      'Install, build and tests run inside a Docker sandbox, with SSRF protection on anything that fetches.',
      'Scan, Pulse and Link run as separate workers so a slow repository never blocks a health check.',
      'Link traces each issue to a file and line by exact matches only, and closes it automatically once the fix is deployed (reopening it if it regresses).',
      'The same engine powers the dashboard, a GitHub check run on pull requests and a single-file CLI.',
    ],
    links: [
      { label: 'GitHub', href: 'https://github.com/santheesh73/Code-Sentra' },
      { label: 'Live demo', href: 'TODO(santheesh): CodeSentra demo link' },
    ],
    repo: 'santheesh73/Code-Sentra',
    hue: 'accent',
  },
  {
    id: 'pulse',
    name: 'Pulse',
    eyebrow: 'Platform, incident response',
    title: 'When production breaks, the right person knows in seconds.',
    summary:
      'An incident orchestration platform in the spirit of PagerDuty: alerts in, the right human paged exactly once, every action on the record.',
    detail:
      'Alerting, on-call schedules, escalation policies and incident timelines. Each guarantee is written down, with the test that proves it.',
    status: 'In progress',
    statusNote: 'Runs locally with Docker; demo deployment not live yet.',
    tags: ['Django', 'DRF', 'Celery', 'PostgreSQL', 'Redis', 'React', 'TypeScript'],
    pipelines: [{ nodes: ['Alert', 'Dedupe', 'Route', 'Escalate', 'Resolve', 'Postmortem'] }],
    pipelineCaption: 'One alert in, the right human paged exactly once.',
    howIBuiltIt: [
      'Escalation timers live in Postgres (next_escalation_at), not in a Celery countdown. Wipe Redis mid-incident and it still escalates.',
      'A partial unique index on (service, dedup_key) where not resolved turns eight concurrent identical alerts into one incident, with no lock dance.',
      'The ETA task and a safety-net sweeper are designed to race; SELECT … FOR UPDATE SKIP LOCKED lets exactly one page go out.',
      'On-call rotations are pure functions tested through DST transitions, so a 09:00 handoff stays at 09:00 local time.',
      'A seeded fault-injection simulator checks the invariants after every operation under broker outages, duplicate messages and dying workers.',
    ],
    next: 'Next: an AI Incident Commander. Every resolved incident becomes a tested, approval-gated runbook, plus a simulator that replays past failures and compares MTTR with vs. without the agent.',
    links: [
      { label: 'GitHub', href: 'https://github.com/santheesh73/PagerDuty' },
      { label: 'Live demo', href: 'TODO(santheesh): Pulse demo link' },
    ],
    repo: 'santheesh73/PagerDuty',
    hue: 'ember',
  },
];
