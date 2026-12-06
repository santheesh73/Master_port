import { useState, type FormEvent } from 'react';
import { profile } from '@/content';
import { play } from '@/lib/sound';

type Status = 'idle' | 'sending' | 'sent' | 'error';
interface Errors {
  name?: string;
  email?: string;
  message?: string;
}

export function validate(v: { name: string; email: string; message: string }): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = 'Tell me your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = 'That email looks off.';
  if (v.message.trim().length < 10) e.message = 'A sentence or two, please (10+ characters).';
  return e;
}

export function mailtoHref(v: { name: string; email: string; message: string }) {
  const subject = encodeURIComponent(`Hello from ${v.name.trim() || 'your portfolio'}`);
  const body = encodeURIComponent(`${v.message.trim()}\n\n— ${v.name.trim()} (${v.email.trim()})`);
  return `mailto:${profile.email}?subject=${subject}&body=${body}`;
}

const field =
  'w-full rounded-xl border border-line bg-bg px-4 py-3 text-ink placeholder:text-muted/80 focus:border-accent focus:outline-none focus-visible:outline-none';

export function ContactForm() {
  const endpoint = import.meta.env.VITE_FORM_ENDPOINT?.trim();
  const [v, setV] = useState({ name: '', email: '', message: '', company: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('idle');

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(v);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (v.company) {
      // honeypot filled → silently pretend success
      setStatus('sent');
      return;
    }
    if (!endpoint) {
      window.location.href = mailtoHref(v);
      setStatus('sent');
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: v.name,
          email: v.email,
          message: v.message,
          subject: `Portfolio message from ${v.name}`,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus('sent');
      play('success');
      setV({ name: '', email: '', message: '', company: '' });
    } catch {
      setStatus('error');
    }
  };

  const set =
    (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setV({ ...v, [k]: e.target.value });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="panel space-y-4 p-6 md:p-8"
      aria-labelledby="form-title"
    >
      <div className="flex items-center justify-between">
        <h3 id="form-title" className="font-display text-xl font-extrabold text-ink">
          Or leave a message
        </h3>
        <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted">
          {endpoint ? 'goes to my inbox' : 'opens your mail app'}
        </span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block font-mono text-[0.68rem] uppercase tracking-[0.16em] text-muted">
            Name
          </span>
          <input
            name="name"
            autoComplete="name"
            value={v.name}
            onChange={set('name')}
            className={field}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'err-name' : undefined}
          />
          {errors.name && (
            <span id="err-name" className="mt-1 block text-xs text-ember-ink">
              {errors.name}
            </span>
          )}
        </label>
        <label className="block">
          <span className="mb-1.5 block font-mono text-[0.68rem] uppercase tracking-[0.16em] text-muted">
            Email
          </span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            value={v.email}
            onChange={set('email')}
            className={field}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'err-email' : undefined}
          />
          {errors.email && (
            <span id="err-email" className="mt-1 block text-xs text-ember-ink">
              {errors.email}
            </span>
          )}
        </label>
      </div>
      <label className="block">
        <span className="mb-1.5 block font-mono text-[0.68rem] uppercase tracking-[0.16em] text-muted">
          Message
        </span>
        <textarea
          name="message"
          rows={4}
          value={v.message}
          onChange={set('message')}
          className={`${field} resize-y`}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'err-message' : undefined}
        />
        {errors.message && (
          <span id="err-message" className="mt-1 block text-xs text-ember-ink">
            {errors.message}
          </span>
        )}
      </label>
      {/* honeypot: hidden from people, tempting for bots */}
      <label className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        Company
        <input
          name="company"
          tabIndex={-1}
          autoComplete="off"
          value={v.company}
          onChange={set('company')}
        />
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="btn-primary disabled:opacity-60"
          disabled={status === 'sending'}
        >
          {status === 'sending' ? 'Sending…' : 'Send'} <span aria-hidden="true">→</span>
        </button>
        <p role="status" aria-live="polite" className="font-mono text-xs">
          {status === 'sent' && (
            <span className="text-accent-ink">
              ✓{' '}
              {endpoint
                ? 'Sent. I’ll reply within a day or two.'
                : 'Your mail app should be open now.'}
            </span>
          )}
          {status === 'error' && (
            <span className="text-ember-ink">
              Couldn’t send.{' '}
              <a className="underline" href={mailtoHref(v)}>
                Email me directly
              </a>
              .
            </span>
          )}
        </p>
      </div>
    </form>
  );
}
