"use client";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface TabItem<T extends string> { value: T; label: string; count?: number; icon?: React.ReactNode }

/** Segmented control: gray track, white thumb that glides to the selection. `id` keeps thumbs of different rows apart. */
export function FilterTabs<T extends string>({ id, value, onChange, items, className, grow = false }: { id: string; value: T; onChange: (v: T) => void; items: TabItem<T>[]; className?: string; grow?: boolean }) {
  return (
    <div role="tablist" className={cn("inline-flex rounded-[10px] bg-secondary p-0.5", grow && "flex w-full", className)}>
      {items.map((it) => {
        const on = it.value === value;
        return (
          <button key={it.value} role="tab" aria-selected={on} onClick={() => onChange(it.value)} className={cn("relative flex min-h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3.5 py-1 text-[13px] font-medium whitespace-nowrap transition-colors", grow && "flex-1", on ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>
            {on && <motion.span layoutId={`${id}-thumb`} className="absolute inset-0 rounded-lg bg-card shadow-[0_1px_3px_rgb(0_0_0/0.12),0_0_0_0.5px_rgb(0_0_0/0.04)]" transition={{ type: "spring", damping: 32, stiffness: 420 }} />}
            <span className="relative flex items-center gap-1.5 [&_svg]:size-3.5">{it.icon}{it.label}{it.count !== undefined && <span className="num text-xs font-normal text-muted-foreground">{it.count}</span>}</span>
          </button>
        );
      })}
    </div>
  );
}
