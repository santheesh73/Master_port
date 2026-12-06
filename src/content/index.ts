import githubMeta from './github.generated.json';
import type { GithubMeta } from './types';

export { profile } from './profile';
export { projects } from './projects';
export { lab } from './lab';
export { journey } from './journey';
export { skills } from './skills';
export { stats } from './stats';
export { terminal } from './terminal';
export { sections } from './sections';

export const github = githubMeta as GithubMeta;

export const isTodo = (s: string | undefined): boolean => !s || s.startsWith('TODO(');
