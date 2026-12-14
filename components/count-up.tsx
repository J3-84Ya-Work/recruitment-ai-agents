"use client";
import { animate, useInView } from "motion/react";
import { useEffect, useRef } from "react";

export function CountUp({ to, decimals = 0, prefix = "", suffix = "", duration = 1.4, className }: { to: number; decimals?: number; prefix?: string; suffix?: string; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const from = useRef(0);
  const inView = useInView(ref, { once: true });
  const fmt = (v: number) => prefix + v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
  useEffect(() => {
    if (!inView) return;
    const c = animate(from.current, to, {
      duration, ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => { from.current = v; if (ref.current) ref.current.textContent = fmt(v); },
    });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, to]);
  return <span ref={ref} className={`num ${className ?? ""}`}>{fmt(0)}</span>;
}
