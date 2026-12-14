"use client";
import { motion } from "motion/react";
import { rng } from "@/lib/utils";

const ROLES = [".NET", "Java", "Data", "Front-end", "DevOps", "QA"];
const WEEKS = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];
const r = rng(5);
// share of client demand left uncovered, 0..1
const DATA = ROLES.map((_, i) => WEEKS.map((_, w) => Math.min(1, Math.max(0.05, 0.5 + Math.sin(w * 0.8 + i) * 0.3 + (r() - 0.5) * 0.35 - w * 0.025))));

export function Heatmap() {
  return (
    <div>
      <div className="grid grid-cols-[64px_repeat(8,1fr)] gap-1.5 text-xs text-muted-foreground">
        <span />
        {WEEKS.map((w) => <span key={w} className="text-center">{w}</span>)}
        {DATA.map((row, i) => (
          <div key={ROLES[i]} className="contents">
            <span className="self-center pr-2 text-right">{ROLES[i]}</span>
            {row.map((v, w) => (
              <motion.div
                key={w}
                initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 + (i + w) * 0.025 }}
                title={`${ROLES[i]}, ${WEEKS[w]}: ${Math.round(v * 100)}% of demand uncovered`}
                className="aspect-[1.5] rounded-md"
                style={{ background: `color-mix(in oklab, var(--primary) ${Math.round(v * 100)}%, var(--secondary))` }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
        <span>Covered</span>
        <span className="h-1.5 w-28 rounded-full bg-gradient-to-r from-secondary to-primary" />
        <span>Uncovered demand</span>
      </div>
    </div>
  );
}
