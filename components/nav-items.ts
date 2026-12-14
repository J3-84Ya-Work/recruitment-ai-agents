import { GLYPH, type Glyph } from "./glyphs";

export interface NavItem { href: string; label: string; short: string; icon: Glyph; group: "Overview" | "Agents" | "System" }

export const NAV: NavItem[] = [
  { href: "/", label: "Command center", short: "Home", icon: GLYPH.home, group: "Overview" },
  { href: "/requirements", label: "Requirements", short: "Demand", icon: GLYPH.demand, group: "Overview" },
  { href: "/sourcing", label: "Sourcing", short: "Source", icon: GLYPH.sourcing, group: "Agents" },
  { href: "/screening", label: "Screening", short: "Screen", icon: GLYPH.screening, group: "Agents" },
  { href: "/applicants", label: "Applicant triage", short: "Triage", icon: GLYPH.triage, group: "Agents" },
  { href: "/assistant", label: "Assistant", short: "Inbox", icon: GLYPH.assistant, group: "Agents" },
  { href: "/social", label: "Social media", short: "Social", icon: GLYPH.social, group: "Agents" },
  { href: "/integrations", label: "Integrations", short: "System", icon: GLYPH.system, group: "System" },
];
