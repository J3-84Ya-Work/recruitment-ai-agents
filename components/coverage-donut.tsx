"use client";
import { Pie, PieChart, Cell } from "recharts";
import { CountUp } from "./count-up";

const SLICES = [["covered", "var(--success)"], ["partial", "var(--warning)"], ["uncovered", "var(--destructive)"]] as const;

export function CoverageDonut({ data }: { data: Record<"covered" | "partial" | "uncovered", number> }) {
  const total = data.covered + data.partial + data.uncovered;
  return (
    <div className="relative size-40 shrink-0">
      <PieChart width={160} height={160}>
        <Pie data={SLICES.map(([k]) => ({ name: k, value: data[k] }))} dataKey="value" innerRadius={62} outerRadius={74} paddingAngle={3} startAngle={90} endAngle={-270} stroke="none" cornerRadius={6} animationDuration={800}>
          {SLICES.map(([k, c]) => <Cell key={k} fill={c} />)}
        </Pie>
      </PieChart>
      <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
        <div><div className="text-[32px] leading-none font-semibold tracking-[-0.02em]"><CountUp to={Math.round((data.covered / total) * 100)} suffix="%" /></div><div className="mt-1 text-xs text-muted-foreground">covered today</div></div>
      </div>
    </div>
  );
}
