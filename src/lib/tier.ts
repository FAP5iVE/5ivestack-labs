"use client";

/*
  Rendering tier (plan section 5, decisions D-18, changed by D-67).
  The visitor never has to choose: the page picks the lightest experience that still looks right.
    Tier 0: the plain hero (photo, headline and buttons), no WebGL, no smooth scroll. Used for
            reduced motion, Save-Data, a very slow connection (2G only; 3G keeps the 3D hero), a very low-memory device (1 GB or less), no
            WebGL, WebGL context lost, or after repeated step-downs. If the connection gets
            slow while the page is open, the page drops to Tier 0 on its own.
    Tier 1: phones and mid-range devices (light WebGL, built in M2).
    Tier 2: capable desktops (full WebGL, built in M2).
  The server and the first client render always report Tier 0, so server HTML
  and hydration match. Real values arrive right after mount.
*/

import { useSyncExternalStore } from "react";

export type Tier = 0 | 1 | 2;

export type TierState = {
  tier: Tier;
  slowConnection: boolean;
  lowMemory: boolean;
  reducedMotion: boolean;
  saveData: boolean;
  webgl: boolean;
  finePointer: boolean;
};

const SERVER_STATE: TierState = {
  tier: 0,
  slowConnection: false,
  lowMemory: false,
  reducedMotion: false,
  saveData: false,
  webgl: false,
  finePointer: false,
};

const QUERIES = [
  "(prefers-reduced-motion: reduce)",
  "(pointer: fine) and (hover: hover)",
  "(min-width: 64rem)",
] as const;

let state: TierState = SERVER_STATE;
let started = false;
let ceiling: Tier = 2; // lowered at runtime by stepDownTier()
let webglOk: boolean | null = null;
const listeners = new Set<() => void>();

// Probe once, then release the context immediately: browsers cap open WebGL contexts.
function detectWebgl(): boolean {
  if (webglOk !== null) return webglOk;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    webglOk = gl !== null;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglOk = false;
  }
  return webglOk;
}

type Connection = EventTarget & { saveData?: boolean; effectiveType?: string };
function getConnection(): Connection | undefined {
  return (navigator as Navigator & { connection?: Connection }).connection;
}

function compute(): TierState {
  const reducedMotion = window.matchMedia(QUERIES[0]).matches;
  const connection = getConnection();
  const saveData = connection?.saveData === true;
  const slowConnection = ["slow-2g", "2g"].includes(connection?.effectiveType ?? "");
  // deviceMemory (Chrome and Android only) is in GB and rounded down to a power of two.
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const lowMemory = memory !== undefined && memory <= 1;
  const webgl = detectWebgl();
  const finePointer = window.matchMedia(QUERIES[1]).matches;
  const wide = window.matchMedia(QUERIES[2]).matches;
  const cores = navigator.hardwareConcurrency || 4;

  let tier: Tier = 1;
  if (reducedMotion || saveData || slowConnection || lowMemory || !webgl) tier = 0;
  else if (finePointer && wide && cores >= 4) tier = 2;

  return {
    tier: Math.min(tier, ceiling) as Tier,
    slowConnection,
    lowMemory,
    reducedMotion,
    saveData,
    webgl,
    finePointer,
  };
}

function publish(next: TierState): void {
  const keys = Object.keys(next) as (keyof TierState)[];
  if (keys.every((k) => next[k] === state[k])) return;
  state = next;
  // Hook for CSS and debugging: html[data-tier="0|1|2"]
  document.documentElement.dataset.tier = String(next.tier);
  listeners.forEach((listener) => listener());
}

function recompute(): void {
  publish(compute());
}

function start(): void {
  if (started) return;
  started = true;
  QUERIES.forEach((q) => window.matchMedia(q).addEventListener("change", recompute));
  getConnection()?.addEventListener("change", recompute); // the connection got faster or slower
  recompute();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  start();
  return () => {
    listeners.delete(listener);
  };
}

/** Call when frame rate stays low (M2 performance monitor). Never steps back up on its own. */
export function stepDownTier(): void {
  if (state.tier === 0) return;
  ceiling = Math.max(0, state.tier - 1) as Tier;
  recompute();
}

/** Call from the WebGL context-lost handler (M2). Drops to Tier 0 for the session. */
export function reportWebglLost(): void {
  webglOk = false;
  recompute();
}

export function useTierState(): TierState {
  return useSyncExternalStore(subscribe, () => state, () => SERVER_STATE);
}
