import { ReactNode } from "react";

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

/** ባዶ ሁኔታ — ዳታ ሲጎድል ግልጽ መልዕክት፣ የውሸት ቁጥር አይሰጥም */
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-xl2 border border-dashed border-white/15 bg-inset p-8 text-center">
      {icon ? <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center text-slate-400">{icon}</div> : null}
      <p className="text-sm font-semibold text-slate-200">{title}</p>
      {description ? <p className="mt-1 text-xs leading-relaxed text-slate-400">{description}</p> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}
