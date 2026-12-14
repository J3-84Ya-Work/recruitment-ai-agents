"use client";
/** Scripted agent runs. The scoring is real; only the portal I/O is simulated. */
import { DEFAULT_QUESTIONS, POOL, PORTAL_STATS, jdById } from "./data";
import { booleanString, parseJD, scoreCandidate, type Candidate } from "./matching";
import { useApp, emptyRun, type Campaign, type CampaignRow } from "./store";
import { sleep } from "./utils";

let runId = 0;

export async function runSourcing() {
  const me = ++runId;
  const alive = () => me === runId;
  const { patchRun, jdText, log, jdId } = useApp.getState();
  let n = 0;
  const say = (text: string, kind: "info" | "ok" | "agent" | "warn" = "info") =>
    patchRun((r) => ({ logs: [...r.logs, { id: ++n, text, kind }] }));

  patchRun({ ...emptyRun(), status: "running" });
  useApp.setState({ selected: [], answered: [], opts: {} });

  const jd = parseJD(jdText);
  const base = POOL.map((c) => ({ c, t: scoreCandidate(c, jd).total }));
  const hits = base.filter((x) => x.t >= 45).sort((a, b) => b.t - a.t).map((x) => x.c);
  const by = (src: Candidate["source"]) => hits.filter((c) => c.source === src).length;

  const step = async (text: string, progress: number, ms: number, kind: "info" | "ok" | "agent" | "warn" = "info") => {
    if (!alive()) return false;
    say(text, kind);
    patchRun({ progress });
    await sleep(ms);
    return alive();
  };
  const tick = async (key: "ats" | "dice" | "monster", total: number, scanned: number, ms: number) => {
    const frames = 12;
    for (let i = 1; i <= frames; i++) {
      if (!alive()) return;
      patchRun((r) => ({
        counts: { ...r.counts, [key]: Math.round((total * i) / frames), scanned: r.counts.scanned + Math.round(scanned / frames) },
      }));
      await sleep(ms / frames);
    }
  };

  if (!(await step("Reading the job description…", 4, 700, "agent"))) return;
  if (!(await step(`Extracted ${jd.required.length} required skills, ${jd.minYears}–${jd.maxYears} yrs, ${jd.location}${jd.remote ? " (remote ok)" : ""}`, 12, 800, "ok"))) return;
  if (!(await step(`Search string: ${booleanString(jd)}`, 20, 900))) return;
  if (!(await step("Checking your ATS first, so no portal credit is spent twice…", 28, 300, "agent"))) return;
  await tick("ats", by("ats"), PORTAL_STATS.ats, 1100);
  if (!(await step(`ATS: ${by("ats")} profile matches, all open for free`, 42, 500, "ok"))) return;
  if (!(await step("Dice: signed in on recruiter laptop L-03 with your login", 50, 700, "agent"))) return;
  await tick("dice", by("dice"), PORTAL_STATS.dice, 1300);
  const saved = hits.filter((c) => c.source !== "ats" && c.inAts).length;
  if (!(await step(`Dice: ${by("dice")} matches. ${saved} already in your ATS, opening those there instead`, 68, 600, "warn"))) return;
  if (!(await step("Monster: signed in, mirroring the same search pattern", 74, 700, "agent"))) return;
  await tick("monster", by("monster"), PORTAL_STATS.monster, 1100);
  if (!(await step(`Monster: ${by("monster")} matches`, 86, 400, "ok"))) return;
  if (!(await step("Removing duplicates and scoring every profile against the JD…", 92, 900, "agent"))) return;
  if (!alive()) return;
  say(`Done. Ranked ${hits.length} candidates. Top 20 ready for review.`, "ok");
  patchRun({ progress: 100, status: "done", hits, search: booleanString(jd) });
  log("Sourcing", `Shortlisted top 20 for ${jdById(jdId).client} · ${jd.title}, ${saved} opened from ATS`);
}

/* ───────────────────────── Screening ───────────────────────── */

const hash = (s: string) => [...s].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5381);

function finalFor(c: Candidate, qs: string[]): CampaignRow {
  const h = hash(c.id) % 100;
  if (h < 30) return { state: "opened" };
  const verdict = h < 66 ? "interested" : h < 84 ? "maybe" : "declined";
  const notice = ["Immediately", "2 weeks", "2 weeks", "30 days"][h % 4];
  const answers = qs.map((q) =>
    /rate/i.test(q) ? c.rate :
    /start|notice/i.test(q) ? notice :
    /open to/i.test(q) ? (verdict === "declined" ? "Not at the moment." : verdict === "maybe" ? "Prefer remote, but open to discuss." : "Yes, happy with that.") :
    c.skills.slice(0, 3).join(", ") + " (current role)",
  );
  return { state: "replied", verdict, answers };
}

export function createCampaign(ids: string[], jdId: string) {
  const rows: Campaign["rows"] = Object.fromEntries(ids.map((id) => [id, { state: "queued" } as CampaignRow]));
  const jd = jdById(jdId);
  const parsed = parseJD(jd.text);
  const questions = DEFAULT_QUESTIONS.map((q) => q.replace("{mode}", jd.mode.toLowerCase()).replace("{city}", jd.location));
  const { setCampaign, log } = useApp.getState();
  setCampaign({ jdId, title: parsed.title, ids, questions, rows, status: "draft" });
  log("Screening", `Campaign created for ${parsed.title}: ${ids.length} candidates`);
}

export function sendCampaign() {
  const { campaign, patchRow, patchCampaign, log } = useApp.getState();
  if (!campaign) return;
  const { ids, questions } = campaign;
  patchCampaign({ status: "sending" });
  ids.forEach((id, i) => {
    const c = POOL.find((p) => p.id === id)!;
    const t0 = 250 + i * 160;
    setTimeout(() => patchRow(id, { state: "sent" }), t0);
    setTimeout(() => patchRow(id, { state: "opened" }), t0 + 1200 + (hash(id) % 1800));
    const fin = finalFor(c, questions);
    if (fin.state === "replied") setTimeout(() => patchRow(id, fin), t0 + 3500 + (hash(id) % 6000));
  });
  setTimeout(() => {
    patchCampaign({ status: "live" });
    log("Screening", `Emails sent to ${ids.length} candidates`);
  }, 400 + ids.length * 160);
}

export function fastForward() {
  const { campaign, patchCampaign, log } = useApp.getState();
  if (!campaign) return;
  const rows = Object.fromEntries(
    campaign.ids.map((id) => [id, finalFor(POOL.find((c) => c.id === id)!, campaign.questions)]),
  );
  patchCampaign({ rows, status: "morning" });
  log("Screening", "Morning report generated");
}
