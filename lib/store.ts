"use client";
import { create } from "zustand";
import { JDS, POSTS, type Message, type Post } from "./data";
import type { Candidate, ScoreOpts } from "./matching";

export interface LogLine { id: number; text: string; kind: "info" | "ok" | "agent" | "warn" }
export interface AuditEvent { id: number; time: string; agent: string; text: string }

export interface RunState {
  status: "idle" | "running" | "done";
  logs: LogLine[];
  progress: number;
  counts: { scanned: number; ats: number; dice: number; monster: number };
  hits: Candidate[];
  search: string;
}

export interface CampaignRow {
  state: "queued" | "sent" | "opened" | "replied";
  verdict?: "interested" | "maybe" | "declined";
  answers?: string[];
}
export interface Campaign {
  jdId: string;
  title: string;
  ids: string[];
  questions: string[];
  rows: Record<string, CampaignRow>;
  status: "draft" | "sending" | "live" | "morning";
}

export const emptyRun = (): RunState => ({
  status: "idle", logs: [], progress: 0, counts: { scanned: 0, ats: 0, dice: 0, monster: 0 }, hits: [], search: "",
});

const clock = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

const SEED_AUDIT: AuditEvent[] = [
  { id: 1, time: "09:42", agent: "Sourcing", text: "Shortlisted 20 profiles for Data Engineer (AWS), 6 opened from ATS" },
  { id: 2, time: "09:40", agent: "Sourcing", text: "Dice session started on recruiter laptop L-03" },
  { id: 3, time: "09:12", agent: "Assistant", text: "Auto-replied to 4 general queries, 2 escalated" },
  { id: 4, time: "08:55", agent: "Triage", text: "Scored 40 applications for Senior .NET Developer" },
  { id: 5, time: "08:30", agent: "Social", text: "Draft ready for approval: Market snapshot" },
  { id: 6, time: "08:02", agent: "Screening", text: "Morning report generated, 11 of 18 candidates replied" },
];

interface App {
  jdId: string;
  jdText: string;
  setJd: (id: string) => void;
  setJdText: (t: string) => void;

  run: RunState;
  patchRun: (p: Partial<RunState> | ((r: RunState) => Partial<RunState>)) => void;
  opts: ScoreOpts;
  setOpts: (o: ScoreOpts) => void;
  answered: string[];
  answer: (q: string) => void;
  selected: string[];
  toggle: (id: string) => void;
  setSelected: (ids: string[]) => void;

  campaign: Campaign | null;
  setCampaign: (c: Campaign | null) => void;
  patchRow: (id: string, p: Partial<CampaignRow>) => void;
  patchCampaign: (p: Partial<Campaign>) => void;

  thresholds: { hi: number; lo: number };
  setThresholds: (t: { hi: number; lo: number }) => void;
  moved: Record<string, "approach" | "review" | "reject">;
  move: (id: string, band: "approach" | "review" | "reject") => void;
  contacted: string[];
  contact: (ids: string[]) => void;

  handled: string[];
  handle: (id: string) => void;
  extraMessages: Message[];
  escalate: (m: Message) => void;

  posts: Post[];
  addPost: (p: Post) => void;
  patchPost: (id: string, p: Partial<Post>) => void;

  audit: AuditEvent[];
  log: (agent: string, text: string) => void;
}

export const useApp = create<App>((set) => ({
  jdId: JDS[0].id,
  jdText: JDS[0].text,
  setJd: (id) => set({ jdId: id, jdText: JDS.find((j) => j.id === id)!.text, run: emptyRun(), selected: [], opts: {}, answered: [] }),
  setJdText: (jdText) => set({ jdText }),

  run: emptyRun(),
  patchRun: (p) => set((s) => ({ run: { ...s.run, ...(typeof p === "function" ? p(s.run) : p) } })),
  opts: {},
  setOpts: (o) => set((s) => ({ opts: { ...s.opts, ...o } })),
  answered: [],
  answer: (q) => set((s) => ({ answered: [...s.answered, q] })),
  selected: [],
  toggle: (id) => set((s) => ({ selected: s.selected.includes(id) ? s.selected.filter((x) => x !== id) : [...s.selected, id] })),
  setSelected: (selected) => set({ selected }),

  campaign: null,
  setCampaign: (campaign) => set({ campaign }),
  patchRow: (id, p) => set((s) => (s.campaign ? { campaign: { ...s.campaign, rows: { ...s.campaign.rows, [id]: { ...s.campaign.rows[id], ...p } } } } : {})),
  patchCampaign: (p) => set((s) => (s.campaign ? { campaign: { ...s.campaign, ...p } } : {})),

  thresholds: { hi: 85, lo: 50 },
  setThresholds: (thresholds) => set({ thresholds, moved: {} }),
  moved: {},
  move: (id, band) => set((s) => ({ moved: { ...s.moved, [id]: band } })),
  contacted: [],
  contact: (ids) => set((s) => ({ contacted: [...new Set([...s.contacted, ...ids])] })),

  handled: [],
  handle: (id) => set((s) => ({ handled: [...s.handled, id] })),
  extraMessages: [],
  escalate: (m) => set((s) => ({ extraMessages: [m, ...s.extraMessages] })),

  posts: POSTS,
  addPost: (p) => set((s) => ({ posts: [...s.posts, p] })),
  patchPost: (id, p) => set((s) => ({ posts: s.posts.map((x) => (x.id === id ? { ...x, ...p } : x)) })),

  audit: SEED_AUDIT,
  log: (agent, text) => set((s) => ({ audit: [{ id: s.audit.length + 1 + Math.random(), time: clock(), agent, text }, ...s.audit] })),
}));
