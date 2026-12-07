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
  if (!lenis) {
    el.scrollIntoView({ behavior: opts.immediate ? 'auto' : 'smooth' });
  } else {
    // Lazy sections above the target can still grow the page mid-flight, so when the scroll
    // completes, re-aim until the target really sits at the top (bounded retries).
    const l = lenis;
    // honour CSS scroll-margin-top so headings clear the fixed top bar
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    const go = (tries: number, first: boolean) =>
      l.scrollTo(el, {
        offset: -margin,
        duration: opts.immediate ? 0 : first ? 1.4 : 0.6,
        immediate: opts.immediate,
        force: true,
        onComplete: () => {
          if (tries > 0 && Math.abs(el.getBoundingClientRect().top - margin) > 4)
            go(tries - 1, false);
        },
      });
    go(3, true);
  }
  // move keyboard focus for screen readers / keyboard users
  const focusTarget = el.querySelector<HTMLElement>('h2, h1') ?? el;
  focusTarget.setAttribute('tabindex', '-1');
  focusTarget.focus({ preventScroll: true });
}

export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.4 });
  else window.scrollTo({ top: y, behavior: 'smooth' });
}
