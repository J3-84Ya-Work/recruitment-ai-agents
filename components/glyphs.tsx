import type { ComponentType } from "react";

/**
 * Hand-drawn glyph set for the product: one 24px grid, 1.6 stroke, round caps.
 * Each agent has its own mark; the rest of the app borrows the same drawing rules.
 */
export type Glyph = ComponentType<{ className?: string }>;

const G = (paths: React.ReactNode): Glyph => function GlyphIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {paths}
    </svg>
  );
};

export const GLYPH = {
  /** Three squares and one circle: the agent among the team. */
  home: G(<><rect x="3.5" y="3.5" width="7" height="7" rx="2" /><rect x="13.5" y="3.5" width="7" height="7" rx="2" /><rect x="3.5" y="13.5" width="7" height="7" rx="2" /><circle cx="17" cy="17" r="3.5" fill="currentColor" stroke="none" /></>),
  /** A list whose last line is still dashed: unmet demand. */
  demand: G(<><circle cx="5.5" cy="7" r="1.3" /><path d="M10 7h10" /><circle cx="5.5" cy="12" r="1.3" /><path d="M10 12h10" /><circle cx="5.5" cy="17" r="1.3" /><path d="M10 17h4" strokeDasharray="0.1 3.2" /></>),
  sourcing: G(<><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 20.5 20.5" /><circle cx="10.5" cy="10.5" r="1.4" fill="currentColor" stroke="none" /></>),
  screening: G(<><rect x="3" y="5" width="18" height="14" rx="3.5" /><path d="m8.5 12.2 2.4 2.4 4.6-4.9" /></>),
  triage: G(<><path d="M4 7h16" /><path d="M7 12h10" /><path d="M10 17h4" /></>),
  assistant: G(<><path d="M4 7a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3.5a3 3 0 0 1-3 3H9.5L6 16.5v-3H7a3 3 0 0 1-3-3z" /><path d="M16.5 9H17a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3v2.5L14 18h-3a3 3 0 0 1-1.7-.5" /></>),
  social: G(<><rect x="4" y="4" width="16" height="16" rx="4.5" /><circle cx="9.2" cy="9.4" r="1.4" /><path d="m4.8 16.5 4.4-3.8 3.4 2.8 2.9-2.4 3.7 3" /></>),
  system: G(<><rect x="3" y="8.5" width="11" height="7" rx="3.5" /><rect x="10" y="8.5" width="11" height="7" rx="3.5" /></>),
} satisfies Record<string, Glyph>;

export type GlyphName = keyof typeof GLYPH;
