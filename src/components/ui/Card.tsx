import { HTMLAttributes } from "react";

type Padding = "none" | "sm" | "md" | "lg";

const PAD: Record<Padding, string> = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: Padding;
  interactive?: boolean;
}

/** ካርድ — ገጽ `raised`፣ ቀጭን ድንበር፣ አማራጭ hover */
export function Card({ padding = "md", interactive = false, className = "", ...rest }: CardProps) {
  return (
    <div
      className={[
        "rounded-xl2 border border-white/10 bg-raised",
        interactive ? "transition-all duration-300 hover:border-white/20 hover:bg-overlay" : "",
        PAD[padding],
        className,
      ].join(" ")}
      {...rest}
    />
  );
}
