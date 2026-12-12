"use client";

import Image from "next/image";
import { useState } from "react";
import type { WorkImage } from "@/content/work";

/*
  One project's screens in a plain browser frame (D-67, replacing the 3D ribbon D-53).
  The frame's address bar is a link to the live site. Under the screen, one text tab per screen:
  the labels are always visible, nothing rotates by itself and nothing is hidden behind an arrow
  (Nielsen Norman Group's advice on carousels and tabs). Switching is a short fade, which is
  skipped for reduced motion. Without scripts the first screen shows and the link still works.
*/
export function ProjectViewer({
  name,
  liveUrl,
  images,
}: {
  name: string;
  liveUrl: string;
  images: readonly WorkImage[];
}) {
  const [active, setActive] = useState(0);
  const host = new URL(liveUrl).host;
  const first = images[0];
  if (!first) return null;

  return (
    <div>
      <div className="border border-ink bg-paper">
        <a
          href={liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 items-center justify-between gap-4 border-b border-ink px-4 font-mono text-small"
        >
          <span className="min-w-0 truncate">{host}</span>
          <span className="shrink-0 font-text font-medium text-cobalt">
            Visit live site
            <span className="sr-only"> for {name} (opens in a new tab)</span>
          </span>
        </a>
        <div
          className="relative w-full bg-rule"
          style={{ aspectRatio: `${first.width} / ${first.height}` }}
        >
          {images.map((image, i) => (
            <Image
              key={image.src}
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              sizes="(min-width: 64rem) 58vw, 100vw"
              loading={i === 0 ? "eager" : "lazy"}
              aria-hidden={i === active ? undefined : true}
              className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 motion-reduce:transition-none ${i === active ? "opacity-100" : "opacity-0"}`}
            />
          ))}
        </div>
      </div>

      <div role="group" aria-label={`Screens from ${name}`} className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
        {images.map((image, i) => (
          <button
            key={image.src}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={`inline-flex min-h-11 items-center border-b-2 text-body ${i === active ? "border-orange font-medium text-ink" : "border-transparent text-ink-muted"}`}
          >
            {image.label}
          </button>
        ))}
      </div>
    </div>
  );
}
