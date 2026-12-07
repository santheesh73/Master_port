import { useEffect, useRef } from 'react';
import { useUI } from '@/store/ui';

/** Small floating label naming what a click on the hovered 3D prop will do. Follows the pointer. */
export function SceneLabel() {
  const label = useUI((s) => s.sceneLabel);
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (el.current)
        el.current.style.transform = `translate(${e.clientX + 18}px, ${e.clientY + 18}px)`;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);
  return (
    <div
      ref={el}
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-50 transition-opacity duration-200 ${label ? 'opacity-100' : 'opacity-0'}`}
    >
      <span className="block whitespace-nowrap rounded-full border border-line bg-surface/90 px-2.5 py-1 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-ink shadow-lg backdrop-blur-md">
        {label}
      </span>
    </div>
  );
}
