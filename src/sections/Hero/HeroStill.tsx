import { useUI } from '@/store/ui';

/** Static, pre-rendered still of the lab — used for reduced motion and no-WebGL. */
export function HeroStill() {
  const theme = useUI((s) => s.theme);
  return (
    <img
      src={`/images/hero-still-${theme}.webp`}
      alt="A stylised 3D command desk at night: a curved terminal monitor showing santheesh.agent.ts, a small robot arm, a server tower with blinking lights, a coffee mug and a Tamil sticky note."
      width={1920}
      height={1080}
      className="h-full w-full object-cover object-[70%_50%]"
      decoding="async"
      fetchPriority="high"
    />
  );
}
