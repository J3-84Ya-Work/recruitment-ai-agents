"use client";
import { motion } from "motion/react";

const L = [["Job description", 40], ["Job portals", 110], ["Your ATS", 180], ["Inbox & applies", 250]] as const;
const R = [["Ranked shortlist", 30], ["Screening report", 95], ["Banded applicants", 160], ["Hot-reply dashboard", 225], ["Scheduled posts", 290]] as const;

/** The deck's architecture slide, quietly animated: inputs, agent layer, outputs. */
export function AgentFlow() {
  const cx = 350, cy = 145;
  return (
    <svg viewBox="0 0 700 320" className="h-auto w-full" role="img" aria-label="Inputs flow through the AI agent layer into outputs">
      {L.map(([, y], i) => (
        <path key={i} d={`M176 ${y + 15} C 260 ${y + 15}, 260 ${cy}, ${cx - 46} ${cy}`} fill="none" stroke="var(--input)" strokeWidth="1.5" strokeDasharray="3 7" className="animate-dash" style={{ animationDelay: `${i * -0.3}s` }} />
      ))}
      {R.map(([, y], i) => (
        <path key={i} d={`M${cx + 46} ${cy} C 450 ${cy}, 450 ${y + 15}, 522 ${y + 15}`} fill="none" stroke="var(--input)" strokeWidth="1.5" strokeDasharray="3 7" className="animate-dash" style={{ animationDelay: `${i * -0.25}s` }} />
      ))}

      {L.map(([t, y], i) => (
        <motion.g key={t} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.07 }}>
          <rect x="4" y={y} width="172" height="30" rx="15" fill="var(--card)" stroke="var(--border)" />
          <text x="20" y={y + 19.5} fontSize="13.5" fill="var(--foreground)">{t}</text>
        </motion.g>
      ))}
      {R.map(([t, y], i) => (
        <motion.g key={t} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.07 }}>
          <rect x="522" y={y} width="176" height="30" rx="15" fill="var(--card)" stroke="var(--border)" />
          <text x="538" y={y + 19.5} fontSize="13.5" fill="var(--foreground)">{t}</text>
        </motion.g>
      ))}

      <motion.circle cx={cx} cy={cy} r="46" fill="none" stroke="var(--primary)" strokeWidth="1.5" animate={{ scale: [1, 1.7], opacity: [0.35, 0] }} transition={{ duration: 2.8, repeat: Infinity, ease: "easeOut" }} style={{ transformOrigin: `${cx}px ${cy}px` }} />
      <circle cx={cx} cy={cy} r="46" fill="var(--primary)" />
      <text x={cx} y={cy - 2} textAnchor="middle" fontSize="14" fontWeight="600" fill="var(--primary-foreground)">AI agent</text>
      <text x={cx} y={cy + 14} textAnchor="middle" fontSize="14" fontWeight="600" fill="var(--primary-foreground)">layer</text>
    </svg>
  );
}
