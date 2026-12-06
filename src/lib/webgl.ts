/** Feature-detect WebGL. `?nowebgl` forces the fallback for testing. */
export function hasWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  if (new URLSearchParams(location.search).has('nowebgl')) return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Rough low-power heuristic: small screen, few cores or little memory. */
export function isLowPower(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return (
    window.matchMedia('(max-width: 767px)').matches ||
    (nav.hardwareConcurrency ?? 8) <= 4 ||
    (nav.deviceMemory ?? 8) <= 4
  );
}
