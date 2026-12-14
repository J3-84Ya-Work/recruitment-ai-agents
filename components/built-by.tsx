/** Credit line. */
export function BuiltBy({ compact = false }: { size?: number; compact?: boolean }) {
  return (
    <span className="text-xs text-muted-foreground">{compact ? "Jatin Chourasiya" : "Prototype by Jatin Chourasiya"}</span>
  );
}

/** "Prepared by" line. */
export function PreparedBy() {
  return (
    <div className="flex items-center gap-2.5 text-[13px] text-muted-foreground">
      Prepared by <span className="font-semibold text-foreground">Jatin Chourasiya</span>
    </div>
  );
}
