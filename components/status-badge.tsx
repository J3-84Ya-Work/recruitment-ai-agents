import { Badge, type badgeVariants } from "@/components/ui/badge";
import type { VariantProps } from "class-variance-authority";

type V = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;
const MAP = {
  uncovered: ["No coverage", "destructive"], partial: ["Partial", "warning"], covered: ["Covered", "success"],
  queued: ["Queued", "default"], sent: ["Sent", "info"], opened: ["Opened", "warning"], replied: ["Replied", "success"],
  interested: ["Interested", "success"], maybe: ["Maybe", "warning"], declined: ["Declined", "destructive"],
  hot: ["Needs you", "destructive"], auto: ["Auto-replied", "success"], filed: ["Filed", "default"],
  approach: ["Approach first", "success"], review: ["Review", "warning"], reject: ["Not a fit", "destructive"],
  scheduled: ["Scheduled", "success"], draft: ["Draft", "warning"], published: ["Published", "info"],
  connected: ["Connected", "success"], planned: ["Planned", "default"], next: ["Up next", "warning"],
} satisfies Record<string, [string, V]>;

export type Status = keyof typeof MAP;

/** Single colour map for every enum in the app. Extend MAP, don't inline new badges. */
export function StatusBadge({ status, label, className }: { status: Status; label?: string; className?: string }) {
  const [text, variant] = MAP[status];
  return <Badge variant={variant} className={className}>{label ?? text}</Badge>;
}

export function SourceBadge({ source, inAts }: { source: "ats" | "dice" | "monster"; inAts: boolean }) {
  if (inAts) return <Badge variant="success">In ATS · free</Badge>;
  return source === "dice" ? <Badge variant="info">Dice · 1 credit</Badge> : <Badge variant="warning">Monster · 1 credit</Badge>;
}
