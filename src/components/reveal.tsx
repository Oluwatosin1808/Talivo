"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type RevealProps = {
  /** Element to render — "div" by default, "li" inside lists. */
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

/**
 * Scroll-reveal wrapper.
 *
 * Server-renders fully visible (so the page works with no JS and there is no
 * hydration flash). Once this element has hydrated, its own effect marks it
 * `data-reveal="hidden"` if it starts below the fold, then flips it to
 * `"shown"` as it enters the viewport. Because the element only ever mutates
 * itself after its own hydration, React never reports a mismatch.
 */
export function Reveal({ as: Tag = "div", className, style, children }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const viewport = window.innerHeight || document.documentElement.clientHeight;
    // Already on screen at load: leave it visible, no animation needed.
    if (node.getBoundingClientRect().top < viewport * 0.94) return;

    node.setAttribute("data-reveal", "hidden");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            node.setAttribute("data-reveal", "shown");
            observer.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={cn("reveal", className)} style={style}>
      {children}
    </Tag>
  );
}
