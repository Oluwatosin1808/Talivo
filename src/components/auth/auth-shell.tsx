import type { ReactNode } from "react";
import { CheckIcon, ShieldIcon, WalletIcon } from "@/components/icons";

const points = [
  {
    icon: ShieldIcon,
    title: "Clear scope before work starts",
    body: "Every gig spells out the task, the deadline and the price.",
  },
  {
    icon: WalletIcon,
    title: "Payment terms stay visible",
    body: "You see the agreed amount and the payment state, not a vague promise.",
  },
  {
    icon: CheckIcon,
    title: "One account, both sides",
    body: "Find work, hire people, or do both from the same profile.",
  },
];

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="shell grid min-h-[calc(100svh-4rem)] items-center gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)] lg:gap-16 lg:py-16">
      <div className="mx-auto w-full max-w-[27rem]">
        <div className="mb-3 h-1 w-10 rounded-full bg-primary" aria-hidden="true" />
        <h1 className="font-display text-[34px] leading-[1.08] tracking-[-0.03em] text-ink md:text-[40px]">
          {title}
        </h1>
        <p className="mt-4 text-[15.5px] leading-relaxed text-muted">{subtitle}</p>
        <div className="mt-8">{children}</div>
        {footer ? <div className="mt-7 text-[14px] text-muted">{footer}</div> : null}
      </div>

      <aside className="relative hidden overflow-hidden rounded-panel bg-dark p-9 text-paper lg:block">
        <div
          className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-primary/40 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-coral/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative">
          <p className="text-[12px] font-medium tracking-[0.16em] text-lavender-soft uppercase">
            Talivo
          </p>
          <h2 className="mt-4 max-w-[20rem] font-display text-[30px] leading-[1.12] tracking-[-0.02em]">
            Built for both sides of the gig.
          </h2>
          <ul className="mt-9 space-y-6">
            {points.map(({ icon: Icon, title: pointTitle, body }) => (
              <li key={pointTitle} className="flex gap-4">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full border border-paper/15 bg-paper/5">
                  <Icon className="size-[18px] text-lavender-soft" />
                </span>
                <div>
                  <p className="text-[14.5px] font-medium text-paper">{pointTitle}</p>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-paper/60">
                    {body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
