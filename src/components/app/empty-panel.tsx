import type { ComponentType, ReactNode, SVGProps } from "react";

import { cn } from "@/lib/cn";

/**
 * Honest empty state for sections whose data does not exist yet. Never shows
 * sample records: the panel explains what will appear here and, when there is
 * a real action available, links to it.
 */
export function EmptyPanel({
  icon: Icon,
  title,
  body,
  action,
  className,
}: {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  title: string;
  body: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-card border border-dashed border-line bg-surface px-6 py-12 text-center",
        className,
      )}
    >
      <span className="mx-auto grid size-11 place-items-center rounded-full bg-violet-soft text-primary">
        <Icon className="size-5" />
      </span>
      <h2 className="mt-4 text-[15px] font-semibold text-ink">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-[30rem] text-[13.5px] leading-relaxed text-muted">
        {body}
      </p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}
