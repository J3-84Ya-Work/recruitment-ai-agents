"use client";
import { useEffect, useMemo, useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { toast } from "sonner";
import { Check, Loader2, Play, RotateCw, Send } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Sheet } from "@/components/ui/sheet";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { CountUp } from "@/components/count-up";
import { APPLICANTS, JDS, type Applicant } from "@/lib/data";
import { bandOf, parseJD, scoreCandidate, type Score } from "@/lib/matching";
import { useApp } from "@/lib/store";

type Band = "approach" | "review" | "reject";
const JD = parseJD(JDS[0].text);
const COLS: { id: Band; title: string; sub: string; color: string; text: string }[] = [
  { id: "approach", title: "Approach first", sub: "Reach out today", color: "var(--success)", text: "text-success" },
  { id: "review", title: "Review", sub: "A recruiter takes a look", color: "var(--warning)", text: "text-warning" },
  { id: "reject", title: "Not a fit", sub: "Polite decline", color: "var(--destructive)", text: "text-destructive" },
];
const SPRING = { type: "spring", damping: 30, stiffness: 320 } as const;

export default function Applicants() {
  const { thresholds, setThresholds, moved, move, contacted, contact, log } = useApp();
  const [done, setDone] = useState(0);
  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");
  const [open, setOpen] = useState<Applicant | null>(null);

  const scores = useMemo(() => new Map(APPLICANTS.map((a) => [a.id, scoreCandidate(a, JD)])), []);
  const bandFor = (a: Applicant): Band => moved[a.id] ?? bandOf(scores.get(a.id)!.total, thresholds.hi, thresholds.lo);

  useEffect(() => {
    if (phase !== "running") return;
    const t = setInterval(() => setDone((d) => Math.min(d + 1, APPLICANTS.length)), 85);
    return () => clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (phase === "running" && done >= APPLICANTS.length) {
      setPhase("done");
      log("Triage", `Scored ${APPLICANTS.length} applications for ${JD.title}`);
    }
  }, [phase, done, log]);

  const start = () => { setDone(0); setPhase("running"); };
  const inbox = APPLICANTS.slice(done);
  const scored = APPLICANTS.slice(0, done);
  const counts = Object.fromEntries(COLS.map((c) => [c.id, scored.filter((a) => bandFor(a) === c.id).length])) as Record<Band, number>;
  const top = scored.filter((a) => bandFor(a) === "approach");

  return (
    <>
      <PageHeader
        title="Applicant triage"
        description="Every application is read against the JD and sorted by fit, so the best few are approached first."
        actions={
          <Button size="lg" disabled={phase === "running"} onClick={start}>
            {phase === "running" ? <><Loader2 className="animate-spin" /> Reading {done} of {APPLICANTS.length}</> : phase === "done" ? <><RotateCw /> Triage again</> : <><Play /> Triage {APPLICANTS.length} applications</>}
          </Button>
        }
      />

      <div className="mb-6 grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <Card>
          <CardHeader title="Requirement" />
          <div className="px-6 pb-6">
            <div className="text-lg font-semibold tracking-tight">{JD.title}</div>
            <div className="mt-0.5 text-sm text-muted-foreground">{JDS[0].client} · {JD.location} · {JD.minYears}–{JD.maxYears} yrs</div>
            <div className="mt-3 flex flex-wrap gap-1.5">{JD.required.map((s) => <Badge key={s} variant="info">{s}</Badge>)}</div>
          </div>
        </Card>
        <Card>
          <CardHeader title="Colour bands" action={<span className="text-[11px] text-muted-foreground">Drag to re-band instantly</span>} />
          <div className="grid gap-4 px-6 pb-6 sm:grid-cols-2">
            <label className="block text-xs">
              <span className="flex justify-between text-muted-foreground"><span>Approach first from</span><b className="num text-success">{thresholds.hi}</b></span>
              <input type="range" min={thresholds.lo + 5} max={98} value={thresholds.hi} onChange={(e) => setThresholds({ ...thresholds, hi: +e.target.value })} className="mt-2 w-full cursor-pointer accent-success" />
            </label>
            <label className="block text-xs">
              <span className="flex justify-between text-muted-foreground"><span>Review from</span><b className="num text-warning">{thresholds.lo}</b></span>
              <input type="range" min={20} max={thresholds.hi - 5} value={thresholds.lo} onChange={(e) => setThresholds({ ...thresholds, lo: +e.target.value })} className="mt-2 w-full cursor-pointer accent-warning" />
            </label>
          </div>
        </Card>
      </div>

      <LayoutGroup>
        <div className="grid gap-5 lg:grid-cols-4">
          <Card className="bg-secondary/40">
            <CardHeader title="Inbox" action={<span className="num text-xs text-muted-foreground">{inbox.length}</span>} />
            <div className="max-h-[56vh] space-y-2 overflow-y-auto px-3 pb-3">
              {inbox.length === 0 && <div className="py-10 text-center text-xs text-muted-foreground">All applications read</div>}
              {inbox.map((a) => (
                <motion.div layout="position" layoutId={a.id} key={a.id} transition={SPRING} className="rounded-xl bg-card p-3 shadow-card">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={a.name} className="size-7 text-[11px]" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-medium">{a.name}</div>
                      <div className="truncate text-[11px] text-muted-foreground">{a.via} · {a.received}</div>
                    </div>
                  </div>
                  {phase === "running" && <div className="shimmer-bg mt-2.5 h-1 rounded-full" />}
                </motion.div>
              ))}
            </div>
          </Card>

          {COLS.map((col) => (
            <Card key={col.id}>
                            <CardHeader action={<span className={`num text-lg font-semibold ${col.text}`}><CountUp key={counts[col.id]} to={counts[col.id]} duration={0.4} /></span>}>
                <div className="flex items-center gap-2 text-[15px] font-semibold"><span className="size-2 rounded-full" style={{ background: col.color }} />{col.title}</div>
                <div className="mt-1 text-[11px] text-muted-foreground">{col.sub}</div>
              </CardHeader>
              <div className="max-h-[50vh] space-y-2 overflow-y-auto px-3 pb-3">
                {scored.filter((a) => bandFor(a) === col.id).sort((a, b) => scores.get(b.id)!.total - scores.get(a.id)!.total).map((a) => {
                  const s = scores.get(a.id)!;
                  return (
                    <motion.div layout="position" layoutId={a.id} key={a.id} transition={SPRING} onClick={() => setOpen(a)}
                      className="cursor-pointer rounded-xl bg-secondary/60 p-3 transition-colors hover:bg-accent">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={a.name} className="size-7 text-[11px]" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[13px] font-medium">{a.name}</div>
                          <div className="truncate text-[11px] text-muted-foreground">{a.years} yrs · {a.title}</div>
                        </div>
                        <span className={`num text-sm font-semibold ${col.text}`}>{s.total}</span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-1">
                        {s.matched.slice(0, 3).map((k) => <Badge key={k} variant="outline">{k}</Badge>)}
                        {contacted.includes(a.id) && <Badge variant="success"><Check />Contacted</Badge>}
                      </div>
                    </motion.div>
                  );
                })}
                {phase === "idle" && <div className="py-10 text-center text-xs text-muted-foreground">Run the agent to fill this column</div>}
              </div>
              {col.id === "approach" && top.length > 0 && (
                <div className="border-t border-border p-3">
                  <Button variant="success" size="sm" className="w-full" onClick={() => { contact(top.map((a) => a.id)); log("Triage", `Reach-out started for ${top.length} top applicants`); toast.success(`Reach-out sent to ${top.length} top applicants`); }}>
                    <Send /> Reach out to all {top.length}
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      </LayoutGroup>

      <Sheet open={!!open} onOpenChange={(o) => !o && setOpen(null)} title="Applicant details">
        {open && <ApplicantSheet a={open} s={scores.get(open.id)!} band={bandFor(open)} onMove={(b) => { move(open.id, b); toast(`Moved to ${COLS.find((c) => c.id === b)!.title}`); }} />}
      </Sheet>
    </>
  );
}

function ApplicantSheet({ a, s, band, onMove }: { a: Applicant; s: Score; band: Band; onMove: (b: Band) => void }) {
  const col = COLS.find((c) => c.id === band)!;
  return (
    <div className="p-8">
      <div className="flex items-center gap-4 pt-2">
        <Avatar name={a.name} className="size-14 text-base" />
        <div>
          <h2 className="text-xl font-semibold tracking-tight">{a.name}</h2>
          <p className="text-sm text-muted-foreground">{a.title} · {a.location}</p>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between rounded-2xl p-6" style={{ background: `color-mix(in oklab, ${col.color} 8%, transparent)` }}>
        <div>
          <div className="text-xs text-muted-foreground">Match for {JD.title}</div>
          <div className={`num text-3xl font-semibold ${col.text}`}>{s.total}</div>
        </div>
        <StatusBadge status={band} />
      </div>

      <h3 className="mt-6 mb-2 text-[13px] font-semibold">Résumé summary</h3>
      <p className="rounded-lg bg-secondary/60 p-3.5 text-sm leading-relaxed">{a.snippet}</p>

      <h3 className="mt-6 mb-2 text-[13px] font-semibold">Skills vs the JD</h3>
      <div className="flex flex-wrap gap-1.5">
        {s.matched.map((k) => <Badge key={k} variant="success"><Check />{k}</Badge>)}
        {s.missing.map((k) => <Badge key={k} variant="destructive">Missing {k}</Badge>)}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Applied via {a.via}, {a.received}. Expected {a.rate}.</p>

      <h3 className="mt-6 mb-2 text-[13px] font-semibold">Override the agent</h3>
      <div className="flex gap-2">
        {COLS.map((c) => <Button key={c.id} size="sm" variant={c.id === band ? "default" : "outline"} onClick={() => onMove(c.id)}>{c.title}</Button>)}
      </div>
    </div>
  );
}
