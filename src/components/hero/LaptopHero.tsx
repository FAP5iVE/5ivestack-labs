"use client";

import Image from "next/image";
import { type CSSProperties, Fragment, useEffect, useRef } from "react";
import { site } from "@/content/site";
import { reportWebglLost, useTierState } from "@/lib/tier";

/*
  Home hero (decision D-60). A closed laptop opens as the visitor scrolls, the camera flies into
  its screen, and the screen is the hero: a photo, a flat ink veil and the headline.
  - The server HTML, Tier 0 (reduced motion, Save-Data, 2G connection, very low memory, no WebGL, context lost) and
    the moment before the 3D code loads all show the same thing: the screen content as a plain
    full-width hero. Nothing here depends on JavaScript to be readable.
  - On Tier 1 and 2 the 3D rig (laptopRig.ts) is loaded after hydration. It turns this section
    into a tall runway with a sticky stage and moves the .hero-screen node into the 3D scene.
    React never re-renders that node, so moving it is safe, and the rig puts it back on teardown.
  - The screen is inert until it is fully open, so hidden links cannot be tabbed to or clicked.
  - Before the first scroll the closed laptop invites the visitor in (D-61): a teaser line, a
    breathing sleep light, an occasional lid peek, a live lid-angle readout and click-to-open.
    The teaser and the cue are hidden by CSS unless the rig is running.
*/
const teaserWords = site.heroTeaser.line.split(" ");
export function LaptopHero() {
  const { tier } = useTierState();
  const eligible = tier >= 1;

  const rootRef = useRef<HTMLElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);

  // The tier can step down later (frame rate monitor in the Systems scene). The hero reads the
  // tier once when it starts and is not rebuilt for a step between Tier 2 and Tier 1.
  const tierRef = useRef(tier);
  useEffect(() => {
    tierRef.current = tier;
  }, [tier]);

  useEffect(() => {
    if (!eligible) return;
    const root = rootRef.current;
    const runway = runwayRef.current;
    const stage = stageRef.current;
    const home = homeRef.current;
    const screen = screenRef.current;
    if (!root || !runway || !stage || !home || !screen) return;

    let cancelled = false;
    let rig: { destroy: () => void } | null = null;
    void import("./laptopRig").then(({ mountLaptop }) => {
      if (cancelled) return;
      rig = mountLaptop({
        root,
        runway,
        stage,
        home,
        screen,
        tier: tierRef.current === 2 ? 2 : 1,
        onContextLost: reportWebglLost,
      });
    });
    return () => {
      cancelled = true;
      rig?.destroy();
    };
  }, [eligible]);

  return (
    <section
      ref={rootRef}
      aria-labelledby="hero-title"
      className="hero-root"
    >
      <div ref={runwayRef} className="hero-runway">
        <div ref={stageRef} data-viewport className="hero-stage">
          <div ref={homeRef} className="hero-home">
            <div ref={screenRef} className="hero-screen">
              <Image
                src="/hero/hero-sunset.webp"
                alt=""
                fill
                sizes="(orientation: portrait) 160vh, 100vw"
                loading="eager"
                fetchPriority="high"
                className="object-cover"
              />
              <div aria-hidden className="hero-scrim" />
              <div className="hero-frame">
                <div className="grid-page w-full pb-12 pt-12 md:pb-16">
                  <div className="col-span-full lg:col-span-9">
                    <h1
                      id="hero-title"
                      className="font-display font-wide text-display font-bold"
                    >
                      Building technology that works for Malawian business
                    </h1>
                    <p className="mt-6 max-w-[var(--measure)] text-lead">We build the system, install the equipment and stay to support it, so you deal with one team, not five.</p>
                    <div className="mt-8 flex flex-wrap items-center gap-6">
                      <a
                        href="#consult"
                        className="inline-flex min-h-11 items-center rounded-control bg-orange px-6 text-body font-medium text-ink"
                      >
                        Start a consultation
                      </a>
                      <a
                        href={site.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center text-body underline underline-offset-4"
                      >
                        Message us on WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <a
            href="#services"
            className="hero-skip sr-only focus:not-sr-only focus:absolute focus:bottom-4 focus:right-4 focus:z-20 focus:bg-paper focus:px-4 focus:py-3 focus:text-ink"
          >
            Skip the intro
          </a>
          {/* Idle invitation (D-61, D-75): this layer sits under the WebGL canvas, so the closed laptop
              hides the foot of the headline and the lid, as it rises, covers the rest. Shown only while
              the 3D laptop runs (CSS, data-laptop). */}
          <div className="hero-teaser">
            <div className="w-full px-4 md:px-6">
              <div data-teaser-box className="text-center">
                <p
                  data-teaser-line
                  className="hero-teaser-line font-display text-paper"
                >
                  {teaserWords.map((word, i) => (
                    <Fragment key={i}>
                      <span className={`hero-word${i === teaserWords.length - 1 ? " hero-word-accent" : ""}`}>
                        <span style={{ "--i": i } as CSSProperties}>{word}</span>
                      </span>
                      {/* Desktop: three lines. Phone: four, so each word can be as big as the width allows. */}
                      {i === 2 || i === 4 ? (
                        <br />
                      ) : (
                        <>
                          {" "}
                          {i === 1 && <br className="hero-br-phone" />}
                        </>
                      )}
                    </Fragment>
                  ))}
                </p>
              </div>
            </div>
          </div>

          <button type="button" data-hero-open className="hero-cue font-text text-small">
            <span aria-hidden className="hero-cue-track">
              <span className="hero-cue-fill" />
            </span>
            <span className="flex items-baseline gap-2">
              <span data-cue-label>Scroll to open</span>
              <span aria-hidden data-lid-readout className="hero-cue-readout font-mono text-sky">
                0°
              </span>
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
