import { cn } from "@/lib/utils";

/** Generated post artwork: token-coloured shapes + a title. Stands in for AI-generated images. */
export function PostArt({ title, tint, variant = 0, className }: { title: string; tint: number; variant?: number; className?: string }) {
  const a = `var(--chart-${tint})`, b = `var(--chart-${(tint % 5) + 1})`, c = `var(--chart-${((tint + 1) % 5) + 1})`;
  const shapes = [
    <g key="0"><circle cx="500" cy="60" r="150" fill={c} opacity=".5" /><circle cx="80" cy="300" r="170" fill={b} opacity=".55" /></g>,
    <g key="1"><rect x="380" y="-40" width="260" height="260" rx="60" transform="rotate(25 500 90)" fill={c} opacity=".45" /><circle cx="60" cy="280" r="120" fill={b} opacity=".6" /></g>,
    <g key="2">{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={470} cy={160} r={40 + i * 36} fill="none" stroke="var(--primary-foreground)" strokeOpacity={0.4 - i * 0.07} strokeWidth="2" />)}<circle cx="60" cy="40" r="90" fill={c} opacity=".45" /></g>,
    <g key="3"><path d="M0 250 Q150 150 300 230 T600 190 V315 H0Z" fill={c} opacity=".5" /><path d="M0 290 Q200 210 400 280 T600 260 V315 H0Z" fill={b} opacity=".65" /></g>,
  ];
  return (
    <div className={cn("relative aspect-[1.91] w-full overflow-hidden", className)}>
      <svg viewBox="0 0 600 315" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <defs><linearGradient id={`pa${tint}${variant}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={a} /><stop offset="1" stopColor="var(--primary)" /></linearGradient></defs>
        <rect width="600" height="315" fill={`url(#pa${tint}${variant})`} />
        {shapes[variant % 4]}
      </svg>
      <div className="absolute inset-0 flex flex-col justify-end p-[6%] text-primary-foreground">
        <div className="mb-1.5 text-[11px] font-medium opacity-80">Your Company</div>
        <div className="max-w-[78%] text-[clamp(18px,3.4vw,28px)] leading-[1.1] font-semibold tracking-[-0.02em]">{title}</div>
      </div>
    </div>
  );
}
