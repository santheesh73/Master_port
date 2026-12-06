import type { SkillGroup } from './types';

export const skills: SkillGroup[] = [
  {
    group: 'AI / ML',
    items: ['LLM APIs', 'Agents & tool use', 'RAG', 'Speech pipelines', 'Evals'],
  },
  { group: 'Frontend', items: ['React', 'TypeScript', 'Next.js', 'Tailwind', 'Three.js'] },
  {
    group: 'Backend',
    items: ['Python', 'Django / DRF', 'FastAPI', 'Celery', 'Node.js', 'PostgreSQL', 'Redis'],
  },
  { group: 'Tooling', items: ['Git', 'Docker', 'Playwright', 'Claude Code'] },
];
