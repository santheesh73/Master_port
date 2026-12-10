import { z } from 'zod';

/** A string that may be a real value or a visible `TODO(santheesh): …` placeholder. */
const text = z.string().min(1);
const url = z
  .string()
  .refine(
    (s) =>
      s.startsWith('http') ||
      s.startsWith('/') ||
      s.startsWith('mailto:') ||
      s.startsWith('#') ||
      s.startsWith('TODO('),
    {
      message: 'must be a URL, a site path, or a TODO(santheesh) placeholder',
    },
  );

export const linkSchema = z.object({ label: text, href: url });

export const profileSchema = z.object({
  name: text,
  shortName: text,
  headline: text,
  roles: z.array(text).min(1),
  location: z.object({ city: text, region: text, country: text, timezone: text, tzLabel: text }),
  status: z.object({ label: text, detail: text, available: z.boolean() }),
  education: z.object({ degree: text, institution: text, city: text, years: text }),
  email: z.email(),
  links: z.object({ linkedin: url, linkedinHandle: text, github: url, githubHandle: text }),
  languages: z.array(text),
  siteUrl: url,
  resumePath: z.string().startsWith('/'),
  photoPath: z.string().startsWith('/'),
  hero: z.object({
    greeting: text,
    name: text,
    subheadline: text,
    body: text,
    primaryCta: text,
    secondaryCta: text,
    ticker: z.array(text),
    scrollHint: text,
    interactionHint: text,
  }),
  loader: z.object({ greetings: z.array(text).min(1), booting: text }),
  about: z.object({
    heading: text,
    paragraphs: z.array(text).min(1),
    facts: z.array(z.object({ k: text, v: text })),
    photoAlt: text,
    caption: text,
  }),
  contact: z.object({
    eyebrow: text,
    heading: text,
    accentWord: text,
    line: text,
  }),
  footer: z.object({ signoff: text, copyright: text }),
});

export const statusSchema = z.enum(['Shipped', 'In progress', 'Prototype']);

export const pipelineSchema = z.object({
  label: z.string().optional(),
  nodes: z.array(text).min(2),
});

export const projectSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: text,
  eyebrow: text,
  title: text,
  /** first half of the story, shown on the card */
  summary: text,
  /** second half, shown at the top of "How I built it" */
  detail: text,
  status: statusSchema,
  statusNote: z.string().optional(),
  tags: z.array(text).min(1),
  pipelines: z.array(pipelineSchema).min(1),
  /** one line under the pipeline diagram */
  pipelineCaption: text,
  howIBuiltIt: z.array(text).min(1),
  next: z.string().optional(),
  links: z.array(linkSchema),
  repo: z.string().optional(),
  hue: z.enum(['accent', 'ember']),
});

export const labItemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: text,
  eyebrow: text,
  oneLiner: text,
  tags: z.array(text),
  links: z.array(linkSchema),
  repo: z.string().optional(),
  soloBuild: z.boolean(),
  /** each card gets a cover that fits the project; `illustrative` marks made-up example data */
  cover: z.discriminatedUnion('kind', [
    z.object({
      kind: z.literal('beforeAfter'),
      before: text,
      after: text,
      illustrative: z.boolean(),
    }),
    z.object({
      kind: z.literal('checklist'),
      items: z.array(z.object({ step: text, detail: text })).min(2),
    }),
    z.object({
      kind: z.literal('timeline'),
      events: z.array(z.object({ t: text, label: text, ghost: z.boolean().optional() })).min(2),
      illustrative: z.boolean(),
    }),
    z.object({
      kind: z.literal('chart'),
      points: z.array(z.number()).min(4),
      decision: text,
      illustrative: z.literal(true),
    }),
    z.object({
      kind: z.literal('repoStats'),
      stats: z.array(z.object({ value: text, label: text })).min(2),
      source: text,
    }),
  ]),
});

export const milestoneSchema = z.object({
  when: text,
  type: z.enum(['EDUCATION', 'BUILD', 'HACKATHON', 'OPEN SOURCE', 'NEXT']),
  title: text,
  line: text,
  cta: linkSchema.optional(),
});

export const skillGroupSchema = z.object({
  group: text,
  items: z.array(text).min(1),
  note: z.string().optional(),
});

export const statSchema = z.object({
  /** small label above the number: which project / where it was measured */
  label: text,
  value: z.number().int().nonnegative(),
  suffix: z.string().optional(),
  /** one line: what the number means */
  meaning: text,
  /** where to read more: an in-page anchor such as #project-kural */
  href: z.string().startsWith('#'),
  linkLabel: text,
  /** where the number comes from (repo doc), for the record */
  source: text,
});

export const terminalSchema = z.object({
  fileName: text,
  code: z.array(z.string()).min(1),
  branch: text,
  language: text,
  hint: text,
  agentRun: z
    .array(z.object({ tag: z.enum(['plan', 'tool', 'act', 'verify', 'done', 'info']), text: text }))
    .min(1),
});

export const sectionsSchema = z.object({
  work: z.object({ eyebrow: text, heading: text, accentWord: text, intro: text }),
  lab: z.object({ eyebrow: text, heading: text, accentWord: text, intro: text }),
  journey: z.object({ eyebrow: text, heading: text, accentWord: text, intro: text }),
  skills: z.object({ eyebrow: text, heading: text, accentWord: text }),
});

export const githubMetaSchema = z.object({
  fetchedAt: z.string().nullable(),
  repos: z.record(
    z.string(),
    z.object({
      stars: z.number(),
      language: z.string().nullable(),
      updatedAt: z.string(),
      description: z.string().nullable(),
    }),
  ),
});
