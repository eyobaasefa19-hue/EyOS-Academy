import { Tone } from "./Badge";

const FILL: Record<Tone, string> = {
  neutral: "bg-white/60",
  accent: "bg-accent",
  success: "bg-gradient-to-r from-emerald-400 to-teal-300",
  warning: "bg-warning",
  danger: "bg-danger",
};

export interface ProgressBarProps {
  value: number;
  label: string;
  tone?: Tone;
  className?: string;
}

/** የሂደት አሞሌ — ለስክሪን ንባብ ሙሉ መረጃ (ARIA) */
export function ProgressBar({ value, label, tone = "success", className = "" }: ProgressBarProps) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={v}
      className={`h-2 w-full overflow-hidden rounded-full bg-white/10 ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-700 motion-reduce:transition-none ${FILL[tone]}`}
        style={{ width: `${v}%` }}
      />
    </div>
  );
}
