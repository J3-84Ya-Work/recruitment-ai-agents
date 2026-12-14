"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Database, Globe, Lock, Mail, MessageCircle, Phone, Share2, Users, type LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { FilterTabs } from "@/components/filter-tabs";
import { StatusBadge } from "@/components/status-badge";
import { INTEGRATIONS } from "@/lib/data";
import { useApp } from "@/lib/store";

const ICON: Record<string, LucideIcon> = { ats: Database, dice: Globe, monster: Globe, linkedin: Users, mail: Mail, whatsapp: MessageCircle, voice: Phone, social: Share2 };

const GUARDS = [
  ["A recruiter approves before any outreach", "Emails, bulk sends and posts wait for a human click.", true, true],
  ["Respect each portal's terms", "Official APIs wherever they exist. Agents work through your own logins.", true, true],
  ["Log every agent action", "Searches, opens, sends and replies are written to the audit log below.", true, true],
  ["Keep candidate data inside your ATS and AWS", "Nothing is stored in a shared vendor pool.", true, false],
] as const;

export default function Integrations() {
  const audit = useApp((s) => s.audit);
  const [agent, setAgent] = useState("all");
  const agents = ["all", ...new Set(audit.map((a) => a.agent))];
  const rows = audit.filter((a) => agent === "all" || a.agent === agent);

  return (
    <>
      <PageHeader
        title="Integrations"
        description="Standalone for now. When you are ready, the app connects to your ATS API and database, and every agent action stays on the record."
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {INTEGRATIONS.map((it, i) => {
          const I = ICON[it.id];
          return (
            <motion.div key={it.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Card className="h-full p-6">
                <div className="flex items-start justify-between">
                  <span className="grid size-10 place-items-center rounded-[11px] bg-secondary text-foreground"><I className="size-5" /></span>
                  <StatusBadge status={it.status} />
                </div>
                <div className="mt-4 text-sm font-semibold">{it.name}</div>
                <div className="text-xs text-muted-foreground">{it.kind}</div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{it.detail}</p>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_1.1fr]">
        <Card>
          <CardHeader title="Your ATS connection" action={<Badge variant="warning">Sample data</Badge>} />
          <CardContent className="space-y-3">
            <label className="block text-xs text-muted-foreground">API base URL
              <Input disabled placeholder="https://<your-ats-host>/api/…" className="mt-1.5 font-mono text-xs" />
            </label>
            <label className="block text-xs text-muted-foreground">Database (read-only connection)
              <Input disabled placeholder="Provided by your team when we connect" className="mt-1.5 font-mono text-xs" />
            </label>
            <p className="text-xs leading-relaxed text-muted-foreground">Reads: candidates, requirements, statuses. Writes: shortlists, screening answers, triage scores. All sample data lives in one file today, so connecting the real ATS replaces that file only.</p>
            <Button variant="outline" onClick={() => toast("Connection test is available once ATS credentials are shared.")}>Test connection</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Guardrails" />
          <ul className="divide-y divide-border px-6 pb-2">
            {GUARDS.map(([t, d, on, locked]) => (
              <li key={t} className="flex items-center gap-4 py-3.5">
                <div className="flex-1"><div className="text-[13px] font-medium">{t}</div><div className="text-xs text-muted-foreground">{d}</div></div>
                {locked && <Lock className="size-3.5 text-muted-foreground" aria-label="Always on" />}
                <Switch defaultChecked={on} disabled={locked} />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader title="Audit log" description="Every agent action, newest first. Updates live as you use the demo." action={<FilterTabs id="audit" value={agent} onChange={setAgent} items={agents.map((a) => ({ value: a, label: a === "all" ? "All" : a }))} />} />
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent"><TableHead className="pl-6">Time</TableHead><TableHead>Agent</TableHead><TableHead className="pr-6">Action</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {rows.slice(0, 14).map((e) => (
              <TableRow key={e.id}>
                <TableCell className="num pl-6 text-xs text-muted-foreground">{e.time}</TableCell>
                <TableCell><Badge variant="primary">{e.agent}</Badge></TableCell>
                <TableCell className="pr-6">{e.text}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
