"use client";

import { useEffect, useRef, useState } from "react";
import type { Service } from "@/content/services";

/*
  The five parts of a system, joined by one line (D-62). The line is decoration: each part's
  text is always visible. As each part reaches the middle of the screen its piece of the line
  turns orange, so the visitor can see how far through the story they are. With reduced motion,
  or before the script runs, the whole line is simply orange.
*/
export function ServiceRail({ services }: { services: readonly Service[] }) {
  // How many parts have been reached. null means "not tracking" (server HTML, no script, reduced
  // motion): the whole line shows as reached.
  const [reached, setReached] = useState<number | null>(null);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Counts as reached once a part's top passes 65% of the way down the screen.
    const seen = new Set<number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const index = Number((entry.target as HTMLElement).dataset.index);
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) seen.add(index);
          else seen.delete(index);
        }
        let n = 0;
        while (seen.has(n)) n += 1;
        setReached(n);
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    refs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <ol>
      {services.map((service, i) => {
        const done = reached === null || i < reached;
        return (
          <li
            key={service.id}
            data-index={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="relative pb-12 pl-8 last:pb-0 md:pl-12"
          >
            {/* The line: grey track, orange fill, and a square marker (the brand's own shape). */}
            {i < services.length - 1 ? (
              <span aria-hidden className="absolute bottom-0 left-[0.4375rem] top-3 w-0.5 bg-rule">
                <span
                  className="absolute inset-0 origin-top bg-orange transition-transform duration-700 ease-[var(--ease-out-expo)] motion-reduce:transition-none"
                  style={{ transform: `scaleY(${reached === null || i < reached - 1 ? 1 : 0})` }}
                />
              </span>
            ) : null}
            <span
              aria-hidden
              className={`absolute left-0 top-1.5 h-4 w-4 transition-colors duration-500 motion-reduce:transition-none ${done ? "bg-orange" : "bg-rule"}`}
            />

            <p className="text-small font-medium text-cobalt">{service.part}</p>
            <h3 className="mt-2 font-display text-title font-semibold">{service.title}</h3>
            <p className="mt-3 max-w-[var(--measure)] text-body">{service.what}</p>
            <p className="mt-3 max-w-[var(--measure)] text-body text-ink-muted">
              <span className="font-medium text-ink">You get </span>
              {service.benefit}
            </p>
            <ul className="mt-4 max-w-[var(--measure)]">
              {service.includes.map((item) => (
                <li key={item} className="py-1 text-small text-ink-muted">
                  {item}
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}
