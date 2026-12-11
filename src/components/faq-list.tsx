"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { MinusIcon, PlusIcon } from "@/components/icons";

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number[]>([]);

  function toggle(index: number) {
    setOpen((current) =>
      current.includes(index)
        ? current.filter((item) => item !== index)
        : [...current, index],
    );
  }

  return (
    <div className="border-t border-line">
      {items.map((item, index) => {
        const isOpen = open.includes(index);
        return (
          <div key={item.q} className="border-b border-line">
            <h3>
              <button
                type="button"
                id={`faq-button-${index}`}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${index}`}
                onClick={() => toggle(index)}
                className="group flex w-full items-start justify-between gap-6 py-5 text-left"
              >
                <span className="font-display text-[19px] leading-snug tracking-[-0.02em] transition-colors duration-200 group-hover:text-muted md:text-[22px]">
                  {item.q}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-1 grid size-8 shrink-0 place-items-center rounded-full border transition-all duration-300",
                    isOpen
                      ? "rotate-180 border-ink bg-ink text-lavender-soft"
                      : "border-line bg-surface text-ink group-hover:border-ink",
                  )}
                >
                  {isOpen ? (
                    <MinusIcon className="size-4" />
                  ) : (
                    <PlusIcon className="size-4" />
                  )}
                </span>
              </button>
            </h3>

            <div
              id={`faq-panel-${index}`}
              role="region"
              aria-labelledby={`faq-button-${index}`}
              className="accordion-panel"
              data-open={isOpen}
            >
              <div className="accordion-inner">
                <p className="max-w-[48rem] pr-10 pb-6 text-[15.5px] leading-relaxed text-muted">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
