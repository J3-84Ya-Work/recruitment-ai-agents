"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, ChevronRight, Play } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge, Dot } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { KpiCard } from "@/components/kpi-card";
import { StatusBadge } from "@/components/status-badge";
import { ActivityFeed } from "@/components/activity-feed";
import { AgentFlow } from "@/components/agent-flow";
import { Heatmap } from "@/components/heatmap";
import { PreparedBy } from "@/components/built-by";
import { NAV } from "@/components/nav-items";
import { AGENTS, REQUIREMENTS } from "@/lib/data";
import { runSourcing } from "@/lib/sim";
import { useApp } from "@/lib/store";

const KPIS = [
  { label: "Requirements covered", to: 71, suffix: "%", note: "from 48% before agents", delta: "+23 pts", data: [48, 51, 55, 58, 62, 66, 69, 71] },
  { label: "Time to shortlist", to: 11, suffix: " min", note: "was about 3.5 hours", delta: "-95%", down: true, data: [210, 190, 120, 60, 30, 18, 14, 11] },
  { label: "Profile credits saved", to: 186, note: "opened from your ATS instead", delta: "+41 this week", data: [20, 34, 61, 80, 112, 140, 165, 186] },
  { label: "Recruiter hours saved", to: 64, suffix: " h", note: "this week, across 9 recruiters", delta: "+18 h", data: [8, 14, 22, 30, 41, 49, 57, 64] },
];

const AGENT_STATE: Record<string, [string, "primary" | "success" | "warning"]> = {
  sourcing: ["Searching Dice for Data Engineer (AWS)", "primary"],
  screening: ["11 of 18 candidates have replied", "success"],
  triage: ["40 applies scored, 6 to approach", "success"],
  assistant: ["Covering off-hours, 2 hot replies", "warning"],
  social: ["1 draft waiting for your approval", "warning"],
};

const LIVE = [
  ["Sourcing", "Monster search finished for Atlas Bank · 17 new profiles"],
  ["Triage", "New application from a Dice post scored 91 for Senior .NET Developer"],
  ["Assistant", "Replied to a website chat about remote roles"],
  ["Screening", "A candidate answered 4 of 4 screening questions"],
  ["Sourcing", "6 profiles opened from your ATS, 6 portal credits saved"],
  ["Social", "Post published: Interview prep tip"],
];

export default function Dashboard() {
  const router = useRouter();
  const audit = useApp((s) => s.audit);
  const setJd = useApp((s) => s.setJd);
  const todo = REQUIREMENTS.filter((r) => r.coverage !== "covered");

  useEffect(() => {
    let i = 0;
    const t = setInterval(() => {
      if (i >= LIVE.length) return clearInterval(t);
      useApp.getState().log(LIVE[i][0], LIVE[i][1]);
      i++;
    }, 6500);
    return () => clearInterval(t);
  }, []);

  const demo = () => { setJd("dotnet"); router.push("/sourcing"); runSourcing(); };
  const assign = (jdId: string) => { setJd(jdId); router.push("/sourcing"); };

  return (
    <div className="space-y-10">
      <Card>
        <div className="grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-[1fr_1.1fr]">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
            <h1 className="text-[40px] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-[52px]">
              Cover every requirement.
              <span className="block text-muted-foreground/80">Automatically.</span>
            </h1>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-muted-foreground">
              Five AI agents do the legwork across Dice, Monster, your ATS and your inbox. Recruiters keep the conversations and make the calls.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" onClick={demo}><Play /> Run a live demo</Button>
              <Button size="lg" variant="secondary" onClick={() => router.push("/requirements")}>See uncovered demand <ArrowRight /></Button>
            </div>
            <div className="mt-10"><PreparedBy /></div>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.1 }}>
            <AgentFlow />
          </motion.div>
        </div>
      </Card>

      <section>
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 className="text-[19px] font-semibold tracking-[-0.015em]">Pilot scorecard</h2>
          <span className="text-xs text-muted-foreground">Illustrative targets. Replaced with real numbers after the pilot.</span>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {KPIS.map((k, i) => <KpiCard key={k.label} {...k} delay={0.1 + i * 0.06} />)}
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader title="Uncovered demand today" action={<Link href="/requirements" className="text-[13px] font-medium text-primary hover:underline">All requirements</Link>} />
          <Table>
            <TableBody>
              {todo.slice(0, 5).map((r) => (
                <TableRow key={r.id} className="group">
                  <TableCell className="w-8 pl-6"><Dot tone={r.priority === "high" ? "destructive" : "warning"} pulse={r.priority === "high"} /></TableCell>
                  <TableCell>
                    <div className="font-medium">{r.title}</div>
                    <div className="text-xs text-muted-foreground">{r.client} · {r.location} · {r.openings} open · {r.posted}</div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell"><StatusBadge status={r.coverage} /></TableCell>
                  <TableCell className="pr-4 text-right">
                    <Button size="sm" variant="ghost" className="opacity-70 group-hover:opacity-100" onClick={() => assign(r.jdId!)}>Assign agent <ArrowRight /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        <Card>
          <CardHeader title="Agent fleet" />
          <ul className="px-3 pb-3">
            {AGENTS.map((a) => {
              const [text, tone] = AGENT_STATE[a.id];
              const Icon = NAV.find((n) => n.href === a.href)!.icon;
              return (
                <li key={a.id}>
                  <Link href={a.href} className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-accent/60">
                    <span className="grid size-10 place-items-center rounded-[11px] bg-secondary text-foreground"><Icon className="size-5" /></span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium">{a.name}</div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground"><Dot tone={tone} /><span className="truncate">{text}</span></div>
                    </div>
                    <ChevronRight className="size-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader title="Agent activity" action={<span className="flex items-center gap-2 text-xs text-muted-foreground"><Dot tone="success" pulse /> Live</span>} />
          <ActivityFeed events={audit} />
        </Card>
        <Card>
          <CardHeader title="Demand vs coverage by role" action={<Badge variant="outline">Preview · month 3</Badge>} />
          <div className="px-6 pb-6"><Heatmap /></div>
        </Card>
      </section>
    </div>
  );
}
