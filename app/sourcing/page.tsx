"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { Bot, Check, ExternalLink, Loader2, MapPin, Play, Radar, RotateCw, Send, Sparkles, UserPlus } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Stat } from "@/components/stat";
import { PageHeader } from "@/components/page-header";
import { FilterTabs } from "@/components/filter-tabs";
import { EmptyState } from "@/components/empty-state";
import { SourceBadge } from "@/components/status-badge";
import { ScoreRing, scoreVar } from "@/components/score-ring";
import { JDS, PORTAL_STATS } from "@/lib/data";
import { booleanString, parseJD, scoreCandidate, type Candidate, type Score } from "@/lib/matching";
import { createCampaign, runSourcing } from "@/lib/sim";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

type Row = { c: Candidate; s: Score };
const MRow = motion.create(TableRow);

const KIND = {
  info: { mark: "·", color: "color-mix(in oklab, var(--background) 55%, transparent)" },
  agent: { mark: "▸", color: "color-mix(in oklab, var(--chart-2) 55%, white)" },
  ok: { mark: "✓", color: "color-mix(in oklab, var(--success) 45%, white)" },
  warn: { mark: "!", color: "color-mix(in oklab, var(--warning) 50%, white)" },
} as const;

export default function Sourcing() {
  const router = useRouter();
  const { jdId, jdText, setJd, setJdText, run, opts, setOpts, answered, answer, selected, toggle, setSelected, log } = useApp();
  const [top, setTop] = useState<"20" | "50">("20");
  const [open, setOpen] = useState<Row | null>(null);
  const logRef = useRef<HTMLDivElement>(null);

  const jd = useMemo(() => parseJD(jdText), [jdText]);
  const search = useMemo(() => booleanString(jd), [jd]);
  const scored: Row[] = useMemo(
    () => run.hits.map((c) => ({ c, s: scoreCandidate(c, jd, opts) })).sort((a, b) => b.s.total - a.s.total),
    [run.hits, jd, opts],
  );
  const shown = scored.slice(0, +top);

  useEffect(() => { logRef.current?.scrollTo({ top: 1e5, behavior: "smooth" }); }, [run.logs.length]);

  /** Questions the agent would ask the recruiter, derived from the actual results. */
  const questions = useMemo(() => {
    if (run.status !== "done") return [];
    const out: { id: string; text: string; yes: () => void }[] = [];
    const old = scored.slice(0, 40).find((r) => r.c.years > jd.maxYears && r.s.skills >= 0.7);
    if (old && !opts.maxYears && !answered.includes("years"))
      out.push({ id: "years", text: `${old.c.name} has ${old.c.years} years, above the ${jd.minYears}–${jd.maxYears} range. Accept up to ${old.c.years + 2} years?`, yes: () => setOpts({ maxYears: old.c.years + 2 }) });
    const remote = scored.slice(0, 40).filter((r) => r.c.location === "Remote" && r.s.skills >= 0.7).length;
    if (remote && !jd.remote && !opts.openToRemote && !answered.includes("remote"))
      out.push({ id: "remote", text: `${remote} strong candidate${remote > 1 ? "s are" : " is"} remote. Is remote acceptable for a ${jd.location} role?`, yes: () => setOpts({ openToRemote: true }) });
    return out;
  }, [run.status, scored, jd, opts, answered, setOpts]);

  const free = shown.filter((r) => r.c.inAts).length;
  const avg = shown.length ? Math.round(shown.reduce((a, r) => a + r.s.total, 0) / shown.length) : 0;
  const running = run.status === "running";

  const send = () => {
    const ids = selected.length ? selected : shown.slice(0, 10).map((r) => r.c.id);
    createCampaign(ids, jdId);
    toast.success(`${ids.length} candidates sent to Screening`);
    router.push("/screening");
  };

  return (
    <>
      <PageHeader
        title="Sourcing"
        description="Paste a job description. The agent checks your ATS first, searches Dice and Monster, then ranks the best matches."
      />

      <div className="grid items-start gap-5 xl:grid-cols-[400px_1fr]">
        {/* Left: JD */}
        <div className="space-y-4 xl:sticky xl:top-24">
          <Card>
            <CardHeader title="Job description" />
            <div className="flex flex-wrap gap-1.5 px-6 pb-3">
              {JDS.map((j) => (
                <button key={j.id} onClick={() => setJd(j.id)} className={cn("cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors", j.id === jdId ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground")}>
                  {parseJD(j.text).title.replace(/ \(AWS\)/, "")}
                </button>
              ))}
            </div>
            <div className="px-6 pb-4">
              <Textarea value={jdText} onChange={(e) => setJdText(e.target.value)} spellCheck={false} className="h-52 text-[13px] leading-relaxed" />
            </div>
            <div className="bg-secondary/50 px-6 py-4">
              <div className="mb-2.5 flex items-center justify-between text-[13px] font-semibold">
                Agent understood <Badge variant="success"><Check /> live parse</Badge>
              </div>
              <div className="mb-2 flex flex-wrap gap-1.5">
                <Badge variant="primary">{jd.title}</Badge>
                <Badge variant="outline"><MapPin />{jd.location}{jd.remote ? " · remote ok" : ""}</Badge>
                <Badge variant="outline">{jd.minYears}–{jd.maxYears} yrs</Badge>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {jd.required.map((s) => <Badge key={s} variant="info">{s}</Badge>)}
                {jd.nice.map((s) => <Badge key={s}>+ {s}</Badge>)}
              </div>
              <div className="mt-3.5 rounded-xl bg-card p-3.5">
                <div className="mb-1 text-xs font-medium text-muted-foreground">Search string</div>
                <code className="block font-mono text-[11px] leading-relaxed break-words">{search}</code>
              </div>
            </div>
          </Card>
          <Button size="lg" className="w-full" disabled={running} onClick={runSourcing}>
            {running ? <><Loader2 className="animate-spin" /> Agent working…</> : run.status === "done" ? <><RotateCw /> Run again</> : <><Play /> Run sourcing agent</>}
          </Button>
        </div>

        {/* Right: console + results */}
        <div className="min-w-0 space-y-5">
          {run.status === "idle" && (
            <Card>
              <EmptyState icon={<Bot />} title="Ready when you are" description="Pick a requirement on the left and run the agent. It takes about 15 seconds in this demo." />
            </Card>
          )}

          <AnimatePresence initial={false}>
            {run.status !== "idle" && (
              <motion.div key="console" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <Card>
                  <CardHeader title="Agent run" action={running ? <Badge variant="primary"><Loader2 className="animate-spin" /> Working</Badge> : <Badge variant="success"><Check /> Complete</Badge>} />
                  <div className="px-6">
                    <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                      <motion.div className="h-full rounded-full bg-primary" animate={{ width: `${run.progress}%` }} transition={{ ease: "easeOut" }} />
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {([
                        ["Profiles scanned", run.counts.scanned, "text-foreground"],
                        ["ATS matches", run.counts.ats, "text-success"],
                        ["Dice matches", run.counts.dice, "text-info"],
                        ["Monster matches", run.counts.monster, "text-warning"],
                      ] as const).map(([l, v, c]) => (
                        <Stat key={l} label={l} valueClass={cn("text-2xl", c)} className="rounded-xl bg-secondary/60 px-4 py-3.5">{v.toLocaleString("en-US")}</Stat>
                      ))}
                    </div>
                  </div>
                  <div ref={logRef} className={cn("mx-6 mt-4 mb-5 overflow-y-auto rounded-xl bg-foreground p-4 font-mono text-xs leading-relaxed text-background transition-[max-height]", running ? "max-h-52" : "max-h-24")}>
                    {run.logs.map((l) => (
                      <motion.div key={l.id} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="flex gap-2">
                        <span style={{ color: KIND[l.kind].color }}>{KIND[l.kind].mark}</span>
                        <span className="break-words" style={{ color: l.kind === "info" ? KIND.info.color : undefined }}>{l.text}</span>
                      </motion.div>
                    ))}
                    {running && <span className="animate-blink" style={{ color: KIND.agent.color }}>▍</span>}
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {questions.map((q) => (
              <motion.div key={q.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}>
                <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-primary/6 px-6 py-3.5">
                  <Sparkles className="size-4 shrink-0 text-primary" />
                  <p className="min-w-0 flex-1 text-[13px]"><span className="font-semibold text-primary">Agent asks · </span>{q.text}</p>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => { q.yes(); answer(q.id); toast.success("Search refined, results re-ranked"); log("Sourcing", `Recruiter refined search: ${q.id}`); }}>Yes, include</Button>
                    <Button size="sm" variant="outline" onClick={() => answer(q.id)}>Keep strict</Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {running && (
            <Card>
              <CardHeader title="Shortlist" description="Ranking appears here as soon as the agent finishes." />
              <div className="space-y-3 px-6 pb-6">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="size-8 rounded-full" />
                    <div className="flex-1 space-y-1.5"><Skeleton className="h-3 w-40" /><Skeleton className="h-2.5 w-64 max-w-full" /></div>
                    <Skeleton className="size-10 rounded-full" />
                  </div>
                ))}
              </div>
            </Card>
          )}

          {run.status === "done" && (
            <Card>
              <CardHeader
                title={`Shortlist · ${jd.title}`}
                action={<FilterTabs id="top" value={top} onChange={setTop} items={[{ value: "20", label: "Top 20" }, { value: "50", label: "Top 50" }]} />}
              />
              <div className="flex flex-wrap gap-2 px-6 pb-3">
                <Badge variant="primary">Avg match {avg}</Badge>
                <Badge variant="success">{free} open free from ATS</Badge>
                <Badge variant="outline">{shown.length - free} need a portal credit</Badge>
                {opts.maxYears && <Badge variant="info">≤ {opts.maxYears} yrs accepted</Badge>}
                {opts.openToRemote && <Badge variant="info">Remote accepted</Badge>}
              </div>
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-10 pl-6" />
                    <TableHead className="w-8">#</TableHead>
                    <TableHead>Candidate</TableHead>
                    <TableHead className="hidden md:table-cell">Source</TableHead>
                    <TableHead className="hidden 2xl:table-cell">Skills vs JD</TableHead>
                    <TableHead className="pr-6 text-right">Match</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shown.map((r, i) => (
                    <MRow
                      key={r.c.id} layout="position" data-state={selected.includes(r.c.id) ? "selected" : undefined}
                      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.035, layout: { type: "spring", damping: 28, stiffness: 300 } }}
                      className="cursor-pointer hover:bg-accent/40" onClick={() => setOpen(r)}
                    >
                      <TableCell className="pl-6" onClick={(e) => e.stopPropagation()}>
                        <Checkbox aria-label={`Select ${r.c.name}`} checked={selected.includes(r.c.id)} onCheckedChange={() => toggle(r.c.id)} />
                      </TableCell>
                      <TableCell className="num text-xs text-muted-foreground">{i + 1}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar name={r.c.name} />
                          <div className="min-w-0">
                            <div className="truncate font-medium">{r.c.name}</div>
                            <div className="truncate text-xs text-muted-foreground">{r.c.title} · {r.c.years} yrs · {r.c.location}<span className="2xl:hidden"> · {r.s.matched.length}/{r.s.matched.length + r.s.missing.length} skills</span></div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell"><SourceBadge source={r.c.source} inAts={r.c.inAts} /></TableCell>
                      <TableCell className="hidden 2xl:table-cell">
                        <div className="flex max-w-60 flex-wrap gap-1">
                          {r.s.matched.slice(0, 3).map((s) => <Badge key={s} variant="outline">{s}</Badge>)}
                          {r.s.missing.length > 0 && <Badge variant="warning">-{r.s.missing.length}</Badge>}
                        </div>
                      </TableCell>
                      <TableCell className="pr-6"><div className="flex justify-end"><ScoreRing value={r.s.total} /></div></TableCell>
                    </MRow>
                  ))}
                </TableBody>
              </Table>
              <div className="border-t border-border px-6 py-3 text-[11px] text-muted-foreground">
                {PORTAL_STATS.ats.toLocaleString("en-US")} résumés in your ATS were checked before any portal was opened. Sample candidates.
              </div>
            </Card>
          )}

          {run.status === "idle" && (
            <p className="flex items-center gap-2 text-xs text-muted-foreground"><Radar className="size-3.5" /> Tip: press ⌘K and pick “Run sourcing agent” to start from anywhere.</p>
          )}

          <div className="sticky bottom-20 z-30 lg:bottom-6">
            <AnimatePresence>
              {run.status === "done" && (
                <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} className="material shadow-float mx-auto flex max-w-[640px] items-center gap-3 rounded-full py-2.5 pr-2.5 pl-6">
                  <span className="num text-sm"><b>{selected.length}</b> <span className="text-muted-foreground">selected</span></span>
                  <button className="cursor-pointer text-xs font-medium text-primary hover:underline" onClick={() => setSelected(shown.slice(0, 10).map((r) => r.c.id))}>Select top 10</button>
                  {selected.length > 0 && <button className="cursor-pointer text-xs text-muted-foreground hover:text-foreground" onClick={() => setSelected([])}>Clear</button>}
                  <Button className="ml-auto" onClick={send}><Send /> Send to screening</Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <Sheet open={!!open} onOpenChange={(o) => !o && setOpen(null)} title="Candidate details">
        {open && <CandidateSheet row={open} jdTitle={jd.title} selected={selected.includes(open.c.id)} onToggle={() => toggle(open.c.id)} />}
      </Sheet>
    </>
  );
}

function CandidateSheet({ row, jdTitle, selected, onToggle }: { row: Row; jdTitle: string; selected: boolean; onToggle: () => void }) {
  const { c, s } = row;
  const bars = [["Skills", s.skills], ["Experience", s.experience], ["Location", s.location], ["Recent activity", s.recency]] as const;
  return (
    <div className="p-8">
      <div className="flex items-center gap-4 pt-2">
        <Avatar name={c.name} className="size-14 text-base" />
        <div className="min-w-0">
          <h2 className="truncate text-xl font-semibold tracking-tight">{c.name}</h2>
          <p className="text-sm text-muted-foreground">{c.title} · {c.location}</p>
        </div>
      </div>
      <div className="mt-6 flex items-center gap-5 rounded-xl bg-secondary/60 p-4">
        <ScoreRing value={s.total} size={84} stroke={6} />
        <div>
          <div className="text-xs text-muted-foreground">Match for {jdTitle}</div>
          <div className="mt-0.5 text-2xl font-semibold tracking-[-0.02em]" style={{ color: scoreVar(s.total) }}>{s.total >= 85 ? "Excellent fit" : s.total >= 70 ? "Strong fit" : "Possible fit"}</div>
          <div className="mt-1.5"><SourceBadge source={c.source} inAts={c.inAts} /></div>
        </div>
      </div>

      <h3 className="mt-6 mb-3 text-[13px] font-semibold">Why this rank</h3>
      <div className="space-y-3">
        {bars.map(([l, v], i) => (
          <div key={l}>
            <div className="mb-1 flex justify-between text-xs"><span>{l}</span><span className="num text-muted-foreground">{Math.round(v * 100)}%</span></div>
            <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
              <motion.div className="h-full rounded-full" style={{ background: scoreVar(v * 100) }} initial={{ width: 0 }} animate={{ width: `${v * 100}%` }} transition={{ delay: 0.1 + i * 0.08, duration: 0.7, ease: [0.16, 1, 0.3, 1] }} />
            </div>
          </div>
        ))}
      </div>

      <h3 className="mt-6 mb-2 text-[13px] font-semibold">Skills vs the JD</h3>
      <div className="flex flex-wrap gap-1.5">
        {s.matched.map((k) => <Badge key={k} variant="success"><Check />{k}</Badge>)}
        {s.niceMatched.map((k) => <Badge key={k} variant="info">+ {k}</Badge>)}
        {s.missing.map((k) => <Badge key={k} variant="destructive">Missing {k}</Badge>)}
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
        {[["Experience", `${c.years} years`], ["Expected rate", c.rate], ["Last active", `${c.activeDays} days ago`], ["Email", c.email]].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-secondary/60 px-3.5 py-3"><dt className="text-[11px] text-muted-foreground">{k}</dt><dd className="mt-0.5 truncate font-medium">{v}</dd></div>
        ))}
      </dl>

      <div className="mt-7 flex gap-2">
        <Button variant={selected ? "success" : "default"} className="flex-1" onClick={onToggle}>
          {selected ? <><Check /> Added to screening</> : <><UserPlus /> Add to screening</>}
        </Button>
        <Button variant="outline" onClick={() => toast(c.inAts ? "Opened in your ATS, no credit used" : "Opens on the portal, 1 credit")}><ExternalLink /> {c.inAts ? "Open in ATS" : "Open on portal"}</Button>
      </div>
    </div>
  );
}
