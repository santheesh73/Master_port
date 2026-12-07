import { journey, profile, projects, skills } from '@/content';

export type DossierPage =
  | { kind: 'cover' }
  | { kind: 'about' }
  | { kind: 'project'; index: number }
  | { kind: 'journey' }
  | { kind: 'skills' }
  | { kind: 'pdfInfo' }
  | { kind: 'pdf' };

/** Every page comes from the content files; the PDF is always the last spread. */
export function dossierPages(): DossierPage[] {
  const pages: DossierPage[] = [
    { kind: 'cover' },
    { kind: 'about' },
    ...projects.map((_, index) => ({ kind: 'project' as const, index })),
    { kind: 'journey' },
    { kind: 'skills' },
  ];
  // keep the PDF spread on a left/right pair
  if (pages.length % 2) pages.push({ kind: 'skills' });
  pages.push({ kind: 'pdfInfo' }, { kind: 'pdf' });
  return pages;
}

export function pageTitle(p: DossierPage): string {
  switch (p.kind) {
    case 'cover':
      return 'Cover';
    case 'about':
      return 'About';
    case 'project':
      return projects[p.index]!.name;
    case 'journey':
      return 'Journey';
    case 'skills':
      return 'Skills';
    case 'pdfInfo':
      return 'Résumé';
    case 'pdf':
      return 'Résumé PDF';
  }
}

export const dossierFacts = { profile, projects, journey, skills };
