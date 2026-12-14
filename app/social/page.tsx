"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { Check, Image as ImageIcon, MessageCircle, Pencil, RefreshCw, Repeat2, Send, ThumbsUp, Wand2 } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge, Dot } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/page-header";
import { FilterTabs } from "@/components/filter-tabs";
import { StatusBadge } from "@/components/status-badge";
import { PostArt } from "@/components/post-art";
import { TOPICS, type Post } from "@/lib/data";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

const DAYS = ["Mon 26", "Tue 27", "Wed 28", "Thu 29", "Fri 30", "Sat 31", "Sun 1"];
const TONES = ["Professional", "Friendly", "Bold"] as const;
const PLATFORMS = ["LinkedIn", "Facebook", "X", "Instagram"];
type Tone = (typeof TONES)[number];

const COPY: Record<string, Record<Tone, string>> = {
  t1: {
    Professional: "Q4 is when hiring plans turn into offers. Teams that move early on engineering talent close the gap before year-end freezes. If you are planning headcount for Q1, now is the time to start the search.",
    Friendly: "Q4 hiring season is here! If your team has roles to fill before the new year, let's talk. We've got great engineers ready to start.",
    Bold: "Year-end freezes are coming. The best engineers will not wait. Start hiring now or compete for what's left in January.",
  },
  t2: {
    Professional: "AI is changing the first week of hiring: search strings, shortlists and first screens now take minutes, not days. Recruiters spend the saved time where it counts, on the conversation.",
    Friendly: "Ever wish a recruiter could be in two places at once? Our AI agents do the legwork, so our people can focus on you.",
    Bold: "Résumé piles are over. AI agents read every application in seconds, and the humans do the part machines cannot: build trust.",
  },
  t3: {
    Professional: "We are hiring Senior .NET Developers for a hybrid role in Dallas. Six to nine years of C#, .NET Core and Azure. Message us to discuss the opportunity.",
    Friendly: "Dallas .NET folks, this one's for you! A hybrid Senior .NET role with a great healthcare client. C#, Azure, microservices. Say hi and we'll share the details.",
    Bold: "Senior .NET Developers in Dallas: stop scrolling. Hybrid, Azure, microservices, real ownership. Apply now.",
  },
  t4: {
    Professional: "Three résumé red flags recruiters notice in 30 seconds: unexplained gaps, a skills list with no evidence, and titles that do not match the dates. Fix these first.",
    Friendly: "Quick résumé check! Recruiters scan in 30 seconds. Make sure your skills show up in your actual work, and keep dates and titles consistent.",
    Bold: "30 seconds. That is how long your résumé gets. Gaps, empty skill lists and mismatched titles end it fast.",
  },
};
const TITLES: Record<string, string> = { t1: "Q4 hiring starts now", t2: "AI in your first hiring week", t3: "Senior .NET, Dallas", t4: "3 résumé red flags" };

interface Draft { text: string; variant: number; tint: number; title: string }

export default function Social() {
  const { posts, addPost, log } = useApp();
  const [topic, setTopic] = useState("t3");
  const [tone, setTone] = useState<Tone>("Professional");
  const [plats, setPlats] = useState<string[]>(["LinkedIn"]);
  const [auto, setAuto] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [editing, setEditing] = useState(false);
  const [day, setDay] = useState(1);
  const [gen, setGen] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => () => clearInterval(timer.current), []);

  const generate = () => {
    clearInterval(timer.current);
    setGen(true); setEditing(false);
    const full = COPY[topic][tone];
    const tint = [1, 5, 3, 2][TOPICS.findIndex((t) => t.id === topic)];
    setDraft({ text: "", variant: Math.floor(Math.random() * 4), tint, title: TITLES[topic] });
    let i = 0;
    timer.current = setInterval(() => {
      i += 3;
      setDraft((d) => (d ? { ...d, text: full.slice(0, i) } : d));
      if (i >= full.length) { clearInterval(timer.current); setGen(false); }
    }, 22);
  };

  const approve = () => {
    if (!draft) return;
    const p: Post = { id: `p${Date.now()}`, title: draft.title, body: draft.text, day, time: "10:00", platforms: plats, status: "scheduled", tint: draft.tint };
    addPost(p);
    log("Social", `Post approved and scheduled: ${draft.title}`);
    toast.success(`Scheduled for ${DAYS[day]} at 10:00`);
    setDraft(null);
  };

  return (
    <>
      <PageHeader
        title="Social media"
        description="The agent suggests, writes and schedules. Nothing goes live without your approval."
        actions={
          <label className="flex cursor-pointer items-center gap-3 rounded-full bg-card py-1.5 pr-2 pl-6 text-[13px] shadow-card">
            Auto-approve routine posts <Switch checked={auto} onCheckedChange={(v) => { setAuto(v); toast(v ? "Routine posts will publish on your rules" : "Every post needs your approval"); }} />
          </label>
        }
      />

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_440px]">
        <div className="space-y-5">
          <Card>
            <CardHeader title="Content calendar" action={<Badge variant="outline">Week of 26 Oct</Badge>} />
            <div className="grid grid-cols-7 overflow-x-auto border-t border-border">
              {DAYS.map((d, i) => (
                <button key={d} onClick={() => setDay(i)} className={cn("min-h-48 min-w-24 cursor-pointer border-r border-border p-2 text-left align-top transition-colors last:border-r-0", day === i ? "bg-accent" : "hover:bg-secondary/60")}>
                  <div className={cn("mb-2 text-[11px] font-medium", day === i ? "text-primary" : "text-muted-foreground")}>{d}</div>
                  <div className="space-y-1.5">
                    <AnimatePresence>
                      {posts.filter((p) => p.day === i).map((p) => (
                        <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="overflow-hidden rounded-lg bg-card shadow-card">
                          <div className="h-7" style={{ background: `linear-gradient(135deg, var(--chart-${p.tint}), var(--primary))` }} />
                          <div className="p-1.5">
                            <div className="line-clamp-2 text-[11px] leading-tight font-medium">{p.title}</div>
                            <div className="mt-1 flex items-center justify-between text-[11px]"><span className="num text-muted-foreground">{p.time}</span><span title={p.status === "draft" ? "Draft" : "Scheduled"}><Dot tone={p.status === "draft" ? "warning" : "success"} /></span></div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Suggested for you" action={<span className="hidden text-[11px] text-muted-foreground sm:block">Based on current affairs and your open roles</span>} />
            <ul className="space-y-1 px-2 pb-2">
              {TOPICS.map((t) => (
                <li key={t.id}>
                  <button onClick={() => setTopic(t.id)} className={cn("flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors", topic === t.id ? "bg-accent" : "hover:bg-accent/50")}>
                    <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border", topic === t.id ? "border-primary bg-primary text-primary-foreground" : "border-input")}>{topic === t.id && <Check className="size-3" />}</span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-medium">{t.label}</div>
                      <div className="text-[11px] text-muted-foreground">{t.why}</div>
                    </div>
                    <Badge variant="primary">{t.tag}</Badge>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-4 xl:sticky xl:top-24">
          <Card>
            <CardHeader title="Create the post" />
            <div className="space-y-4 px-6 pb-6">
              <div>
                <div className="mb-1.5 text-[13px] font-semibold">Tone</div>
                <FilterTabs id="tone" grow value={tone} onChange={setTone} items={TONES.map((t) => ({ value: t, label: t }))} />
              </div>
              <div>
                <div className="mb-1.5 text-[13px] font-semibold">Publish to</div>
                <div className="flex flex-wrap gap-1.5">
                  {PLATFORMS.map((p) => <button key={p} onClick={() => setPlats((s) => (s.includes(p) ? s.filter((x) => x !== p) : [...s, p]))} className={cn("cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors", plats.includes(p) ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground")}>{p}</button>)}
                </div>
              </div>
              <Button className="w-full" size="lg" disabled={gen} onClick={generate}><Wand2 /> {draft ? "Regenerate draft" : "Generate post with AI"}</Button>
            </div>
          </Card>

          <AnimatePresence mode="wait">
            {draft ? (
              <motion.div key="draft" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <Card>
                  <div className="flex items-center gap-3 p-4">
                    <Avatar name="Your Company" className="size-10" />
                    <div className="flex-1 leading-tight"><div className="text-sm font-semibold">Your Company</div><div className="text-[11px] text-muted-foreground">AI draft · {DAYS[day]} 10:00 · {plats.join(", ") || "no platform"}</div></div>
                    <StatusBadge status="draft" label="Awaiting approval" />
                  </div>
                  <div className="px-4 pb-3 text-[13px] leading-relaxed">
                    {editing ? <Textarea value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} className="h-28 p-2.5" /> : <>{draft.text}{gen && <span className="animate-blink text-primary">▍</span>}</>}
                  </div>
                  <PostArt title={draft.title} tint={draft.tint} variant={draft.variant} />
                  <div className="flex items-center gap-5 border-t border-border px-4 py-2.5 text-[11px] text-muted-foreground"><span className="flex items-center gap-1"><ThumbsUp className="size-3.5" />Like</span><span className="flex items-center gap-1"><MessageCircle className="size-3.5" />Comment</span><span className="flex items-center gap-1"><Repeat2 className="size-3.5" />Repost</span></div>
                  <div className="flex flex-wrap gap-2 border-t border-border p-3">
                    <Button disabled={gen || !plats.length} onClick={approve}><Send /> Approve & schedule</Button>
                    <Button variant="outline" onClick={() => setEditing((e) => !e)}><Pencil /> {editing ? "Done" : "Edit"}</Button>
                    <Button variant="ghost" onClick={() => setDraft({ ...draft, variant: (draft.variant + 1) % 4 })}><ImageIcon /> New image</Button>
                  </div>
                </Card>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid place-items-center rounded-2xl bg-secondary/60 px-6 py-14 text-center text-sm text-muted-foreground">
                <RefreshCw className="mb-3 size-6 text-muted-foreground" /> Choose a topic and generate. The draft appears here for your approval.
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
