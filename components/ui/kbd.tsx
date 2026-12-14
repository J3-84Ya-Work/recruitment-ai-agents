import { cn } from "@/lib/utils";

/** Key cap. Keeps keyboard hints identical everywhere. */
export const Kbd = ({ className, ...p }: React.ComponentProps<"kbd">) => (
  <kbd className={cn("inline-grid h-5 min-w-5 place-items-center rounded-[5px] bg-foreground/6 px-1.5 text-[11px] font-medium text-muted-foreground", className)} {...p} />
);
