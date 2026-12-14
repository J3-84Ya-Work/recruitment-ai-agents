import { cn } from "@/lib/utils";

/** Label over a large number. The one way figures are shown on every screen. */
export function Stat({ label, children, valueClass, className }: { label: string; children: React.ReactNode; valueClass?: string; className?: string }) {
  return (
    <div className={className}>
      <div className="text-[13px] text-muted-foreground">{label}</div>
      <div className={cn("num mt-1 text-[28px] leading-none font-semibold tracking-[-0.02em]", valueClass)}>{children}</div>
    </div>
  );
}
