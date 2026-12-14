"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { CheckCheck, Flame, Mail, MessageCircle, Send, Sparkles, Zap } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/page-header";
import { FilterTabs } from "@/components/filter-tabs";
import { StatusBadge } from "@/components/status-badge";
import { CountUp } from "@/components/count-up";
import { Stat } from "@/components/stat";
import { FAQ, MESSAGES, type Lane, type Message } from "@/lib/data";
import { useApp } from "@/lib/store";
import { cn, sleep } from "@/lib/utils";

const CH = { Email: Mail, "Website chat": MessageCircle, WhatsApp: MessageCircle } as const;

export default function Assistant() {
  const { handled, handle, extraMessages, log } = useApp();
  const [lane, setLane] = useState<Lane>("hot");
  const [sel, setSel] = useState("m1");
  const [offHours, setOffHours] = useState(true);

  const all: Message[] = useMemo(
    () => [...extraMessages, ...MESSAGES].map((m) => (handled.includes(m.id) ? { ...m, lane: "filed" as Lane, why: "Handled by you." } : m)),
    [extraMessages, handled],
  );
  const inLane = all.filter((m) => m.lane === lane);
  const cur = all.find((m) => m.id === sel && m.lane === lane) ?? inLane[0];
  const count = (l: Lane) => all.filter((m) => m.lane === l).length;

  return (
    <>
      <PageHeader
        title="Assistant"
        description="Instant answers around the clock. Anything that needs a person lands in one place, so you step in only where it matters."
        actions={
          <label className="flex cursor-pointer items-center gap-3 rounded-full bg-card py-1.5 pr-2 pl-6 text-[13px] shadow-card">
            Cover my off-hours (6 pm – 9 am)
            <Switch checked={offHours} onCheckedChange={(v) => { setOffHours(v); toast(v ? "Assistant covers your off-hours" : "Assistant paused"); }} />
          </label>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-5 lg:grid-cols-4">
        {([
          ["Answered instantly", count("auto") + 14, "text-success", ""],
          ["Need a human", count("hot"), "text-destructive", ""],
          ["Filed, no action", count("filed") + 9, "text-muted-foreground", ""],
          ["Median reply time", 12, "text-primary", " sec"],
        ] as const).map(([l, v, c, suf]) => (
          <Card key={l} className="p-6"><Stat label={l} valueClass={c}><CountUp to={v} suffix={suf} duration={0.8} /></Stat></Card>
        ))}
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[320px_1fr_310px]">
        <Card>
          <div className="p-2">
            <FilterTabs
              id="lane" grow value={lane}
              onChange={(l) => { setLane(l); setSel(all.find((m) => m.lane === l)?.id ?? ""); }}
              items={[
                { value: "hot", label: "Needs you", icon: <Flame />, count: count("hot") },
                { value: "auto", label: "Auto", icon: <Zap />, count: count("auto") },
                { value: "filed", label: "Filed", icon: <CheckCheck />, count: count("filed") },
              ]}
            />
          </div>
          <ul className="max-h-[560px] space-y-0.5 overflow-y-auto px-2 pb-2">
            <AnimatePresence initial={false}>
              {inLane.map((m) => {
                const I = CH[m.channel];
                return (
                  <motion.li key={m.id} layout initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 20 }}>
                    <button onClick={() => setSel(m.id)} className={cn("flex w-full cursor-pointer items-start gap-3 rounded-xl px-3 py-3 text-left transition-colors", cur?.id === m.id ? "bg-accent" : "hover:bg-accent/50")}>
                      <Avatar name={m.from} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[13px] font-medium">{m.from}</span>
                          <span className="shrink-0 text-[11px] text-muted-foreground">{m.time}</span>
                        </div>
                        <div className="truncate text-xs">{m.subject}</div>
                        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground"><I className="size-3" />{m.channel} · {m.org}</div>
                      </div>
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
            {inLane.length === 0 && <li className="py-12 text-center text-xs text-muted-foreground">Nothing here. Nice.</li>}
          </ul>
        </Card>

        <AnimatePresence mode="wait">
          {cur ? <Detail key={cur.id} m={cur} onSend={() => { handle(cur.id); log("Assistant", `Reply sent to ${cur.from}`); toast.success(`Reply sent to ${cur.from}`); }} /> : <div />}
        </AnimatePresence>

        <Chat />
      </div>
    </>
  );
}

function Detail({ m, onSend }: { m: Message; onSend: () => void }) {
  const [text, setText] = useState(m.reply);
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
      <Card>
        <div className="flex items-start gap-4 p-6">
          <Avatar name={m.from} className="size-11" />
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold tracking-tight">{m.subject}</h2>
            <p className="text-xs text-muted-foreground">{m.from} · {m.org} · {m.time}</p>
          </div>
          <StatusBadge status={m.lane} />
        </div>
        <p className="mx-6 rounded-lg bg-secondary/60 p-4 text-sm leading-relaxed">{m.body}</p>

        <div className="mx-6 mt-4 flex items-start gap-3 rounded-xl bg-primary/6 p-4 text-[13px]">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
          <div className="flex-1"><b className="text-primary">Why this lane · </b>{m.why}</div>
          <div className="w-24 shrink-0 text-right text-[11px] text-muted-foreground">Confidence <b className="num text-foreground">{Math.round(m.confidence * 100)}%</b>
            <div className="mt-1 h-1 overflow-hidden rounded-full bg-border"><motion.div className="h-full rounded-full bg-primary" initial={{ width: 0 }} animate={{ width: `${m.confidence * 100}%` }} /></div>
          </div>
        </div>

        <div className="p-6">
          {m.reply ? (
            <>
              <div className="mb-2 text-[13px] font-semibold">{m.lane === "auto" ? "Reply sent automatically" : "Suggested reply"}</div>
              <Textarea value={text} onChange={(e) => setText(e.target.value)} disabled={m.lane !== "hot"} className="h-28 leading-relaxed" />
              {m.lane === "hot" && (
                <div className="mt-3 flex gap-2">
                  <Button onClick={onSend}><Send /> Approve & send</Button>
                  <Button variant="outline" onClick={() => toast("Draft saved")}>Save draft</Button>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No reply needed. The ATS record was updated automatically.</p>
          )}
        </div>
      </Card>
    </motion.div>
  );
}

type Msg = { who: "me" | "bot"; text: string; hot?: boolean };
const SUGGEST = ["Are you hiring for remote roles?", "What happens after you submit my profile?", "What rate can I expect for .NET?", "Please delete my data"];

function Chat() {
  const escalate = useApp((s) => s.escalate);
  const log = useApp((s) => s.log);
  const [msgs, setMsgs] = useState<Msg[]>([{ who: "bot", text: "Hi! I'm the assistant for Your Company. Ask me about open roles or our process." }]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const n = useRef(0);

  useEffect(() => { box.current?.scrollTo({ top: 1e5, behavior: "smooth" }); }, [msgs, typing]);

  const ask = async (q: string) => {
    if (!q.trim() || typing) return;
    setMsgs((m) => [...m, { who: "me", text: q }]);
    setInput(""); setTyping(true);
    await sleep(800 + Math.random() * 500);
    const f = FAQ.find((x) => x.match.test(q));
    const text = f?.answer ?? "Thanks for your message. I've passed it to a recruiter, who will reply shortly.";
    const hot = f?.hot ?? !f;
    setTyping(false);
    setMsgs((m) => [...m, { who: "bot", text, hot }]);
    if (hot) {
      escalate({ id: `x${++n.current}-${Date.now()}`, from: "Website visitor", org: "Website chat", channel: "Website chat", subject: q.length > 44 ? q.slice(0, 44) + "…" : q, body: q, time: "now", lane: "hot", why: f ? "Matched an escalation rule: rate, scheduling or a data request." : "No confident answer. Passed to a human.", reply: text, confidence: f ? 0.78 : 0.41 });
      log("Assistant", `Escalated a chat message: "${q.slice(0, 40)}"`);
      toast.warning("Escalated to “Needs you”");
    }
  };

  return (
    <Card className="xl:sticky xl:top-24">
      <CardHeader title="Website chat" action={<Badge variant="success">Try it live</Badge>} />
      <div ref={box} className="mx-3 h-72 space-y-2 overflow-y-auto rounded-lg bg-secondary/60 p-3">
        {msgs.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={cn("flex", m.who === "me" && "justify-end")}>
            <div className={cn("max-w-[88%] rounded-2xl px-3 py-2 text-[13px] leading-snug", m.who === "me" ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-md bg-card shadow-card")}>
              {m.text}
              {m.hot && <div className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-destructive"><Flame className="size-3" /> Flagged for a recruiter</div>}
            </div>
          </motion.div>
        ))}
        {typing && <div className="flex gap-1 px-2 py-3">{[0, 1, 2].map((i) => <motion.span key={i} className="size-1.5 rounded-full bg-muted-foreground" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15 }} />)}</div>}
      </div>
      <div className="flex flex-wrap gap-1.5 px-3 pt-3">
        {SUGGEST.map((s) => <button key={s} onClick={() => ask(s)} className="cursor-pointer rounded-full bg-secondary px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">{s}</button>)}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex gap-2 p-3">
        <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type as a candidate…" className="text-[13px]" />
        <Button type="submit" size="icon" aria-label="Send"><Send /></Button>
      </form>
    </Card>
  );
}
