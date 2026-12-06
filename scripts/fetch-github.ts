/**
 * Build-time GitHub metadata fetch → src/content/github.generated.json.
 * Never fails the build: on any error the committed JSON is kept as-is.
 * Uses GITHUB_TOKEN if present (server-side only; never shipped to the client).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { projects } from '../src/content/projects';
import { lab } from '../src/content/lab';

const out = fileURLToPath(new URL('../src/content/github.generated.json', import.meta.url));
const repos = [...projects, ...lab].map((p) => p.repo).filter((r): r is string => Boolean(r));

interface ApiRepo {
  stargazers_count: number;
  language: string | null;
  pushed_at: string;
  description: string | null;
}

async function main() {
  if (process.env.SKIP_GITHUB_FETCH) {
    console.log('[fetch-github] skipped (SKIP_GITHUB_FETCH set)');
    return;
  }
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'portfolio-build',
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const previous = JSON.parse(readFileSync(out, 'utf8'));
  const result: Record<
    string,
    { stars: number; language: string | null; updatedAt: string; description: string | null }
  > = { ...previous.repos };
  let ok = 0;
  for (const repo of repos) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 6000);
      const res = await fetch(`https://api.github.com/repos/${repo}`, {
        headers,
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const d = (await res.json()) as ApiRepo;
      result[repo] = {
        stars: d.stargazers_count,
        language: d.language,
        updatedAt: d.pushed_at,
        description: d.description,
      };
      ok++;
    } catch (e) {
      console.warn(`[fetch-github] ${repo}: ${(e as Error).message} — keeping committed data`);
    }
  }
  if (ok > 0) {
    writeFileSync(
      out,
      JSON.stringify({ fetchedAt: new Date().toISOString(), repos: result }, null, 2) + '\n',
    );
  }
  console.log(`[fetch-github] ${ok}/${repos.length} repos refreshed`);
}

main().catch((e) => console.warn('[fetch-github] failed, keeping committed JSON:', e));
