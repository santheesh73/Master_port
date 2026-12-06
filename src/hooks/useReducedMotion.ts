import { useMediaQuery } from './useMediaQuery';

/** True when the visitor prefers reduced motion. Also forced by `?still` for testing. */
export function useReducedMotion(): boolean {
  const media = useMediaQuery('(prefers-reduced-motion: reduce)');
  return (
    media || (typeof location !== 'undefined' && new URLSearchParams(location.search).has('still'))
  );
}
