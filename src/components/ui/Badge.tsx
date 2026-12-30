import { HTMLAttributes } from "react";

export type Tone = "neutral" | "accent" | "success" | "warning" | "danger";

const TONE: Record<Tone, string> = {
  neutral: "bg-white/10 text-slate-300 border-white/10",
  accent: "bg-accent-soft text-indigo-200 border-accent/30",
  success: "bg-success-soft text-emerald-200 border-success/30",
  warning: "bg-warning-soft text-amber-200 border-warning/30",
  danger: "bg-danger-soft text-rose-200 border-danger/30",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

/** ምልክት (badge) — ሁኔታ ወይም ምድብ ለማሳየት */
export function Badge({ tone = "neutral", className = "", ...rest }: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wide",
        TONE[tone],
        className,
      ].join(" ")}
      {...rest}
    />
  );
}
