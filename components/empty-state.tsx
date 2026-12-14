export function EmptyState({ icon, title, description, action }: { icon: React.ReactNode; title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="grid place-items-center px-6 py-20 text-center">
      <div className="mb-5 grid size-14 place-items-center rounded-2xl bg-secondary text-muted-foreground [&_svg]:size-6">{icon}</div>
      <h3 className="text-[17px] font-semibold tracking-[-0.01em]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">{description}</p>
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
