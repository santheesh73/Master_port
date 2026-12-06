import type { ReactNode } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { MotionConfig } from 'motion/react';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <HelmetProvider>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </HelmetProvider>
  );
}
