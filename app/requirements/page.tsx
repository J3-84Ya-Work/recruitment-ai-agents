"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { toast } from "sonner";
import { ArrowRight, ClipboardList, Play, RefreshCw, Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dot } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { FilterTabs } from "@/components/filter-tabs";
import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/status-badge";
import { CoverageDonut } from "@/components/coverage-donut";
import { CountUp } from "@/components/count-up";
import { Stat } from "@/components/stat";
import { REQUIREMENTS, type Requirement } from "@/lib/data";
import { runSourcing } from "@/lib/sim";
import { useApp } from "@/lib/store";

type Filter = "all" | Requirement["coverage"];
const MRow = motion.create(TableRow);

export default function Requirements() {
  const router = useRouter();
  const setJd = useApp((s) => s.setJd);
  const [f, setF] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const rows = useMemo(() => REQUIREMENTS.filter((r) => (f === "all" || r.coverage === f) && `${r.title} ${r.client}`.toLowerCase().includes(q.toLowerCase())), [f, q]);
  const counts = { uncovered: 0, partial: 0, covered: 0 } as Record<Requirement["coverage"], number>;
  REQUIREMENTS.forEach((r) => counts[r.coverage]++);
  const openings = REQUIREMENTS.filter((r) => r.coverage !== "covered").reduce((a, r) => a + r.openings, 0);

  const go = (r: Requirement, run: boolean) => {
    setJd(r.jdId!);
    router.push("/sourcing");
    if (run) runSourcing();
  };

  return (
    <>
      <PageHeader
        title="Requirements"
        description="What your clients need and where coverage is thin. Hand any gap to the sourcing agent in one click."
        actions={<Button variant="outline" onClick={() => toast("Portals sync every 15 minutes. Last sync: just now.")}><RefreshCw /> Sync client portals</Button>}
      />

      <Card className="mb-6">
        <div className="flex flex-wrap items-center gap-10 p-8">
          <CoverageDonut data={counts} />
          <div className="grid flex-1 grid-cols-2 gap-5 sm:grid-cols-4">
            {([["Open requirements", REQUIREMENTS.length, "text-foreground"], ["No coverage", counts.uncovered, "text-destructive"], ["Partial", counts.partial, "text-warning"], ["Uncovered openings", openings, "text-primary"]] as const).map(([l, v, c]) => (
              <Stat key={l} label={l} valueClass={`text-[32px] ${c}`}><CountUp to={v} duration={0.8} /></Stat>
            ))}
          </div>
        </div>
      </Card>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <FilterTabs
          id="req" value={f} onChange={setF}
          items={[{ value: "all", label: "All", count: REQUIREMENTS.length }, { value: "uncovered", label: "Uncovered", count: counts.uncovered }, { value: "partial", label: "Partial", count: counts.partial }, { value: "covered", label: "Covered", count: counts.covered }]}
        />
        <div className="relative min-w-56 flex-1 sm:max-w-xs">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search role or client" className="pl-9" />
        </div>
      </div>

      <Card>
        {rows.length === 0 ? (
          <EmptyState icon={<ClipboardList />} title="No requirements match" description="Try a different filter or search term." action={<Button variant="outline" onClick={() => { setF("all"); setQ(""); }}>Clear filters</Button>} />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-8 pl-6" />
                <TableHead>Requirement</TableHead>
                <TableHead className="hidden md:table-cell">Openings</TableHead>
                <TableHead className="hidden lg:table-cell">Source</TableHead>
                <TableHead className="hidden md:table-cell">Recruiters</TableHead>
                <TableHead>Coverage</TableHead>
                <TableHead className="pr-6 text-right">Agent</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r, i) => (
                <MRow key={r.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="hover:bg-accent/30">
                  <TableCell className="pl-6"><Dot tone={r.priority === "high" ? "destructive" : r.priority === "medium" ? "warning" : "primary"} pulse={r.priority === "high" && r.coverage !== "covered"} /></TableCell>
                  <TableCell>
                    <div className="font-medium">{r.title}</div>
                    <div className="text-xs text-muted-foreground">{r.client} · {r.location}</div>
                  </TableCell>
                  <TableCell className="hidden text-xs text-muted-foreground md:table-cell"><div className="num text-sm text-foreground">{r.openings}</div>{r.rate}</TableCell>
                  <TableCell className="hidden text-xs text-muted-foreground lg:table-cell"><div>{r.portal}</div>{r.posted}</TableCell>
                  <TableCell className="hidden text-xs text-muted-foreground md:table-cell"><span className="num text-foreground">{r.recruiters}</span> recruiter{r.recruiters === 1 ? "" : "s"}<br /><span className="num text-foreground">{r.submitted}</span> sent</TableCell>
                  <TableCell><StatusBadge status={r.coverage} /></TableCell>
                  <TableCell className="pr-6">
                    {r.jdId ? (
                      <div className="flex justify-end gap-1.5">
                        <Button size="sm" variant="tinted" onClick={() => go(r, true)}><Play /> Run agent</Button>
                        <Button size="sm" variant="ghost" className="hidden xl:inline-flex" onClick={() => go(r, false)}>Review JD <ArrowRight /></Button>
                      </div>
                    ) : <div className="text-right text-xs text-muted-foreground">Handled by recruiters</div>}
                  </TableCell>
                </MRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </>
  );
}
