/** Three nodes joined to one: many sources, one shortlist. Flat maroon tile. */
export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
      <rect width="32" height="32" rx="9" fill="var(--primary)" />
      <path d="M16 9v5M16 14l-5.5 6M16 14l5.5 6" stroke="var(--primary-foreground)" strokeWidth="1.6" strokeLinecap="round" opacity=".8" />
      <g fill="var(--primary-foreground)">
        <circle cx="16" cy="8.5" r="2.6" />
        <circle cx="10" cy="21" r="2.4" />
        <circle cx="22" cy="21" r="2.4" />
      </g>
    </svg>
  );
}
