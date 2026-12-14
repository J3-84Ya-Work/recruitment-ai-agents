"use client";
import { motion } from "motion/react";

/** Score → status colour. Tokens only. */
export const scoreVar = (v: number) => (v >= 85 ? "var(--success)" : v >= 65 ? "var(--info)" : v >= 50 ? "var(--warning)" : "var(--destructive)");

export function ScoreRing({ value, size = 44, stroke = 3.5 }: { value: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--secondary)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={scoreVar(value)} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - value / 100) }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <span className="num absolute font-semibold tracking-tight" style={{ fontSize: size * 0.3 }}>{value}</span>
    </div>
  );
}
