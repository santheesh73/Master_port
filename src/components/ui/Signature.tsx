import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * Hand-drawn monoline "Santheesh" signature, authored as raw SVG paths (not a font).
 * Draws itself once with stroke-dashoffset.
 */
const BODY =
  'M10 66 C18 74 40 68 38 54 C36 42 14 44 16 30 C18 18 38 16 44 26 ' +
  'M62 44 C56 38 46 42 46 52 C46 62 58 60 62 50 L62 44 C62 54 62 60 68 60 ' +
  'C70 54 71 46 72 42 L72 60 C72 48 76 42 80 42 C85 42 86 48 86 54 C86 58 88 61 92 60 ' +
  'C96 56 98 40 99 20 C98 34 97 52 100 58 C102 61 106 60 108 56 ' +
  'C110 44 116 22 114 16 C112 12 108 18 108 26 L106 60 C108 48 112 42 117 42 C122 42 123 48 123 54 C123 58 125 61 129 60 ' +
  'C136 58 142 52 140 46 C138 41 130 43 131 51 C132 59 140 61 147 58 ' +
  'C154 56 160 50 158 45 C156 41 148 43 149 51 C150 59 158 61 165 58 ' +
  'C168 54 171 46 172 42 C176 46 180 52 176 58 C173 61 168 60 167 58 M176 58 C180 60 184 59 186 56 ' +
  'C188 44 194 22 192 16 C190 12 186 18 186 26 L184 60 C186 48 190 42 195 42 C200 42 201 48 201 54 C201 60 206 62 214 58 ' +
  'C232 50 252 47 284 45';
const CROSS = 'M90 33 C96 31 103 30 110 30';

export function Signature({ className = '', draw = true }: { className?: string; draw?: boolean }) {
  const reduced = useReducedMotion();
  const anim = draw && !reduced;
  return (
    <svg
      viewBox="0 0 292 80"
      className={className}
      role="img"
      aria-label="Santheesh — signature"
      fill="none"
    >
      <path
        d={BODY}
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        style={
          anim
            ? {
                strokeDasharray: 1,
                strokeDashoffset: 1,
                animation: 'sig-draw 2.4s 0.3s cubic-bezier(.6,.1,.2,1) forwards',
              }
            : undefined
        }
      />
      <path
        d={CROSS}
        stroke="rgb(var(--accent))"
        strokeWidth="3.2"
        strokeLinecap="round"
        pathLength={1}
        style={
          anim
            ? {
                strokeDasharray: 1,
                strokeDashoffset: 1,
                animation: 'sig-draw 0.4s 2.6s ease-out forwards',
              }
            : undefined
        }
      />
    </svg>
  );
}
