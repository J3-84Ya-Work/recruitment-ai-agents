"use client";
import { AnimatePresence, motion } from "motion/react";
import type { AuditEvent } from "@/lib/store";

export function ActivityFeed({ events, limit = 7 }: { events: AuditEvent[]; limit?: number }) {
  return (
    <ul className="overflow-hidden px-3 pb-3">
      <AnimatePresence initial={false}>
        {events.slice(0, limit).map((e) => (
          <motion.li key={e.id} layout initial={{ opacity: 0, y: -12, height: 0 }} animate={{ opacity: 1, y: 0, height: "auto" }} exit={{ opacity: 0 }} transition={{ type: "spring", damping: 28, stiffness: 320 }} className="flex items-baseline gap-3 rounded-lg px-3 py-2 text-[13px]">
            <span className="num w-10 shrink-0 text-xs text-muted-foreground">{e.time}</span>
            <span className="w-16 shrink-0 text-xs font-medium text-primary">{e.agent}</span>
            <span className="flex-1 leading-snug">{e.text}</span>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
