import type { z } from 'zod';
import type {
  githubMetaSchema,
  labItemSchema,
  linkSchema,
  milestoneSchema,
  pipelineSchema,
  profileSchema,
  projectSchema,
  sectionsSchema,
  skillGroupSchema,
  statSchema,
  statusSchema,
  terminalSchema,
} from './schemas';

export type Link = z.infer<typeof linkSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type ProjectStatus = z.infer<typeof statusSchema>;
export type Pipeline = z.infer<typeof pipelineSchema>;
export type Project = z.infer<typeof projectSchema>;
export type LabItem = z.infer<typeof labItemSchema>;
export type Milestone = z.infer<typeof milestoneSchema>;
export type SkillGroup = z.infer<typeof skillGroupSchema>;
export type Stat = z.infer<typeof statSchema>;
export type TerminalContent = z.infer<typeof terminalSchema>;
export type Sections = z.infer<typeof sectionsSchema>;
export type GithubMeta = z.infer<typeof githubMetaSchema>;
