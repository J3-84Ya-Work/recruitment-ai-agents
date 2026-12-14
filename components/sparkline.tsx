"use client";
import { Area, AreaChart } from "recharts";
import { useId } from "react";

export function Sparkline({ data, color = "var(--primary)", w = 104, h = 36 }: { data: number[]; color?: string; w?: number; h?: number }) {
  const id = useId();
  return (
    <AreaChart width={w} height={h} data={data.map((v, i) => ({ i, v }))} margin={{ top: 4, right: 3, bottom: 2, left: 3 }} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0.14} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} fill={`url(#${id})`} dot={false} isAnimationActive animationDuration={1000} />
    </AreaChart>
  );
}
