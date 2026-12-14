/**
 * Deterministic JD parsing + candidate scoring. No LLM involved, so the demo
 * is repeatable. In production the LLM would replace parseJD; scoring stays.
 */

export interface Candidate {
  id: string;
  name: string;
  title: string;
  years: number;
  location: string;
  skills: string[];
  source: "ats" | "dice" | "monster";
  /** Profile already exists in the ATS: open it there, no portal credit spent. */
  inAts: boolean;
  activeDays: number;
  rate: string;
  email: string;
}

const SKILL_DEFS: [string, string[]][] = [
  [".NET Core", [".net core", "dotnet core", ".net 6", ".net 7", ".net 8", ".net framework", ".net"]],
  ["C#", ["c#", "csharp"]],
  ["ASP.NET", ["asp.net", "web api", "mvc"]],
  ["Entity Framework", ["entity framework", "ef core"]],
  ["SQL Server", ["sql server", "t-sql", "mssql"]],
  ["Azure", ["azure"]],
  ["Microservices", ["microservices", "microservice"]],
  ["REST APIs", ["rest api", "restful", "rest apis"]],
  ["Docker", ["docker", "containers"]],
  ["Kubernetes", ["kubernetes", "k8s"]],
  ["Angular", ["angular"]],
  ["React", ["react", "react.js"]],
  ["TypeScript", ["typescript"]],
  ["JavaScript", ["javascript"]],
  ["Redux", ["redux"]],
  ["Jest", ["jest"]],
  ["Java", ["java"]],
  ["Spring Boot", ["spring boot", "spring"]],
  ["Kafka", ["kafka"]],
  ["AWS", ["aws", "amazon web services"]],
  ["PostgreSQL", ["postgresql", "postgres"]],
  ["Python", ["python"]],
  ["SQL", ["sql"]],
  ["Spark", ["spark", "pyspark"]],
  ["Airflow", ["airflow"]],
  ["Snowflake", ["snowflake"]],
  ["ETL", ["etl", "elt", "data pipelines"]],
  ["Terraform", ["terraform"]],
  ["CI/CD", ["ci/cd", "jenkins", "github actions"]],
  ["Linux", ["linux"]],
  ["Selenium", ["selenium"]],
  ["Cypress", ["cypress"]],
  ["API Testing", ["api testing", "postman"]],
  ["Test Automation", ["test automation", "automation framework"]],
];

export const SKILL_NAMES = SKILL_DEFS.map(([n]) => n);
const aliasesOf = (name: string) => SKILL_DEFS.find(([n]) => n === name)?.[1] ?? [name.toLowerCase()];

const CITIES = ["Dallas", "Plano", "Austin", "Charlotte", "Atlanta", "Chicago", "Seattle", "Denver", "New York", "Boston", "Raleigh"];

const has = (text: string, alias: string) => {
  const esc = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9#+.])${esc}($|[^a-z0-9#+])`, "i").test(text);
};

export interface ParsedJD {
  title: string;
  location: string;
  remote: boolean;
  minYears: number;
  maxYears: number;
  required: string[];
  nice: string[];
}

export function parseJD(text: string): ParsedJD {
  const [head, ...rest] = text.split(/\n/);
  const split = text.search(/nice to have|preferred|bonus|good to have/i);
  const reqText = (split === -1 ? text : text.slice(0, split)).toLowerCase();
  const niceText = split === -1 ? "" : text.slice(split).toLowerCase();

  const skillsIn = (t: string) => {
    const found = SKILL_DEFS.filter(([, al]) => al.some((a) => has(t, a))).map(([n]) => n);
    // "SQL Server" would otherwise also trigger the generic "SQL" skill
    return found.includes("SQL Server") ? found.filter((n) => n !== "SQL") : found;
  };
  const required = skillsIn(reqText);
  const nice = skillsIn(niceText).filter((s) => !required.includes(s));

  const y = text.match(/(\d+)\s*(\+|[-–]\s*(\d+))?\s*(?:years|yrs)/i);
  const minYears = y ? +y[1] : 3;
  const maxYears = y ? (y[3] ? +y[3] : minYears + (y[2] === "+" ? 6 : 4)) : 10;

  const city = CITIES.find((c) => text.toLowerCase().includes(c.toLowerCase()));
  const remote = /remote/i.test(text);
  return {
    title: head.replace(/^(job title|title)\s*:/i, "").trim() || rest[0] || "Untitled role",
    location: city ?? (remote ? "Remote" : "Not specified"),
    remote,
    minYears,
    maxYears,
    required,
    nice,
  };
}

/** Boolean search string the way a recruiter would type it into Dice or Monster. */
export function booleanString(jd: ParsedJD): string {
  const group = (s: string) => {
    const al = [...new Set([s, ...aliasesOf(s).filter((a) => a.length > 2 && a !== s.toLowerCase())])].slice(0, 3);
    return al.length > 1 ? `(${al.map((a) => `"${a}"`).join(" OR ")})` : `"${s}"`;
  };
  const core = jd.required.slice(0, 5).map(group).join(" AND ");
  return core;
}

export interface Score {
  total: number;
  skills: number;
  experience: number;
  location: number;
  recency: number;
  matched: string[];
  missing: string[];
  niceMatched: string[];
}

export interface ScoreOpts {
  /** Refinement: agent asked "is 10+ years acceptable?" */
  maxYears?: number;
  /** Refinement: agent asked "are remote candidates OK?" */
  openToRemote?: boolean;
}

export type Scorable = Pick<Candidate, "years" | "location" | "skills" | "activeDays">;

export function scoreCandidate(c: Scorable, jd: ParsedJD, o: ScoreOpts = {}): Score {
  const matched = jd.required.filter((s) => c.skills.includes(s));
  const missing = jd.required.filter((s) => !c.skills.includes(s));
  const niceMatched = jd.nice.filter((s) => c.skills.includes(s));
  const reqFrac = jd.required.length ? matched.length / jd.required.length : 1;
  const niceFrac = jd.nice.length ? niceMatched.length / jd.nice.length : 0;
  const skills = Math.min(1, reqFrac * 0.88 + niceFrac * 0.12);

  const max = o.maxYears ?? jd.maxYears;
  const experience =
    c.years < jd.minYears ? Math.max(0, 1 - (jd.minYears - c.years) * 0.25)
    : c.years > max ? Math.max(0, 1 - (c.years - max) * 0.15)
    : 1;

  const cRemote = c.location === "Remote";
  const location =
    c.location.includes(jd.location) ? 1
    : jd.remote ? (cRemote ? 1 : 0.55)
    : cRemote ? (o.openToRemote ? 0.85 : 0.3)
    : 0.15;

  const recency = c.activeDays <= 3 ? 1 : Math.max(0.1, 1 - (c.activeDays - 3) / 60);
  const total = Math.round(100 * (0.55 * skills + 0.2 * experience + 0.15 * location + 0.1 * recency));
  return { total, skills, experience, location, recency, matched, missing, niceMatched };
}

export const bandOf = (score: number, hi = 85, lo = 50): "approach" | "review" | "reject" =>
  score >= hi ? "approach" : score >= lo ? "review" : "reject";
