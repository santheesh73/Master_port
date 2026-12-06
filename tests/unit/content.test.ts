import { z } from 'zod';
import * as S from '@/content/schemas';
import {
  profile,
  projects,
  lab,
  journey,
  skills,
  stats,
  terminal,
  sections,
  github,
} from '@/content';

describe('content', () => {
  it('matches the schemas', () => {
    expect(() => S.profileSchema.parse(profile)).not.toThrow();
    expect(() => z.array(S.projectSchema).length(4).parse(projects)).not.toThrow();
    expect(() => z.array(S.labItemSchema).parse(lab)).not.toThrow();
    expect(() => z.array(S.milestoneSchema).parse(journey)).not.toThrow();
    expect(() => z.array(S.skillGroupSchema).parse(skills)).not.toThrow();
    expect(() => z.array(S.statSchema).length(4).parse(stats)).not.toThrow();
    expect(() => S.terminalSchema.parse(terminal)).not.toThrow();
    expect(() => S.sectionsSchema.parse(sections)).not.toThrow();
    expect(() => S.githubMetaSchema.parse(github)).not.toThrow();
  });
  it('features projects in the agreed order', () => {
    expect(projects.map((p) => p.id)).toEqual(['kural', 'claimpilot', 'codesentra', 'pulse']);
  });
  it('never shows a CGPA', () => {
    expect(JSON.stringify({ profile, journey }).toLowerCase()).not.toMatch(/cgpa|gpa/);
  });
  it('only marks the Pulse roadmap as Next', () => {
    const pulse = projects.find((p) => p.id === 'pulse')!;
    expect(pulse.next?.startsWith('Next:')).toBe(true);
    expect(pulse.howIBuiltIt.join(' ')).not.toMatch(/Incident Commander/);
  });
});
