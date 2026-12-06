/** Validates every content file against its Zod schema. Fails the build on invalid content. */
import { z } from 'zod';
import * as S from '../src/content/schemas';
import { profile } from '../src/content/profile';
import { projects } from '../src/content/projects';
import { lab } from '../src/content/lab';
import { journey } from '../src/content/journey';
import { skills } from '../src/content/skills';
import { stats } from '../src/content/stats';
import { terminal } from '../src/content/terminal';
import { sections } from '../src/content/sections';
import githubMeta from '../src/content/github.generated.json' with { type: 'json' };

export const checks: [string, z.ZodType, unknown][] = [
  ['profile', S.profileSchema, profile],
  ['projects', z.array(S.projectSchema).length(4), projects],
  ['lab', z.array(S.labItemSchema).min(1), lab],
  ['journey', z.array(S.milestoneSchema).min(2), journey],
  ['skills', z.array(S.skillGroupSchema).min(1), skills],
  ['stats', z.array(S.statSchema).length(4), stats],
  ['terminal', S.terminalSchema, terminal],
  ['sections', S.sectionsSchema, sections],
  ['github', S.githubMetaSchema, githubMeta],
];

let failed = false;
for (const [name, schema, data] of checks) {
  const r = schema.safeParse(data);
  if (!r.success) {
    failed = true;
    console.error(`✗ content/${name}:\n${z.prettifyError(r.error)}`);
  }
}
if (failed) process.exit(1);
console.log(`✓ content valid (${checks.length} files)`);
