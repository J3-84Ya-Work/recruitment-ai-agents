"use client";
import { motion } from "motion/react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Stat } from "./stat";
import { CountUp } from "./count-up";
import { Sparkline } from "./sparkline";

export function KpiCard({ label, to, suffix = "", note, delta, down = false, data, delay = 0 }: { label: string; to: number; suffix?: string; note: string; delta: string; down?: boolean; data: number[]; delay?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
      <Card className="p-6">
        <Stat label={label} valueClass="text-[36px]"><CountUp to={to} suffix={suffix} /></Stat>
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1 text-[13px] font-medium text-success">{down ? <ArrowDownRight className="size-3.5" /> : <ArrowUpRight className="size-3.5" />}{delta}</div>
          <Sparkline data={data} />
        </div>
        <div className="mt-1 text-xs text-muted-foreground">{note}</div>
      </Card>
    </motion.div>
  );
}
