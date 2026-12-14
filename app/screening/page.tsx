"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { FastForward, MailCheck, Plus, Radar, Send, Trash2, X } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Sheet } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/status-badge";
import { CountUp } from "@/components/count-up";
import { POOL, jdById } from "@/lib/data";
import { parseJD, scoreCandidate } from "@/lib/matching";
import { createCampaign, fastForward, sendCampaign } from "@/lib/sim";
import { useApp } from "@/lib/store";

const byId = new Map(POOL.map((c) => [c.id, c]));
const STATUS = { draft: "Draft", sending: "Sending", live: "Live", morning: "Next morning" } as const;

export default function Screening() {
  const router = useRouter();
  const { campaign, jdId, patchCampaign, log, contact } = useApp();
  const [open, setOpen] = useState<string | null>(null);

  const stats = useMemo(() => {
    const rows = campaign ? Object.values(campaign.rows) : [];
    const n = (f: (r: (typeof rows)[number]) => boolean) => rows.filter(f).length;
    return {
      total: rows.length,
      sent: n((r) => r.state !== "queued"),
      opened: n((r) => r.state === "opened" || r.state === "replied"),
      replied: n((r) => r.state === "replied"),
      interested: n((r) => r.verdict === "interested"),
      maybe: n((r) => r.verdict === "maybe"),
      declined: n((r) => r.verdict === "declined"),
    };
  }, [campaign]);

  if (!campaign) {
    const sample = () => {
      const jd = parseJD(jdById(jdId).text);
      const ids = POOL.map((c) => ({ id: c.id, t: scoreCandidate(c, jd).total })).sort((a, b) => b.t - a.t).slice(0, 14).map((x) => x.id);
      createCampaign(ids, jdId);
    };
    return (
      <>
        <PageHeader title="Screening" description="Email JD-specific questions to your shortlist and read the answers in a report the next morning." />
        <Card>
          <EmptyState
            icon={<MailCheck />} title="No screening campaign yet"
            description={`Select candidates in Sourcing and send them here, or start with a sample shortlist for the ${parseJD(jdById(jdId).text).title} role.`}
            action={<><Button onClick={sample}>Use sample shortlist</Button><Button variant="outline" onClick={() => router.push("/sourcing")}><Radar /> Go to Sourcing</Button></>}
          />
        </Card>
      </>
    );
  }

  const jd = jdById(campaign.jdId);
  const locked = campaign.status !== "draft";
  const first = byId.get(campaign.ids[0])!;
  const setQ = (qs: string[]) => patchCampaign({ questions: qs });
  const opened = open ? campaign.rows[open] : null;
  const funnel = [["Sent", stats.sent, "var(--chart-5)"], ["Opened", stats.opened, "var(--warning)"], ["Replied", stats.replied, "var(--chart-1)"], ["Interested", stats.interested, "var(--success)"]] as const;
  const interestedIds = campaign.ids.filter((id) => campaign.rows[id].verdict === "interested");

  return (
    <>
      <PageHeader
        title="Screening"
        description="The agent emails your questions, tracks every reply and prepares a morning report. Recruiters speak only to people who are qualified and interested."
        actions={<Button variant="ghost" onClick={() => useApp.getState().setCampaign(null)}><Trash2 /> Discard campaign</Button>}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[430px_1fr]">
        <div className="space-y-4 xl:sticky xl:top-24">
          <Card>
            <CardHeader title="Screening questions" action={<Badge variant={locked ? "success" : "default"}>{STATUS[campaign.status]}</Badge>} />
            <ul className="space-y-2 px-6 pb-3">
              {campaign.questions.map((q, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="num grid size-6 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-muted-foreground">{i + 1}</span>
                  <Input value={q} disabled={locked} onChange={(e) => setQ(campaign.questions.map((x, j) => (j === i ? e.target.value : x)))} className="h-9 text-[13px]" />
                  {!locked && <button aria-label="Remove question" onClick={() => setQ(campaign.questions.filter((_, j) => j !== i))} className="cursor-pointer text-muted-foreground transition-colors hover:text-destructive"><X className="size-4" /></button>}
                </li>
              ))}
            </ul>
            {!locked && <div className="px-6 pb-4"><Button size="sm" variant="ghost" onClick={() => setQ([...campaign.questions, "New question"])}><Plus /> Add question</Button></div>}
          </Card>

          <Card>
            <CardHeader title="Email preview" />
            <div className="mx-6 mb-5 rounded-lg bg-secondary/60 p-4 text-[12.5px] leading-relaxed">
              <div className="mb-3 border-b border-border pb-2 text-[11px] text-muted-foreground">
                <div>To: {first.name} <span className="opacity-70">+ {campaign.ids.length - 1} more</span></div>
                <div className="mt-0.5 font-medium text-foreground">Opportunity: {campaign.title} ({jd.location})</div>
              </div>
              <p>Hi {first.name.split(" ")[0]},</p>
              <p className="mt-2">Your profile matches an opening we are working on: <b>{campaign.title}</b>, {jd.mode.toLowerCase()} in {jd.location}, {jd.rate}. Could you answer a few quick questions?</p>
              <ol className="mt-2 list-decimal space-y-1 pl-6">{campaign.questions.map((q, i) => <li key={i}>{q}</li>)}</ol>
              <p className="mt-2 text-muted-foreground">Just reply to this email. A recruiter reviews every answer before anything else happens.</p>
            </div>
            <div className="border-t border-border px-6 py-4">
              {campaign.status === "draft" && <Button className="w-full" onClick={() => { sendCampaign(); toast.success(`Sending to ${campaign.ids.length} candidates`); }}><Send /> Send to {campaign.ids.length} candidates</Button>}
              {campaign.status === "sending" && <div className="text-center text-sm text-muted-foreground">Sending…</div>}
              {campaign.status === "live" && <Button variant="outline" className="w-full" onClick={() => { fastForward(); toast("It is now the next morning. Report ready."); }}><FastForward /> Fast-forward to next morning</Button>}
              {campaign.status === "morning" && <div className="text-center text-sm font-medium text-success">Morning report is ready</div>}
            </div>
          </Card>
        </div>

        <div className="min-w-0 space-y-5">
          <Card>
            <CardHeader title="Funnel" />
            <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {funnel.map(([l, v, c], i) => (
                <div key={l} className="rounded-xl bg-secondary/60 p-4">
                  <div className="text-[13px] text-muted-foreground">{l}</div>
                  <div className="num mt-1 text-2xl font-semibold"><CountUp to={v} duration={0.6} /><span className="ml-1 text-xs font-normal text-muted-foreground">/ {stats.total}</span></div>
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-border">
                    <motion.div className="h-full rounded-full" style={{ background: c }} animate={{ width: `${(v / (stats.total || 1)) * 100}%` }} transition={{ delay: i * 0.05, type: "spring", damping: 30, stiffness: 120 }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <AnimatePresence>
            {campaign.status === "morning" && (
              <motion.div initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
                <Card>
                  <CardHeader title={`Morning report · ${campaign.title}`} action={<Badge variant="primary">Generated 08:00</Badge>} />
                  <CardContent className="text-sm leading-relaxed">
                    <p>
                      <b>{stats.replied} of {stats.total}</b> candidates replied overnight. <b className="text-success">{stats.interested} are interested</b>, {stats.maybe} are undecided and {stats.declined} declined.
                      The best use of the morning is to call the interested group first.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {interestedIds.slice(0, 6).map((id) => (
                        <span key={id} className="flex items-center gap-2 rounded-full bg-success/10 py-1 pr-3 pl-1 text-xs"><Avatar name={byId.get(id)!.name} className="size-6 text-[9px]" />{byId.get(id)!.name}</span>
                      ))}
                    </div>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <Button onClick={() => { contact(interestedIds); log("Screening", `Bulk email to ${stats.interested} interested candidates`); toast.success(`Bulk email queued for ${stats.interested} interested candidates`); }}><Send /> Bulk email interested ({stats.interested})</Button>
                      <Button variant="outline" onClick={() => toast("Answers saved to the ATS profiles")}>Save answers to ATS</Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          <Card>
            <CardHeader title="Candidates" action={<span className="text-xs text-muted-foreground">Click a replied row for the answers</span>} />
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-6">Candidate</TableHead>
                  <TableHead className="hidden md:table-cell">Email</TableHead>
                  <TableHead className="pr-6 text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {campaign.ids.map((id) => {
                  const c = byId.get(id)!;
                  const r = campaign.rows[id];
                  return (
                    <TableRow key={id} onClick={() => r.state === "replied" && setOpen(id)} className={r.state === "replied" ? "cursor-pointer hover:bg-accent/40" : ""}>
                      <TableCell className="pl-6">
                        <div className="flex items-center gap-3"><Avatar name={c.name} /><div className="min-w-0"><div className="truncate font-medium">{c.name}</div><div className="truncate text-xs text-muted-foreground">{c.title}</div></div></div>
                      </TableCell>
                      <TableCell className="hidden text-xs text-muted-foreground md:table-cell">{c.email}</TableCell>
                      <TableCell className="pr-6">
                        <div className="flex justify-end">
                          <AnimatePresence mode="popLayout">
                            <motion.span key={r.state + (r.verdict ?? "")} initial={{ opacity: 0, scale: 0.7, y: 6 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: "spring", damping: 18, stiffness: 300 }}>
                              <StatusBadge status={r.verdict ?? r.state} />
                            </motion.span>
                          </AnimatePresence>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </div>
      </div>

      <Sheet open={!!open} onOpenChange={(o) => !o && setOpen(null)} title="Candidate answers">
        {open && opened && (
          <div className="p-8">
            <div className="flex items-center gap-4 pt-2">
              <Avatar name={byId.get(open)!.name} className="size-14 text-base" />
              <div>
                <h2 className="text-xl font-semibold tracking-tight">{byId.get(open)!.name}</h2>
                <p className="text-sm text-muted-foreground">{byId.get(open)!.title}</p>
              </div>
            </div>
            {opened.verdict && <div className="mt-4"><StatusBadge status={opened.verdict} /></div>}
            <div className="mt-6 space-y-3">
              {campaign.questions.map((q, i) => (
                <div key={i} className="rounded-xl bg-secondary/60 p-4">
                  <div className="text-xs text-muted-foreground">{q}</div>
                  <div className="mt-1 text-sm font-medium">{opened.answers?.[i] ?? "No answer"}</div>
                </div>
              ))}
            </div>
            <Button className="mt-6 w-full" onClick={() => toast("Candidate added to your call list")}>Add to call list</Button>
          </div>
        )}
      </Sheet>
    </>
  );
}
