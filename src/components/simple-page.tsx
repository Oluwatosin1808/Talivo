import type { ReactNode } from "react";

/** Consistent shell for the supporting pages (contact, privacy, terms). */
export function SimplePage({
  title,
  intro,
  meta,
  children,
}: {
  title: string;
  intro: string;
  meta?: string;
  children: ReactNode;
}) {
  return (
    <section className="py-16 md:py-24">
      <div className="shell">
        <div className="max-w-[46rem]">
          <h1 className="display-2">{title}</h1>
          <p className="lede mt-5 max-w-[36rem] text-muted">{intro}</p>
          {meta ? (
            <p className="mt-5 text-[13px] text-subtle">{meta}</p>
          ) : null}

          <div className="mt-10 space-y-6 border-t border-line pt-8 text-[15.5px] leading-relaxed text-muted [&_h2]:font-display [&_h2]:text-[22px] [&_h2]:leading-snug [&_h2]:tracking-[-0.02em] [&_h2]:text-ink [&_h3]:text-[16px] [&_h3]:font-semibold [&_h3]:text-ink [&_li]:pl-1">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
