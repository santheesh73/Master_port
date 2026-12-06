import { Helmet } from 'react-helmet-async';
import { Signature } from '@/components/ui/Signature';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export function NotFound() {
  const path = location.pathname;
  return (
    <main id="main" className="kolam-bg grid min-h-screen place-items-center px-6">
      <Helmet>
        <title>404 · command not found · Santheesh S</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="absolute right-6 top-6">
        <ThemeToggle />
      </div>
      <div className="panel w-full max-w-xl overflow-hidden">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3" aria-hidden="true">
          <span className="h-3 w-3 rounded-full bg-ember" />
          <span className="h-3 w-3 rounded-full bg-muted/50" />
          <span className="h-3 w-3 rounded-full bg-accent" />
          <span className="ml-3 font-mono text-xs text-muted">zsh — 404</span>
        </div>
        <div className="space-y-2 p-6 font-mono text-sm">
          <p className="text-muted">
            <span className="text-accent-ink">santheesh@lab</span> ~ % cd {path}
          </p>
          <h1 className="text-ink">
            zsh: command not found: <span className="text-ember-ink">{path}</span>
          </h1>
          <p className="text-muted">This page does not exist — or it is still being built.</p>
          <p className="pt-4">
            <a href="/" className="btn-primary">
              cd ~ <span aria-hidden="true">→</span> home
            </a>
          </p>
        </div>
      </div>
      <Signature className="absolute bottom-8 h-10 text-muted" draw={false} />
    </main>
  );
}
