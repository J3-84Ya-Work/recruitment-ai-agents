import { cn, hash, initials } from "@/lib/utils";

/** Monogram on a soft tint of one chart token, picked from the name. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  const c = `var(--chart-${(hash(name) % 5) + 1})`;
  return (
    <span
      data-slot="avatar"
      className={cn("inline-grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold", className)}
      style={{ background: `color-mix(in oklab, ${c} 14%, white)`, color: `color-mix(in oklab, ${c} 70%, black)` }}
    >
      {initials(name)}
    </span>
  );
}
