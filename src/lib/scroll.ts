import type Lenis from 'lenis';

let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => {
  lenis = l;
};
export const getLenis = () => lenis;

/** Smooth-scroll to an element id or "#id". Falls back to native scrolling. */
export function scrollToId(id: string, opts: { immediate?: boolean } = {}) {
  const el = document.getElementById(id.replace(/^#/, ''));
  if (!el) return;
  if (lenis)
    lenis.scrollTo(el, {
      offset: 0,
      duration: opts.immediate ? 0 : 1.4,
      immediate: opts.immediate,
    });
  else el.scrollIntoView({ behavior: opts.immediate ? 'auto' : 'smooth' });
  // move keyboard focus for screen readers / keyboard users
  const focusTarget = el.querySelector<HTMLElement>('h2, h1') ?? el;
  focusTarget.setAttribute('tabindex', '-1');
  focusTarget.focus({ preventScroll: true });
}

export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.4 });
  else window.scrollTo({ top: y, behavior: 'smooth' });
}
