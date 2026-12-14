/**
 * Sample data layer. Everything the UI reads lives here, so wiring the real
 * ATS (Django API / database) means replacing these exports, nothing else.
 * All people, clients and numbers are fictional.
 */
import type { Candidate } from "./matching";
import { rng, shuffle } from "./utils";

export const APP_NAME = "Recruitment Agents";
export const ORG_NAME = "Your Company";

/* ───────────────────────── Job descriptions ───────────────────────── */

export interface JD {
  id: string;
  client: string;
  location: string;
  mode: string;
  openings: number;
  rate: string;
  text: string;
}

interface Stack {
  key: string;
  title: string;
  client: string;
  city: string;
  mode: string;
  years: string;
  openings: number;
  rate: string;
  resp: string[];
  req: string[];
  nice: string[];
  titles: string[];
  extra: string[];
}

const STACKS: Stack[] = [
  {
    key: "dotnet", title: "Senior .NET Developer", client: "Northwind Health", city: "Dallas", mode: "Hybrid", years: "6-9", openings: 3, rate: "$62-72/hr",
    resp: ["Design and build REST APIs on ASP.NET", "Own microservices deployed on Azure", "Work with SQL Server and Entity Framework"],
    req: [".NET Core", "C#", "ASP.NET", "Entity Framework", "SQL Server", "Azure", "Microservices", "REST APIs"],
    nice: ["Docker", "Kubernetes", "CI/CD"],
    titles: ["Senior .NET Developer", ".NET Full Stack Developer", "C# Software Engineer", ".NET Core Backend Engineer", "Lead .NET Developer"],
    extra: ["Angular", "TypeScript", "JavaScript"],
  },
  {
    key: "java", title: "Java Full Stack Engineer", client: "Atlas Bank", city: "Charlotte", mode: "On-site", years: "5-8", openings: 2, rate: "$60-70/hr",
    resp: ["Build payment services in Java and Spring Boot", "Integrate event streams with Kafka", "Ship a React front end"],
    req: ["Java", "Spring Boot", "Microservices", "REST APIs", "Kafka", "AWS", "PostgreSQL"],
    nice: ["React", "Docker", "CI/CD"],
    titles: ["Java Full Stack Engineer", "Senior Java Developer", "Spring Boot Developer", "Java Backend Engineer", "Full Stack Java Developer"],
    extra: ["JavaScript", "Linux", "SQL"],
  },
  {
    key: "data", title: "Data Engineer (AWS)", client: "Helio Logistics", city: "Austin", mode: "Remote", years: "4-7", openings: 2, rate: "$58-68/hr",
    resp: ["Build batch and streaming pipelines", "Model data in Snowflake", "Orchestrate workflows with Airflow"],
    req: ["Python", "SQL", "Spark", "AWS", "Airflow", "ETL", "Snowflake"],
    nice: ["Terraform", "Kafka", "Docker"],
    titles: ["Data Engineer", "Senior Data Engineer", "AWS Data Engineer", "Big Data Engineer", "Analytics Engineer"],
    extra: ["Linux", "CI/CD", "PostgreSQL"],
  },
  {
    key: "frontend", title: "React Front-End Engineer", client: "Tailspin Retail", city: "Seattle", mode: "Hybrid", years: "4-7", openings: 2, rate: "$55-65/hr",
    resp: ["Build a design-system-driven storefront", "Own performance and accessibility", "Partner with backend teams on REST APIs"],
    req: ["React", "TypeScript", "JavaScript", "Redux", "Jest", "REST APIs"],
    nice: ["Cypress", "CI/CD", "Docker"],
    titles: ["React Front-End Engineer", "Senior UI Developer", "Front-End Developer", "React Developer", "UI Engineer"],
    extra: ["Angular", "Linux", "Python"],
  },
  {
    key: "devops", title: "DevOps Engineer", client: "Brightwave Energy", city: "Atlanta", mode: "Remote", years: "5-8", openings: 1, rate: "$65-75/hr",
    resp: ["Run Kubernetes clusters on AWS", "Own CI/CD pipelines", "Automate infrastructure with Terraform"],
    req: ["AWS", "Terraform", "Kubernetes", "Docker", "CI/CD", "Linux", "Python"],
    nice: ["Azure", "Kafka"],
    titles: ["DevOps Engineer", "Senior DevOps Engineer", "Cloud Engineer", "Site Reliability Engineer", "Platform Engineer"],
    extra: ["Java", "SQL", "Spring Boot"],
  },
  {
    key: "qa", title: "QA Automation Engineer", client: "Meridian Insurance", city: "Chicago", mode: "Hybrid", years: "4-7", openings: 2, rate: "$50-60/hr",
    resp: ["Build UI and API automation suites", "Plug tests into the release pipeline", "Triage failures with developers"],
    req: ["Selenium", "Test Automation", "API Testing", "Java", "CI/CD", "SQL"],
    nice: ["Cypress", "Python"],
    titles: ["QA Automation Engineer", "SDET", "Senior QA Engineer", "Test Automation Lead", "Automation Test Engineer"],
    extra: ["JavaScript", "Linux", "Docker"],
  },
];

export const JDS: JD[] = STACKS.map((s) => ({
  id: s.key,
  client: s.client,
  location: s.city,
  mode: s.mode,
  openings: s.openings,
  rate: s.rate,
  text: [
    s.title,
    `Client: ${s.client} · ${s.city} (${s.mode})`,
    "",
    `We are looking for a ${s.title} with ${s.years} years of experience.`,
    "",
    "Responsibilities",
    ...s.resp.map((r) => `- ${r}`),
    "",
    "Requirements",
    `- ${s.years} years of professional experience`,
    `- Hands-on with ${s.req.join(", ")}`,
    "",
    "Nice to have",
    `- ${s.nice.join(", ")}`,
  ].join("\n"),
}));

export const jdById = (id: string) => JDS.find((j) => j.id === id) ?? JDS[0];

/* ───────────────────────── Candidate pool ───────────────────────── */

const FIRST = ["Aarav", "Priya", "Daniel", "Sofia", "Marcus", "Ananya", "Liam", "Mei", "Rohan", "Hannah", "Carlos", "Neha", "Ethan", "Fatima", "Kevin", "Isha", "Tyler", "Leila", "Arjun", "Grace", "Samir", "Olivia", "Vikram", "Nora", "Jamal", "Kavya", "Owen", "Zara", "Diego", "Meera"];
const LAST = ["Mehta", "Iyer", "Carter", "Nguyen", "Reddy", "Patel", "Brooks", "Khan", "Nair", "Foster", "Joshi", "Alvarez", "Sharma", "Bennett", "Rao", "Cohen", "Verma", "Hughes", "Menon", "Park", "Kapoor", "Reyes", "Gill", "Tran", "Das", "Murphy", "Bose", "Wright", "Shah", "Lopez"];
const CITIES = ["Dallas, TX", "Plano, TX", "Austin, TX", "Charlotte, NC", "Atlanta, GA", "Chicago, IL", "Seattle, WA", "Denver, CO", "New York, NY", "Raleigh, NC", "Remote"];
const STATE: Record<string, string> = { Dallas: "TX", Charlotte: "NC", Austin: "TX", Seattle: "WA", Atlanta: "GA", Chicago: "IL" };
const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length)];

function buildPool(): Candidate[] {
  const r = rng(2610);
  const out: Candidate[] = [];
  let n = 0;
  for (const s of STACKS) {
    const [yMin, yMax] = s.years.split("-").map(Number);
    for (let i = 0; i < 40; i++) {
      const tier = r();
      // A: near-perfect, B: gaps, C: weak overlap
      const drop = tier < 0.3 ? Math.floor(r() * 2) : tier < 0.65 ? 2 + Math.floor(r() * 2) : 4 + Math.floor(r() * 2);
      const core = shuffle(s.req, r).slice(0, Math.max(1, s.req.length - drop));
      const nice = s.nice.filter(() => r() < 0.45);
      const extra = s.extra.filter(() => r() < 0.4);
      const first = FIRST[n % FIRST.length];
      const last = LAST[(n * 7 + Math.floor(n / FIRST.length)) % LAST.length];
      const source = r() < 0.34 ? "ats" : r() < 0.52 ? "dice" : "monster";
      out.push({
        id: `c${n++}`,
        name: `${first} ${last}`,
        title: pick(r, s.titles),
        years: tier < 0.3 ? yMin + Math.floor(r() * (yMax - yMin + 1)) : Math.max(2, yMin - 2 + Math.floor(r() * (yMax - yMin + 6))),
        location: r() < 0.5 ? `${s.city}, ${STATE[s.city]}` : pick(r, CITIES),
        skills: [...new Set([...core, ...nice, ...extra])],
        source,
        inAts: source === "ats" || r() < 0.3,
        activeDays: 1 + Math.floor(r() * r() * 70),
        rate: `$${48 + Math.floor(r() * 28)}/hr`,
        email: `${first}.${last}@example.com`.toLowerCase(),
      });
    }
  }
  return out;
}
export const POOL = buildPool();

export const PORTAL_STATS = { ats: 782431, dice: 1284, monster: 962 };

/* ───────────────────────── Requirements (client demand) ───────────────────────── */

export interface Requirement {
  id: string;
  jdId: string | null;
  title: string;
  client: string;
  location: string;
  openings: number;
  posted: string;
  portal: string;
  coverage: "uncovered" | "partial" | "covered";
  recruiters: number;
  submitted: number;
  priority: "high" | "medium" | "low";
  rate: string;
}

const COVER: Requirement["coverage"][] = ["uncovered", "uncovered", "partial", "uncovered", "partial", "uncovered"];
const POSTED = ["38 min ago", "2 h ago", "5 h ago", "Yesterday", "Yesterday", "2 days ago"];
const PRIO: Requirement["priority"][] = ["high", "high", "medium", "high", "medium", "low"];
const PORTALS = ["Northwind portal", "Atlas vendor hub", "Helio supplier portal", "Tailspin VMS", "Brightwave portal", "Meridian VMS"];

export const REQUIREMENTS: Requirement[] = [
  ...STACKS.map((s, i): Requirement => ({
    id: `r${i + 1}`, jdId: s.key, title: s.title, client: s.client, location: `${s.city} · ${s.mode}`, openings: s.openings,
    posted: POSTED[i], portal: PORTALS[i], coverage: COVER[i], recruiters: COVER[i] === "partial" ? 1 : 0, submitted: COVER[i] === "partial" ? 2 : 0,
    priority: PRIO[i], rate: s.rate,
  })),
  { id: "r7", jdId: null, title: "Salesforce Admin", client: "Northwind Health", location: "Remote", openings: 1, posted: "3 days ago", portal: "Northwind portal", coverage: "covered", recruiters: 2, submitted: 6, priority: "low", rate: "$48-56/hr" },
  { id: "r8", jdId: null, title: "Business Analyst", client: "Atlas Bank", location: "Charlotte · On-site", openings: 2, posted: "3 days ago", portal: "Atlas vendor hub", coverage: "covered", recruiters: 2, submitted: 9, priority: "medium", rate: "$50-60/hr" },
  { id: "r9", jdId: null, title: "ServiceNow Developer", client: "Meridian Insurance", location: "Chicago · Hybrid", openings: 1, posted: "4 days ago", portal: "Meridian VMS", coverage: "covered", recruiters: 1, submitted: 4, priority: "medium", rate: "$60-68/hr" },
  { id: "r10", jdId: null, title: "Scrum Master", client: "Tailspin Retail", location: "Seattle · Hybrid", openings: 1, posted: "5 days ago", portal: "Tailspin VMS", coverage: "covered", recruiters: 1, submitted: 3, priority: "low", rate: "$55-62/hr" },
];

/* ───────────────────────── Applicants (inbound applies) ───────────────────────── */

export interface Applicant {
  id: string;
  name: string;
  title: string;
  years: number;
  location: string;
  skills: string[];
  activeDays: number;
  rate: string;
  email: string;
  via: "Dice post" | "LinkedIn post" | "Email" | "Careers page";
  received: string;
  snippet: string;
}

function buildApplicants(): Applicant[] {
  const r = rng(77);
  const dn = STACKS[0];
  const others = STACKS.slice(1);
  const via: Applicant["via"][] = ["Dice post", "LinkedIn post", "Email", "Careers page"];
  const out: Applicant[] = [];
  const mk = (i: number, kind: "strong" | "medium" | "weak"): Applicant => {
    const first = FIRST[(i * 13 + 3) % FIRST.length];
    const last = LAST[(i * 17 + 5 + Math.floor(i / 30)) % LAST.length];
    let skills: string[]; let years: number; let title: string; let location: string;
    if (kind === "strong") {
      skills = shuffle(dn.req, r).slice(0, dn.req.length - Math.floor(r() * 2)).concat(dn.nice.filter(() => r() < 0.6));
      years = 6 + Math.floor(r() * 4); title = pick(r, dn.titles); location = r() < 0.7 ? "Dallas, TX" : "Plano, TX";
    } else if (kind === "medium") {
      skills = shuffle(dn.req, r).slice(0, 5 + Math.floor(r() * 3)).concat(dn.extra.filter(() => r() < 0.5));
      years = 3 + Math.floor(r() * 8); title = pick(r, dn.titles); location = pick(r, ["Dallas, TX", "Austin, TX", "Remote", "Atlanta, GA", "Plano, TX"]);
    } else {
      const o = pick(r, others);
      skills = shuffle(o.req, r).slice(0, 4);
      years = 2 + Math.floor(r() * 9); title = pick(r, o.titles); location = pick(r, CITIES);
    }
    const lead = skills.slice(0, 3).join(", ");
    return {
      id: `a${i}`, name: `${first} ${last}`, title, years, location, skills: [...new Set(skills)],
      activeDays: 1 + Math.floor(r() * 20), rate: `$${50 + Math.floor(r() * 25)}/hr`, email: `${first}.${last}@example.com`.toLowerCase(),
      via: pick(r, via), received: `${1 + Math.floor(r() * 47)}h ago`,
      snippet: `${years} years as ${title}. Recent work: ${lead}. ${kind === "weak" ? "Looking to move into a new stack." : "Led delivery of customer-facing services and mentored junior engineers."}`,
    };
  };
  let i = 0;
  for (let k = 0; k < 6; k++) out.push(mk(i++, "strong"));
  for (let k = 0; k < 14; k++) out.push(mk(i++, "medium"));
  for (let k = 0; k < 20; k++) out.push(mk(i++, "weak"));
  return shuffle(out, r);
}
export const APPLICANTS = buildApplicants();

/* ───────────────────────── Screening ───────────────────────── */

export const DEFAULT_QUESTIONS = [
  "Are you open to a {mode} role in {city}?",
  "What is your expected hourly rate?",
  "When could you start? (notice period)",
  "Which of the listed skills have you used most recently?",
];

/* ───────────────────────── Assistant inbox ───────────────────────── */

export type Lane = "hot" | "auto" | "filed";
export interface Message {
  id: string;
  from: string;
  org: string;
  channel: "Email" | "Website chat" | "WhatsApp";
  subject: string;
  body: string;
  time: string;
  lane: Lane;
  why: string;
  reply: string;
  confidence: number;
}

export const MESSAGES: Message[] = [
  { id: "m1", from: "Priya Nair", org: "Candidate · Senior .NET Developer", channel: "Email", subject: "Re: Senior .NET Developer, interested", body: "Hi, yes I am interested. My rate is $65/hr on C2C, 2 weeks notice. Could you share the client name and whether the role is open to remote work?", time: "06:12", lane: "hot", why: "Candidate asks for the client name and rate terms. Needs a recruiter.", reply: "Hi Priya, thank you. Sharing client details is something I handle personally. I will call you at 10:00 with the full picture and the remote policy.", confidence: 0.62 },
  { id: "m2", from: "Daniel Wu", org: "Client · Atlas Bank", channel: "Email", subject: "Need 2 more Java profiles by Wednesday", body: "Following up on the Java Full Stack role. Can you send two more profiles by Wednesday? Our hiring manager is flexible on the Spring Boot version.", time: "05:48", lane: "hot", why: "Client deadline and scope change. Needs a recruiter decision.", reply: "Hi Daniel, understood. We will send two additional profiles by Tuesday evening. I will confirm the shortlist this afternoon.", confidence: 0.7 },
  { id: "m3", from: "Marcus Lee", org: "Candidate · Data Engineer", channel: "WhatsApp", subject: "Reschedule interview", body: "Can we move my interview with Helio to Thursday 3pm? I have a conflict tomorrow.", time: "Yesterday", lane: "hot", why: "Scheduling change touches a client calendar.", reply: "Hi Marcus, noted. I will check Thursday 3pm with the client and confirm within the hour.", confidence: 0.58 },
  { id: "m4", from: "Unknown visitor", org: "Website chat", channel: "Website chat", subject: "Please remove me from your database", body: "I did not apply for anything. Please delete my details from your system.", time: "Yesterday", lane: "hot", why: "Data deletion request. Compliance owner must handle it.", reply: "We have received your request and a team member will confirm the removal within 2 working days.", confidence: 0.81 },
  { id: "m5", from: "Anita Rao", org: "Candidate", channel: "Email", subject: "What happens after submission?", body: "Once you submit my profile to the client, what is the usual timeline for feedback?", time: "06:30", lane: "auto", why: "General process question. Answered from FAQ.", reply: "Hi Anita, clients usually respond within 2 to 4 working days. We update you as soon as we hear back, whether positive or not.", confidence: 0.94 },
  { id: "m6", from: "Rahul Verma", org: "Website chat", channel: "Website chat", subject: "Do you hire remote roles?", body: "Are there remote positions available for data engineers?", time: "03:05", lane: "auto", why: "Open-roles question. Answered with live remote roles.", reply: "Yes, we currently have a remote Data Engineer (AWS) opening. Share your CV and a recruiter will be in touch.", confidence: 0.91 },
  { id: "m7", from: "Sneha Kulkarni", org: "Candidate", channel: "WhatsApp", subject: "Is W2 available?", body: "Do you offer W2 or only contract roles?", time: "02:40", lane: "auto", why: "Terms differ per role. Safe holding reply, recruiter follows up.", reply: "It depends on the role and client. A recruiter will confirm the options for the roles that match your profile.", confidence: 0.88 },
  { id: "m8", from: "Sam Carter", org: "Candidate", channel: "Email", subject: "Already placed, thanks", body: "Thanks for reaching out. I accepted another offer last week.", time: "Mon", lane: "filed", why: "No action needed. Marked unavailable in the ATS.", reply: "", confidence: 0.97 },
  { id: "m9", from: "TalentWeekly", org: "Newsletter", channel: "Email", subject: "This week in IT staffing", body: "Market notes and rate benchmarks for Q4.", time: "Mon", lane: "filed", why: "Newsletter. Archived.", reply: "", confidence: 0.99 },
  { id: "m10", from: "Zenith Software", org: "Vendor", channel: "Email", subject: "Partnership proposal", body: "We would like to offer our offshore development services.", time: "Sun", lane: "filed", why: "Cold vendor outreach. Already replied with the standard decline.", reply: "", confidence: 0.9 },
];

export const FAQ: { match: RegExp; answer: string; hot?: boolean }[] = [
  { match: /(remove|delete).*(data|details|me)|unsubscribe/i, answer: "I have logged your request and passed it to our compliance team. You will get a confirmation within 2 working days.", hot: true },
  { match: /rate|salary|pay|ctc|compensation/i, answer: "Rates depend on the role and your experience. I have flagged this for a recruiter who will discuss it with you directly.", hot: true },
  { match: /interview|schedule|reschedule|slot/i, answer: "Scheduling needs a recruiter. I have marked this as urgent and someone will confirm shortly.", hot: true },
  { match: /remote|hybrid|on-?site|location/i, answer: "We have remote, hybrid and on-site roles. Right now we are hiring for a remote Data Engineer (AWS) and a hybrid Senior .NET Developer in Dallas." },
  { match: /open|job|role|position|vacanc|hiring|opening/i, answer: "Open roles this week: Senior .NET Developer, Java Full Stack Engineer, Data Engineer (AWS), React Front-End Engineer, DevOps Engineer and QA Automation Engineer. Which one fits you?" },
  { match: /process|after|timeline|how long|feedback|submission/i, answer: "After we submit your profile, clients usually reply within 2 to 4 working days. We keep you updated at every step." },
  { match: /w2|c2c|1099|visa|h1b|contract/i, answer: "Engagement terms depend on the client and the role. A recruiter will confirm what is available for the roles that match you." },
  { match: /hi|hello|hey|good (morning|evening)/i, answer: "Hello! I am the assistant for Your Company. I can help with open roles, our process and general questions." },
  { match: /thank/i, answer: "You are welcome! Anything else I can help with?" },
];

/* ───────────────────────── Social ───────────────────────── */

export interface Topic { id: string; label: string; why: string; tag: string }
export const TOPICS: Topic[] = [
  { id: "t1", label: "Q4 hiring push: why tech teams are hiring now", why: "Seasonal demand, trending on LinkedIn", tag: "Trending" },
  { id: "t2", label: "How AI is changing the first week of a hiring process", why: "Matches your own product story", tag: "Thought leadership" },
  { id: "t3", label: "We are hiring: Senior .NET Developers in Dallas", why: "Open requirement with no coverage", tag: "Open role" },
  { id: "t4", label: "3 resume red flags recruiters spot in 30 seconds", why: "High-engagement evergreen format", tag: "Evergreen" },
];

export interface Post {
  id: string;
  title: string;
  body: string;
  day: number; // 0 = Monday
  time: string;
  platforms: string[];
  status: "scheduled" | "draft" | "published";
  tint: number;
}

export const POSTS: Post[] = [
  { id: "p1", title: "Hiring: Java Full Stack", body: "Atlas Bank is growing its payments team in Charlotte. If you live in Spring Boot and Kafka, we want to talk.", day: 0, time: "10:00", platforms: ["LinkedIn"], status: "scheduled", tint: 1 },
  { id: "p2", title: "Interview prep tip", body: "Three questions to ask your interviewer that make you instantly memorable.", day: 1, time: "09:30", platforms: ["LinkedIn", "X"], status: "scheduled", tint: 5 },
  { id: "p3", title: "Remote Data Engineer", body: "Fully remote Data Engineer role on AWS. Snowflake, Airflow, Spark. Apply today.", day: 2, time: "11:00", platforms: ["LinkedIn", "Facebook"], status: "scheduled", tint: 3 },
  { id: "p4", title: "Market snapshot", body: "Contract rates for cloud roles rose 6% this quarter. What that means for you.", day: 4, time: "08:45", platforms: ["LinkedIn"], status: "draft", tint: 2 },
];

/* ───────────────────────── Integrations & audit ───────────────────────── */

export interface Integration {
  id: string;
  name: string;
  detail: string;
  status: "connected" | "planned" | "next";
  kind: string;
}

export const INTEGRATIONS: Integration[] = [
  { id: "ats", name: "Your ATS", detail: "Python · Django · AWS. 7.8 lakh résumés, every status.", status: "connected", kind: "System of record" },
  { id: "dice", name: "Dice", detail: "Software robot on a recruiter laptop, your own login.", status: "connected", kind: "Job portal" },
  { id: "monster", name: "Monster", detail: "Software robot on a recruiter laptop, your own login.", status: "connected", kind: "Job portal" },
  { id: "linkedin", name: "LinkedIn", detail: "Added after your extension, through a compliant route.", status: "next", kind: "Job portal" },
  { id: "mail", name: "Email", detail: "Outreach, screening Q&A and selected mailboxes.", status: "connected", kind: "Channel" },
  { id: "whatsapp", name: "WhatsApp Business", detail: "Same question set over WhatsApp.", status: "planned", kind: "Channel" },
  { id: "voice", name: "Telephony API", detail: "AI voice screening through a provider API, not a custom IVR.", status: "planned", kind: "Channel" },
  { id: "social", name: "Social accounts", detail: "LinkedIn, Facebook, X and Instagram publishing.", status: "connected", kind: "Marketing" },
];

export const AGENTS = [
  { id: "sourcing", name: "Sourcing", href: "/sourcing", blurb: "JD in, ranked shortlist out", tint: 1 },
  { id: "screening", name: "Screening", href: "/screening", blurb: "Ask, collect, report", tint: 5 },
  { id: "triage", name: "Applicant triage", href: "/applicants", blurb: "Applies sorted by fit", tint: 3 },
  { id: "assistant", name: "Always-on assistant", href: "/assistant", blurb: "Replies while you're away", tint: 2 },
  { id: "social", name: "Social media", href: "/social", blurb: "Ideas to posted", tint: 4 },
] as const;
