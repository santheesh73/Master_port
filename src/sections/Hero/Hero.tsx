import { useEffect } from 'react';
import { useUI } from '@/store/ui';

export function Hero() {
  const ready = useUI((s) => s.setSceneReady);
  useEffect(() => ready(), [ready]);
  return <section id="home" data-nav="home" className="min-h-screen" />;
}
