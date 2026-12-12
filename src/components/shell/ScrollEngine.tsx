"use client";

import { useEffect } from "react";
import { registerLenis } from "@/lib/scroll";
import { useTierState } from "@/lib/tier";

/*
  Scroll lifecycle (decision D-17; the page-progress bar was removed in D-72). Renders nothing.
  - Tier 1+: registers GSAP ScrollTrigger. Tier 0 downloads no GSAP.
  - Only on fine-pointer devices at Tier 1+: Lenis smooths wheel scrolling and
    is driven by the GSAP ticker so ScrollTrigger and (later) WebGL share one
    clock. Touch scrolling is always native.
  GSAP and Lenis are loaded with dynamic import() after hydration to keep the
  first-load JavaScript small.
*/
export function ScrollEngine() {
  const { tier, finePointer } = useTierState();
  const smooth = tier >= 1 && finePointer;

  // Tier 1+: register ScrollTrigger once and set how it treats phone address bars.
  useEffect(() => {
    if (tier === 0) return;
    let cancelled = false;
    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      // Phone address bars resize the viewport while scrolling; do not refresh on that.
      ScrollTrigger.config({ ignoreMobileResize: true });
    })();
    return () => {
      cancelled = true;
    };
  }, [tier]);

  // Lenis, driven by the GSAP ticker.
  useEffect(() => {
    if (!smooth) return;
    let cancelled = false;
    let teardown = () => {};
    void (async () => {
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("lenis"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      // Anchor links must stop below the sticky header. Measured once at start.
      const headerHeight =
        document.querySelector("header")?.getBoundingClientRect().height ?? 0;
      const lenis = new Lenis({
        autoRaf: false, // GSAP's ticker drives it
        smoothWheel: true,
        syncTouch: false, // touch stays native
        anchors: { offset: -headerHeight },
      });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      registerLenis(lenis);
      teardown = () => {
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33); // restore GSAP's defaults
        registerLenis(null);
        lenis.destroy();
      };
    })();
    return () => {
      cancelled = true;
      teardown();
    };
  }, [smooth]);

  return null;
}
