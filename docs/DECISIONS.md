# Decision log

Format: ID, decision, alternatives rejected, reason, status. Dates are 2026. Add new entries at the bottom; never rewrite history, mark a decision "Superseded by D-xx" instead.

Source of the original plan: https://claude.ai/artifact/NDUbsn3XwpXhLgS4CvWpre (referred to below as "the plan").

---

## D-01 Core stack (15 Nov, M0)
**Decision:** Next.js 16.4.6 (App Router), React 19.3.1, TypeScript 5.9 strict, Tailwind CSS 4.3.5, ESLint 9, pnpm.
**Rejected:** TypeScript 7.0.2 (latest on npm at the time): it is a different compiler generation and Next's type-check integration with it is unverified. ESLint 10: `eslint-config-next` supports it on paper but the plugin ecosystem is unverified. Astro and Vite SPA (see the plan, section 6 and Phase 2 debate).
**Reason:** Versions were read from the npm registry on 15 Nov 2026. The config files (`tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`, `next.config.ts`, `.gitignore`) follow the official `create-next-app` 16.4.6 template, with these deviations: stricter `tsconfig.json` (`noUncheckedIndexedAccess`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `forceConsistentCasingInFileNames`, `allowJs: false`, `@/*` mapped to `./src/*`), `poweredByHeader: false` in `next.config.ts`, a Node-globals block for `scripts/` in the ESLint config, and decisions D-02 and D-14. `@types/node` is pinned to 22 to match `.nvmrc`.
**Status:** Decided. Unverified by a real build (HANDOFF A-02).

## D-02 Dependencies are added per milestone, not up front (15 Nov)
**Decision:** M0 installs only what M0 uses. `gsap`, `lenis`, `cmdk` arrive in M1 (`@gsap/react` is deferred until a component needs `useGSAP`; neither M1 nor M2 does, see D-29); `three` and `@react-three/fiber` in M2 (`@react-three/drei` only if M3 needs it, D-29); `zod` plus the email provider SDK in M4; `r3f-perf` in M5 dev-only.
**Rejected:** The plan's section 15 command that installs everything in M0.
**Reason:** Unused dependencies cost install time, audit noise and bundle risk, and every dependency must be justified by the feature that needs it.
**Status:** Decided. Supersedes plan section 15 install line.

## D-03 The brand pack is the source of truth for colour (15 Nov)
**Decision:** Tokens use the values in the supplied logo package v2.1: ink `#0B1020`, paper `#F4F6FA`, orange `#FF5F00`, cobalt `#0052CC`, sky `#6FA0FF`.
**Supersedes:** The plan's proposed `#16181B` ink, `#F4F5F6` paper and `#101214` scope. The separate `scope` token is removed: dark viewports use `ink`.
**Reason:** The owner's logo pack already fixes these values and the logo contrast notes (`docs/brand-pack-contrast.txt`) were computed against them. Matching them keeps logo, page and viewport visually consistent.
**Status:** Decided.

## D-04 Light page, dark viewports (carried from the plan; owner confirmed)
**Decision:** Page surface is `paper`; `ink` surfaces appear only in live WebGL or code viewports.
**Rejected:** All-dark theme, light/dark toggle.
**Reason:** Orange and cobalt need opposite surfaces for text. Orange on paper is 2.82:1 (fails text), cobalt on ink is 2.78:1 (fails text). Light page lets cobalt carry text (6.3:1); dark viewports let orange carry signal (6.2:1). Dark everywhere would also match a known "near-black plus one vivid accent" default look.
**Status:** Decided. A toggle is a possible M5 stretch only.

## D-05 Contrast rules (15 Nov)
**Decision, enforced by `scripts/check-contrast.mjs`:**
- Orange is never text on paper. Orange fills carry ink labels (6.21:1).
- Cobalt is text on paper only. On ink, cobalt is decorative: 2.78:1 fails the 3:1 needed for meaningful graphics. This corrects the plan, which had cobalt "structure lines" carrying meaning in viewports. Meaningful lines and text in viewports use `sky` or `paper`.
- Focus ring is `ink` on paper and `paper` inside `[data-viewport]` (orange fails 3:1 on paper).
- Never place orange directly on cobalt (2.24:1, forbidden by the brand pack).
**Status:** Decided.

## D-06 Banned patterns are enforced mechanically (15 Nov)
**Decision:** The Tailwind theme wipes colour, shadow, blur, radius, animation, easing and text-size defaults (`--color-*: initial` and friends) so banned classes cannot compile. `scripts/check-banned.mjs` additionally scans `src/` for gradients, shadows and blur, chromatic Tailwind scales, large radii, card components, bounce or elastic easing, hover scale, em dashes, emoji, and off-scale spacing. A line can opt out with a `banned-ok: reason` comment.
**Reason:** Rules written in prose drift. The scanner was self-tested on a deliberately bad file and passes on the clean repo.
**Limits:** Tailwind gradient utilities (`bg-linear-*`) cannot be removed by theme config, so the scanner is the control there. The scanner is line-based and heuristic.
**Status:** Decided.

## D-07 Typography (15 Nov)
**Decision:** Display Hubot Sans (variable, weight 200 to 900, width 75% to 125%), text Switzer, data-only mono JetBrains Mono (variable, weight 100 to 800).
**Rejected:** Geist (the `create-next-app` default, reads as a starter template), Clash Grotesk with Satoshi (the trendy pairing), Bricolage Grotesque (too playful for security and enterprise buyers).
**Verified:** Hubot Sans and JetBrains Mono are SIL OFL 1.1 (Fontsource package metadata and the licence files shipped in `src/fonts/`). This closes the plan's "verify Hubot Sans licence" risk. Axis ranges come from the Fontsource CSS.
**Provenance:** woff2 files are the Latin subset from `@fontsource-variable/hubot-sans@5.3.0` and `@fontsource-variable/jetbrains-mono@5.3.0`, fetched as npm tarballs (not installed). The Latin subset covers Basic Latin, Latin-1 and general punctuation, which is enough for English-only copy. It excludes arrows (U+2192), so do not use `→` in copy.
**Mono rule:** JetBrains Mono is for real data only (coordinates, part numbers, timestamps, code), never a decorative shortcut.
**Status:** All three families decided and bundled (Switzer: D-33).

## D-08 Type scale (15 Nov)
**Decision:** Fluid between 360px and 1440px viewports. Text steps use a 1.25 ratio: small 13 to 14px, body 16 to 18px, lead 20 to 22.5px, title 25 to 28px, headline 31 to 35px. Display steps: display 36 to 72px, hero 48 to 120px. Letter spacing -0.02em (display) and -0.03em (hero). Body line height 1.55, headings 1.0 to 1.2.
**Implementation:** `--text-*` tokens in `globals.css`; utilities `text-small`, `text-body`, `text-lead`, `text-title`, `text-headline`, `text-display`, `text-hero`. The `clamp()` values were computed by linear interpolation, not guessed.
**Status:** Decided. Tune after seeing it on real devices.

## D-09 Spacing and grid (15 Nov)
**Decision:** Allowed spacing: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px (Tailwind multipliers 1, 2, 3, 4, 6, 8, 12, 16, 24, 32). Grid is 4 columns on phones, 8 on tablets (48rem), 12 on desktop (64rem); gutters 16, 24, 32 px; max content width 80rem.
**Enforcement caveat:** I did not find a verified way to remove Tailwind's other numeric spacing utilities, so the scale is enforced by `check-banned.mjs`, not by the compiler. If a verified Tailwind option exists, adopt it and note it here.
**Status:** Decided.

## D-10 Phone-first foundations (15 Nov)
**Decision:** `viewportFit: "cover"` with `--safe-*` inset tokens; `100svh` not `100vh`; tap targets at least 44px (`min-h-11`); no hover-only interaction; reduced-motion rule in the base layer; design at 360px first. The rendering-tier system (SVG, light WebGL, full WebGL) is specified in the plan section 5 and built in M1 and M2.
**Status:** Foundations in M0; the rest scheduled.

## D-11 Switzer is wired with plain @font-face, not next/font/local (15 Nov)
**Decision:** `globals.css` declares `@font-face` for `Switzer` pointing at `/fonts/Switzer-Variable.woff2` in `public/`. Until the file exists the system sans stack is used.
**Rejected:** `next/font/local` for Switzer now.
**Reason:** Fontshare was not reachable from the build sandbox, so the file could not be fetched. `next/font/local` fails the build when its file is missing; a plain `@font-face` just falls back. Once the file is added, migrate it to `next/font/local` in `src/fonts/` for preloading and automatic fallback metrics (HANDOFF A-01).
**Status:** Superseded by D-33 (Switzer is now bundled with `next/font/local`).

## D-12 Logo and icon handling (15 Nov)
**Decision:** Copy only the assets the site needs into the repo: horizontal colour and reverse lockups, colour and reverse icons, 192 and 512 px icons. The favicon set uses the Next.js file conventions: `src/app/favicon.ico`, `src/app/icon.svg` (the adaptive `favicon.svg`), `src/app/apple-icon.png`. The full pack (PSD, EPS, PDF, PNG, about 47 MB) stays outside the repo.
**Brand pack rules to obey** (from its README): clear space is 3 units (the stem width) on all sides; horizontal lockup at least 160px wide, below that use the icon or the one-line lockup; icon at least 16px (use the favicon files under 32px); never recolour, rotate, stretch, add shadows or put the icon in a badge.
**Note:** `5iveStack-Labs_horizontal_reverse.svg` includes its own ink background rectangle and padding. Use it only on `ink` surfaces.
**Pack version:** "Logo Package v2.1, Routed Five, orange primary", dated 14 Nov 2026.
**Status:** Decided.

## D-13 Ink and paper differ slightly from the brand pack's "white" numbers (15 Nov)
**Note:** The pack's contrast figures were computed on white. The site surface is `paper` `#F4F6FA`, so the real numbers are slightly lower (for example cobalt 6.30:1 on paper vs 6.82:1 on white; orange 2.82:1 on paper vs 3.05:1 on white). `check-contrast.mjs` uses paper.
**Status:** Informational.

## D-14 Tooling choices (15 Nov)
**Decision:** No `packageManager` field (do not force a pnpm version on the team); `.nvmrc` pins Node 22; `engines.node >= 20.9.0` matches Next 16. `next lint` is not used: the lint script is `eslint`, as in the official template. `typecheck` is a separate script.
**Status:** Decided.

## D-15 M0 page reads colours from globals.css (15 Nov)
**Decision:** The proof page parses `--color-*` from `src/app/globals.css` at build time so displayed hex values cannot drift from the real tokens.
**Trade-off:** It reads a source file from a server component. Acceptable for a throwaway page that is removed in M2.
**Status:** Decided.

## D-16 Theme tokens are `@theme static` (15 Nov)
**Decision:** The main `@theme` block is `static`, so every token is always emitted as a CSS variable. Font tokens stay `@theme inline` because they reference `next/font` variables, so fonts are applied through utilities (`font-text`, `font-display`, `font-mono`) on elements, not through `var(--font-*)` in plain CSS.
**Reason:** Tailwind v4 normally emits only the variables it sees used; `static` guarantees JS (later the WebGL code) and plain CSS can read tokens. Behaviour of `static` combined with the `--*: initial` wipes was not tested (HANDOFF section 3).
**Status:** Decided, unverified.

## D-17 Lenis only on fine-pointer devices at Tier 1+, loaded lazily (15 Nov, M1)
**Decision:** Lenis smooths mouse-wheel scrolling only. It is created only when the tier is 1 or higher AND the device has a fine pointer with hover. Phones, tablets and Simple mode use native scrolling and never download Lenis. GSAP, ScrollTrigger and Lenis are loaded with dynamic `import()` after hydration. Lenis runs with `autoRaf: false`, driven by `gsap.ticker`, with `lenis.on("scroll", ScrollTrigger.update)` and `gsap.ticker.lagSmoothing(0)` (the integration shown in the Lenis README). `syncTouch` is false.
**Rejected:** Lenis on all devices (the plan said touch scroll stays native, so Lenis would add JS for no effect on phones); `lenis/react` wrapper (less control over lifecycle); static imports (adds first-load JS).
**Details:** Lenis honours `prefers-reduced-motion` itself, and our tier logic also disables it. The Lenis CSS rules are copied into `globals.css` from `lenis@1.3.27 dist/lenis.css`; re-copy them when upgrading Lenis. Anchor links use `anchors: { offset: -headerHeight }`, measured once at start; native scrolling uses `scroll-padding-top` on `html`.
**Status:** Decided, unverified in a browser (HANDOFF section 3).

## D-18 Tier detection and Simple mode (15 Nov, M1)
**Decision:** `src/lib/tier.ts` computes a tier and exposes it with `useTierState()`.
- Tier 0 if Simple mode is on, reduced motion is requested, Save-Data is on, WebGL is unavailable, or WebGL context was reported lost.
- Tier 2 if a fine pointer with hover, a viewport of 64rem or wider, and at least 4 logical cores.
- Otherwise Tier 1.
- `stepDownTier()` lowers the ceiling by one for the session (called by the M2 performance monitor). `reportWebglLost()` forces Tier 0. Turning Simple mode off clears the ceiling.
- Simple mode persists in `localStorage` under `5ive:simple-mode`, with every storage call in try/catch, and syncs across tabs.
- The server render and first client render both report Tier 0 so HTML and hydration match; the real tier arrives right after mount. `html[data-tier]` and `html[data-simple]` mirror the state for CSS and debugging.
- The WebGL probe creates one context and releases it immediately, because browsers cap open contexts.
**Caveats:** Core count is a rough hint. Save-Data and `connection` are not available in every browser. The 4-core threshold is a guess to tune on real devices (HANDOFF Q-10).
**Status:** Decided.

## D-19 Orange page-progress bar (15 Nov, M1) [REMOVED by D-72, 12 Dec 2026]
**Decision:** A 2px orange bar on the header's bottom edge shows scroll progress. It is scaled with `transform: scaleX(var(--page-progress))`. The variable is written by `ScrollEngine`, not by React state, so scrolling causes no re-render. Tier 0 uses a plain passive scroll listener (no GSAP downloaded); Tier 1+ uses ScrollTrigger.
**Reason:** It is the "active scroll indicator" use of orange the brand rules allow, and it exercises the real ScrollTrigger-to-CSS-variable pattern that M2 and M3 will use.
**Status:** Decided.

## D-20 Command palette (15 Nov, M1)
**Decision:** `cmdk` dialog opened by a visible Menu button on every screen size, and by Ctrl+K or Cmd+K. Phone: full-screen sheet with safe-area padding and a visible Close button. md and up: centred 36rem dialog. Header links are shown from `lg` upward only. Items use ink-on-paper, and ink background with paper text when selected; muted text is never used inside items because muted-on-ink fails contrast. The input text is body size (16px or more) so iOS does not zoom. While open, Lenis is paused through `lockScroll()` and the list carries `data-lenis-prevent`.
**Rejected:** Keyboard-only trigger (excludes touch users); a custom combobox (cmdk is small, headless and accessible); showing the macOS command symbol (not in the Latin font subset).
**Known risk:** cmdk's Radix dialog may log a dev-only warning about a missing dialog title. Fix if it appears: add `@radix-ui/react-dialog` as a direct dependency and render a visually hidden `Dialog.Title`.
**Status:** Decided.

## D-21 Navigation items are temporary (15 Nov, M1)
**Decision:** `src/content/nav.ts` points at the M0 proof-sheet sections so anchors can be tested now. The final information architecture is Systems `#systems`, Work `#work`, Consult `#consult`. Replace in M2 and M3.
**Status:** Temporary.

## D-22 GSAP licence resolved (15 Nov, M1)
**Finding:** GSAP 3.15.1 ships under the "Standard no charge license". Webflow's announcement says the whole toolset, including formerly paid plugins such as SplitText, is free and that the standard licence now covers commercial use. This closes HANDOFF A-03 in substance. Someone should still skim the licence text at gsap.com/standard-license once for restrictions that apply to the company's use.
**Status:** Resolved, with the one follow-up above.

## D-23 Minimal footer holds the Simple mode toggle (15 Nov, M1)
**Decision:** A small footer (company name and the Simple mode toggle with a one-line explanation) ships in M1 so the toggle is visible on every page and device. Contact details and links join it in M3 and M4.
**Status:** Decided.

## D-24 Skip link and landmarks (15 Nov, M1)
**Decision:** A skip link is the first focusable element and moves focus to `<main id="main" tabIndex={-1}>`. `main` suppresses its focus outline because it is a container, not a control. Every page must keep one `main` with that id.
**Status:** Decided.

## D-25 Layer value labels: L4 Scalability, L5 Usability (15 Nov, M2) [SUPERSEDED by D-62: the layers and value labels no longer appear on the site]
**Decision:** The owner confirmed the value-to-layer mapping and asked for the buzzwords "Innovation" and "Creativity" to be swapped for something concrete. L4 (custom software and backend) is labelled **Scalability** and L5 (Android and interfaces) **Usability**. L1 Precision, L2 Reliability and L3 Security are unchanged.
**Reason:** Both new words are testable engineering qualities rather than self-praise, and each can be backed by a proof line from real work. They live only in `src/content/layers.ts`, so changing them is a one-line edit.
**Status:** My pick, awaiting the owner's confirmation of the exact words (HANDOFF Q-11). Proceed with these meanwhile.

## D-26 Home page structure and the proof sheet (15 Nov, M2)
**Decision:** `/` is now the real home page: hero (headline, placeholder description, contact actions, dark viewport) followed by the five layers as readable text. In M2 this was a plain list ordered as the stack appears (L5 at the top); in M3a the list became the Systems walk (D-36), which carries the same text and reads in order L1 to L5. The M0 proof sheet moved to `/tokens` (noindex, not linked, removed in M5).
**Deviation from the plan:** The plan called for one shared canvas via Drei `View` for the hero and the Systems walk. M2 uses a single plain `Canvas` inside the hero viewport. Revisit in M3: the Systems walk can either reuse the same sticky viewport or adopt `View`.
**Status:** Decided.

## D-27 WebGL scene design (15 Nov, M2)
**Decision:** `StackScene.tsx` is fully procedural: no model files, textures or postprocessing, and no glow.
- Orthographic camera at about 24 degrees elevation and 45 degrees azimuth (position 12.95, 8, 12.95), matching the SVG's rhombus proportions (half height about 0.4 of half width). Zoom is recomputed from the container size so all five layers fit even at full scroll separation.
- Each layer is an ink slab with paper edges and a plane carrying a custom GLSL pattern: traces (L1), chips and pins (L2), network lattice (L3), code lines with a blinking cursor (L4), interface wireframe (L5). Sky draws structure, orange draws signal. Colours are read from the CSS tokens at runtime.
- An orange signal bus with three travelling packets stands at the front corner and links the layers. It spans exactly L1 to L5 (it first overshot the bottom layer, seen in the owner's screenshot and fixed).
- Load animation: layers rise apart and their patterns sweep in (GSAP, 1.8s, power3.out). Scroll: layers separate by up to 25% more across the first screen (ScrollTrigger progress written into a ref). Tier 2: gentle tilt following the pointer. Tier 1: slow self-drift, no pointer handlers, so vertical page scrolling is never trapped (`touch-action: pan-y`).
- Anti-aliasing only on Tier 2; pixel ratio capped at 2 (Tier 2) and 1.5 (Tier 1).
- Per-frame code mutates refs and uniforms only; nothing calls `setState` in the frame loop.
- Shader detail: every `fwidth`-based stroke is evaluated outside divergent branches, and `#include <colorspace_fragment>` converts the output colours to sRGB.
**Status:** Decided. **Never run.** GLSL compile errors, camera fit and look are unverified (HANDOFF section 3).

## D-28 Fallbacks and failure handling (15 Nov, M2)
**Decision:** The static SVG (`StackSvg.tsx`) is always rendered underneath. It is the entire visual on Tier 0 and the placeholder while the scene loads, and fades out (300ms) once the canvas reports ready. WebGL is only mounted on Tier 1 or 2, after hydration, through `next/dynamic` with `ssr: false`. Rendering pauses (`frameloop="never"`) while the viewport is off screen. A React error boundary and a `webglcontextlost` listener both call `reportWebglLost()`, which drops the visitor to Tier 0 for the session. `FpsGuard` measures frame rate in 2-second windows, ignores the first three windows (shader compilation and the load animation), ignores stalls over 0.5s, and calls `stepDownTier()` after two consecutive windows under 35 fps. It never steps back up.
**Caveat:** The SVG and the 3D scene are different drawings, so the crossfade may look slightly jumpy. Judge on a real device (HANDOFF section 3).
**Status:** Decided.

## D-29 M2 dependencies (15 Nov)
**Decision:** Added `three` 0.187.0 and `@react-three/fiber` 9.8.2 (runtime) and `@types/three` 0.187.0 (dev). NOT added: `@react-three/drei` (the plain-three scene and our own FPS guard replace what M2 would have used it for; `Edges`, `View` and `PerformanceMonitor` are not needed yet) and `@gsap/react` (GSAP is used imperatively with explicit cleanup). Both remain candidates for M3.
**Reason:** Smaller bundle and fewer moving parts. Versions were read from the npm registry on 15 Nov 2026 and the fiber peer range (React 19 below 19.4) matches React 19.3.1.
**Status:** Decided.

## D-30 Contact actions and the call to action (15 Nov, M2)
**Decision:** Owner-supplied contact details live in `src/content/site.ts`: fivestacklabs@gmail.com, +265 991 974 388 (phone and WhatsApp). The hero's primary call to action is an orange "Message us on WhatsApp" button (`https://wa.me/265991974388`) with an "Email us" link beside it. The footer lists email, phone and WhatsApp, and the command palette has a Contact group (WhatsApp, Call, Email). The M4 consultation form will become the primary action and the WhatsApp button will move beside it.
**Note:** Opening WhatsApp or a mailto link sends nothing through this website, so these links collect no personal data on the site itself.
**Status:** Decided.

## D-31 Placeholder copy (15 Nov, M2)
**Decision:** The owner approved placeholder copy to be changed later. Placeholders: the headline "We build every layer, from circuit board to app.", `site.description`, and the five layer summaries. Each is marked PLACEHOLDER in the code and must be replaced with real proof lines (HANDOFF Q-04, Q-06). Rule unchanged: no invented numbers, logos or testimonials.
**Status:** Interim.

## D-32 Site stays noindex until launch (15 Nov, M2)
**Decision:** `layout.tsx` keeps `robots: noindex, nofollow` so placeholder copy and preview deployments are not indexed. Remove it in M5 at launch.
**Status:** Decided.

## D-33 Switzer bundled with next/font/local, and what its licence requires (15 Nov 2026)
**Decision:** The owner downloaded Switzer from Fontshare and supplied `Switzer_Complete.zip`. `Switzer-Variable.woff2` (weight 100 to 900, upright only) is in `src/fonts/` with `Switzer-FFL.txt` and is loaded through `next/font/local` in `layout.tsx`, preloaded, with `adjustFontFallback: "Arial"`. The interim `@font-face` in `globals.css` and the empty `public/fonts/` folder were removed. No italic is bundled; add `Switzer-VariableItalic.woff2` only if italics are needed.
**Licence read (ITF Free Font License v2.0, dated 17 Aug 2026, `src/fonts/Switzer-FFL.txt`):** commercial use is allowed, and self-hosting on the company's own websites with `@font-face` is allowed. It forbids modifying the font files (the licence names WOFF2 modification, so the file must NOT be subsetted or converted), providing the font files to external designers, agencies or contractors, and making them available to third parties. Consequences:
- Keep the Git repository private; never publish the font files (HANDOFF A-07).
- Anyone outside the company who works on the code must download Switzer from Fontshare themselves.
- `next/font/local` serves the file unmodified, which stays within the licence. I have not subsetted it (unlike Hubot Sans and JetBrains Mono, which are OFL and were taken as Latin subsets from Fontsource).
**Rejected:** subsetting Switzer to save bytes; putting the file in `public/` (it would be exposed at a guessable URL, and `next/font` already optimises delivery).
**Status:** Decided. Supersedes D-11.

## D-34 Privacy notice approach (15 Nov 2026)
**Decision:** The owner asked for professional privacy wording with citations to the governing law. `docs/privacy-notice-draft.md` was written from the primary text of the Data Protection Act, 2024 of Malawi (Act No. 3 of 2024), which I read in full on 15 Nov 2026, and cites its sections: lawful bases (8), consent (14), information at collection (15(1)(a) to (h)), children (17), data subject rights (19 to 25), security (13, 35), breach notification (36, 37), cross-border transfers (38, 39), registration (41), complaints (44), penalties (45) and civil remedies (47). It is also written to the GDPR and UK GDPR standard (article numbers cited from general knowledge, not re-checked).
- Three parts: owner compliance map (not published), the notice for `/privacy`, and a short notice plus required unticked checkbox for the consultation form.
- Placeholders in [brackets] mark facts only the owner has (legal entity, address, retention periods, MACRA contact).
- Section 53 gave non-significant controllers a 24-month exemption from commencement; with commencement reported as 3 June 2024, that exemption appears to have ended around 3 June 2026, so the Act should be treated as applicable now. Confirm the Gazette commencement date.
- It is a draft, not legal advice. A Malawian lawyer must review it before publication.
**Status:** Draft. Build `/privacy` and the form notice in M4.

## D-35 First verification: owner's desktop screenshots (15 Nov 2026)
**Record:** The owner ran M2 locally and sent three desktop screenshots (about 1820px wide, development mode). They show the home page rendering, the five-layer WebGL scene with all patterns (so the shader compiled), the orange progress bar, the footer with contact links and the Simple mode button, and the new fonts. One defect was visible (signal bar overshooting the bottom layer) and was fixed. Nothing was shown about phones, the console, the command palette, Simple mode switching or tier behaviour. Full list: HANDOFF section 2.
**Phone addendum (S20 Ultra, Chrome, live site, 15 Nov 2026):** five phone screenshots show the home page, the WebGL stack on Tier 1, the progress bar, the full-screen Menu sheet and the Systems walk (sticky viewport, lifted active layer, orange step marker) all working. See HANDOFF section 2 for the list and what is still untested.
**Status:** Partial verification. Other phone widths and an iPhone remain.

## D-36 Systems walk (15 Nov 2026, M3a) [SUPERSEDED by D-62, 12 Dec 2026]
**Decision:** The "Five layers, one team" list became the Systems walk (`SystemsWalk.tsx`), anchored at `#systems` (header and palette link updated).
- A dark viewport stays visible with CSS `position: sticky`, not ScrollTrigger pinning, so phones keep native scrolling and avoid address-bar resize problems (plan section 5). On phones it sits under the header at 38% of the screen height; on desktop it sits beside the text.
- An `IntersectionObserver` with a 1%-tall band 60% of the way down the screen decides the active step; React state changes only when the active step changes. The viewport receives `focus` (layer level 1 to 5, or 0 for none). In WebGL the focused layer lifts by 0.28 units while others dim (shader alpha down to 30%, edges down to 25%); in the SVG fallback the focused layer lifts 14 units and the others fade to 30%. The orange marker beside the active step is the "active indicator" use of orange.
- Reuses `StackViewport` and `StackScene` (new `mode="walk"`: layers stay fully separated, no scroll scrubbing, no pointer tilt). There are at most two WebGL contexts on the page, and each scene is mounted only when its viewport first comes within 100px of the screen, so the Systems scene costs nothing until needed.
- Layers now carry a `services` list taken from the owner's company scope (real service names, not placeholder copy).
**Not done:** a rendering-tier-aware reduction of the walk on very low-end phones beyond what Tier 0/1 already do. If the second canvas hurts performance on the S20 Ultra, the fix is to reuse a single canvas.
**Status:** Decided. Unverified.

## D-37 Work section (15 Nov 2026, M3b)
**Decision:** `WorkSection.tsx` shows two projects, SMS Malawi and Saviour Digital Solutions, from the owner's own description and screenshots (`Resources.zip`). Each project is a text column (name, summary, role, "Built with" only where the owner said what it was, live link) plus four screenshots. On phones the screenshots form a swipeable strip inside its own scroll box (85% wide so the next image peeks in, scroll snapping, keyboard-focusable, with a "Swipe to see more screens." hint), so the page never scrolls sideways; from `lg` up they sit in a two-column grid. No cards: hairline rules only; screenshots keep a thin border so light pages stay visible.
- **Images:** 8 screenshots converted to WebP at 1400px wide, quality 78 (29 to 84 KB each, about 400 KB total), stored in `public/work/` and delivered through `next/image` (lazy, responsive `sizes`). Descriptive alt text was written for each from what is visible.
- **Facts only:** no outcome numbers or client results because none were supplied. The SMS Malawi stack was not given, so it is omitted.
- **Not done:** drawers or modal galleries (the plan's idea). With two projects and short text, inline rows are simpler and faster on phones. Revisit when there are more projects or long case studies.
- **Privacy and permission:** the owner said they have permission to show these projects. The SMS screenshots show a real school's name and a photo of its building. The sign-in and application screens show empty fields only. HANDOFF Q-04 asks for a written OK from the client.
**Status:** Decided. Unverified on devices.

## D-38 Hero headline and primary action (15 Nov 2026)
**Decision:** The owner asked for a catchier headline in the same direction and for email to be the primary action. The headline is now **"From sensor to screen, we build every layer."** It keeps the hardware-to-software message, opens with a rhythm (sensor, screen), and matches the five-layer stack. The orange primary button is **"Email us"**, opening `mailto:fivestacklabs@gmail.com` with a prefilled subject ("Enquiry from the 5iveStack Labs website"); "Message us on WhatsApp" is the secondary text link. The M4 consultation form will become the primary action.
**Alternatives offered to the owner:** "Circuit board to cloud, built by one team."; "Hardware to app. One team."; "We build the whole stack, down to the silicon."; the previous "We build every layer, from circuit board to app."
**Status:** Still a PLACEHOLDER until the owner approves (HANDOFF Q-12).

## D-39 Live URL and metadataBase (15 Nov 2026)
**Decision:** The owner deployed the site to Vercel at https://5ivestack-labs.vercel.app. `site.url` holds it and `layout.tsx` sets `metadataBase` from it so future Open Graph and canonical URLs resolve. The site stays `noindex` (D-32) until launch. Replace `site.url` when a custom domain is attached.
**Status:** Decided.

## D-40 Consultation form (15 Nov 2026, M4)
**Decision:** A three-step form in the "Start a consultation" section (`#consult`): (1) what you need (six services, multiple choice), (2) about you (organisation type, name, email, optional phone), (3) your message, the short privacy notice and a required, unticked consent checkbox. One question group per screen suits phones. Controls are at least 44px, text is 16px or larger (no iOS zoom), errors are stated in words ("Problem: ..."), and focus moves to each step's heading. The steps are a real sequence, so "Step 1 of 3" is used. The success screen repeats the visitor's email and offers email and WhatsApp as a fallback. The hero's primary button stays "Email us" (D-38); the form is the structured alternative.
**Rejected:** a single long form (poor on phones); a CAPTCHA (friction, third-party tracking); sending the visitor a confirmation email (more data and a spam-relay risk).
**Status:** Decided. Unverified on devices.

## D-41 Sending, spam defence and the on/off switch (15 Nov 2026, M4)
**Decision:** `POST /api/consult` sends one plain-text email through the Resend REST API (`POST https://api.resend.com/emails`, Bearer key, JSON body; `from`, `to`, `subject`, `text`, `reply_to`). I verified the endpoint and fields against Resend's documentation on 15 Nov 2026. No SDK is installed (no new dependency). The email carries a consent timestamp and the privacy notice date, and Reply-To is the visitor's address. Nothing is stored in a database, and the visitor's details are never logged (only the provider's status code on failure).
- **Defences:** same-origin check, hidden honeypot field (silently accepted, nothing sent), three-second time trap, authoritative server-side validation (`src/lib/consult.ts`, tested with Node: dedupes services, strips control characters and line breaks, rejects bad email, phone and message, requires consent), and a light in-memory rate limit of 5 requests per IP per hour (per serverless instance, so it only blunts casual abuse; add a shared store if spam appears).
- **Switch:** `consultEnabled()` is true only when `CONSULT_ENABLED=true`, `RESEND_API_KEY` is set AND `privacy.reviewed` is true. Until then the section shows plain contact links and the API returns 503. This enforces the rule that the form must not go live without a reviewed notice. The home page is built statically, so redeploy after changing the environment.
- **Provider facts to remember:** the test sender `onboarding@resend.dev` only delivers to the email the Resend account was created with (so create it with fivestacklabs@gmail.com, or verify a domain); the free plan was reported as 3,000 emails per month with a 100 per day cap (secondary source; confirm).
**Rejected:** the Resend SDK (an extra dependency for one call), SMTP through Gmail (app passwords, fragile), storing requests in a database (more personal data to protect).
**Status:** Decided. Unverified end to end.

## D-42 Privacy Notice page (15 Nov 2026, M4)
**Decision:** `/privacy` renders the notice from `docs/privacy-notice-draft.md` Part B, with the Malawi Data Protection Act, 2024 section references checked against the Act's published text. Unknown facts live in `src/content/privacy.ts`; each shows as "[... to be confirmed]" and a DRAFT banner lists them until none remain and `reviewed` is true. The Resend email provider is now named. The page is `noindex` like the rest of the site and linked from the footer and from the form. The form's short notice reads its entity name and retention wording from the same facts, so the two cannot disagree.
**Status:** Draft until reviewed by a Malawian lawyer (HANDOFF Q-08, A-08). Superseded by D-43: reviewed on 15 Nov 2026 per the owner.

## D-43 Privacy facts supplied and review recorded (16 Nov 2026)
**Decision:** The owner said a Malawian lawyer reviewed `/privacy` on the night of 15 Nov 2026 and asked for `reviewed: true`, which is set. Facts entered in `src/content/privacy.ts`: address "M & L Attorneys, Private Bag 202, Blantyre" (the page adds ", Malawi"), retention for enquiries "for up to 1 year after our last contact" (the owner chose 1 year; the draft suggested 24 months), last updated "16 November 2026" (my choice of date, editable), and the MACRA contact "Malawi Communications Regulatory Authority, 9 Salmin Amour Road, Private Bag 261, Blantyre, Malawi; macra.mw", taken from MACRA's own complaints page on 16 Nov 2026 (confirm a data-protection-specific contact with MACRA or counsel).
**Still missing:** the registered legal entity name, retention for server logs and for contract records. They show as "[... to be confirmed]" with a DRAFT banner on `/privacy`. The form gate does not check for them (it checks the switch, the key and `reviewed`), so it can be switched on while they are missing; the HANDOFF tells the owner to fill them first.
**Caveat:** I have not seen the lawyer's review and cannot verify it. The address may be the law firm's own contact rather than the registered office (Q-13).
**Status:** Decided; supersedes the "draft until reviewed" status of D-42.

## D-44 Search-engine launch switch and metadata (16 Nov 2026, M5a)
**Decision:** `SITE_INDEXABLE` (build-time environment variable, `src/lib/seo.ts`) controls everything: when not `true`, every page is noindex, `/robots.txt` disallows all and `/sitemap.xml` is empty. When `true`, pages are indexable, robots allows `/` but not `/api/` or `/tokens`, and the sitemap lists the home page and `/privacy` (no invented modified dates). Metadata: title template "%s | 5iveStack Labs" with default "5iveStack Labs | Software, embedded systems, networks and CCTV", description from `site.description` (still PLACEHOLDER copy), Open Graph and Twitter large-image cards, per-page canonical links, `metadataBase` from `site.url`, and one JSON-LD `Organization` with only facts already public on the site (name, url, logo, email, phone, English). The social preview is a static 1200 by 630 PNG: the brand reverse logo (900px wide) centred on brand ink, with alt text files.
**Rejected:** a generated image through `ImageResponse` (extra runtime risk for no gain), claiming service areas or social profiles that were not supplied.
**Status:** Decided. Unverified in the live build.

## D-45 Baseline security headers (16 Nov 2026, M5a)
**Decision:** `next.config.ts` sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` and a `Permissions-Policy` that disables camera, microphone, geolocation, payment and USB, on every route. HTTPS and HSTS are handled by Vercel.
**Not done on purpose:** a Content-Security-Policy. Next.js needs per-request nonces for inline scripts, and a wrong policy would break the site silently; add it later as its own tested task.
**Status:** Decided. Check nothing breaks (HANDOFF M5a checks).

## D-46 Accessibility review (16 Nov 2026, M5a)
**Decision:** A static review against WCAG 2.1 AA with 2.2 notes is in `docs/accessibility-review.md`. Fixes made: the graphic viewport (SVG and canvas) is `aria-hidden` as a whole because its meaning is in the page text; required form fields are marked in their labels and with `required`. Open: a pause control near the hero (WCAG 2.2.2, Q-15), the command palette's dialog title, and all device tests (screen readers, keyboard, zoom, text spacing).
**Status:** Review done; device testing outstanding.

## D-47 Pause-animation button declined (16 Nov 2026)
**Decision:** The owner said not to apply the pause-animation button recommended in the accessibility review. It had been built (a global paused flag in the tier store and a toggle under the hero) and was removed completely; nothing of it was delivered. The ways to stop the animation remain Simple mode (footer and Menu) and the visitor's reduced-motion setting, which the site respects. WCAG 2.2.2 (Pause, Stop, Hide) is a Level A criterion, so this is a known, owner-accepted gap; revisit if the site is ever assessed against WCAG.
**Status:** Decided by the owner.

## D-49 Email route diagnostics (16 Nov 2026)
**Decision:** After the owner reported the form failing, `/api/consult` now logs the email provider's error name and message (first 300 characters; no request body, no visitor details), catches network errors when calling the provider, and trims spaces and wrapping quotes from `RESEND_API_KEY`, `CONSULT_TO`, `CONSULT_FROM` and `CONSULT_ENABLED`. Visitors still see only the generic message. The likely cause is Resend's test-sender rule (the test sender delivers only to the Resend account's own email), see HANDOFF section 5a troubleshooting.
**First result (16 Nov 2026):** the owner's log showed `status 401`. Per Resend's error documentation that is `missing_api_key`: Resend does not recognise the key it received. The 403 test-sender cause suspected earlier was therefore not (yet) the failure; it can still appear once the key is valid.
**Status:** Decided. Fix is a correctly entered key (HANDOFF 5a item 4).

## D-51 Placeholder copy approved and polished (18 Nov 2026)
**Decision:** The owner approved the placeholder hero description and layer summaries ("YES, but polish for professional alignment"). Rewritten in `src/content/site.ts` and `src/content/layers.ts`: the description now opens with "We are a registered Malawian technology company" (the owner's own statement that the company is registered with the Malawi government) and lists the services in the owner's scope; each layer summary says what is built and for whom, with no outcomes or numbers. The consultation summary changed from "Independent advice" to "Practical advice" because independence was never stated by the owner.
**Not covered:** the hero headline "From sensor to screen, we build every layer." was not named in the approval; it stays as is and is listed as a question (Q-12).
**Supersedes:** the PLACEHOLDER marking in D-31 for the description and layer summaries.
**Status:** Decided.

## D-52 Footer redesigned (18 Nov 2026) [SUPERSEDED by D-63, 12 Dec 2026]
**Decision:** The flat footer became a dark ink surface (like the viewports) in three bands (originally four, see D-59): a call to action (large headline, orange "Email us", link to the consultation), (the five-values strip that was here was removed, D-59) link columns (logo, Explore, Contact, Display and legal with the Simple mode toggle), and a legal line with "Back to top". Section links use `/#id` so they work from `/privacy`. `data-viewport` on the footer flips the focus ring to paper. Colours follow D-05: paper text, sky for secondary text, orange only for the action and hover. `SimpleModeToggle` gained an `onDark` prop. The reverse logo's own background equals ink, so it sits flush. The footer says "Registered in Malawi", from the owner's statement.
**Rejected:** a giant wordmark (cannot be checked for overflow at every width without a browser), gradients and glows (banned), cards.
**Status:** Decided. Unverified on a real site build and on phones.

## D-53 Work screenshots as a curved 3D ribbon (18 Nov 2026)
**Decision:** The owner chose the "3D perspective coverflow stack": a convex ribbon whose centre card faces the viewer while neighbours curve away along an outward arc and tuck behind it. Built with CSS 3D transforms and z-index only (`src/components/work/CoverFlow.tsx`, `.flow-*` rules in `globals.css`); no new packages. Swipe or drag sideways, arrow keys, Home and End, press a side card, or Previous and Next buttons. `touch-action: pan-y` keeps vertical swipes scrolling the page; pointer capture starts only after an 8 px drag so plain presses still reach the buttons. Tier 0 (Simple mode, reduced motion, Save-Data) and no-JavaScript visitors keep the plain swipeable strip from D-37, because Simple mode promises no 3D. No pinning on vertical scroll (carried-forward rule for phones).
**Not built:** the mute and unmute video pill from the owner's notes. There are no videos yet. When screen recordings exist, the image list can take a video entry and the pill can be added to the centre card only.
**Verification:** bundled and run in headless Chromium with the real component and CSS: arc and depth look right at 390 and 1000 px, no horizontal overflow, touch swipe, mouse drag, keyboard and side-card press all change the screenshot, and a vertical touch swipe scrolls the page without changing it. Not yet seen on the live site or a real phone.
**Status:** Decided.

## D-55 Principles section needs content from the owner (18 Nov 2026)
**Decision:** The owner asked for the exact requirements. They are in `docs/principles-brief.md`. The section is not built and no placeholder is shown until at least four complete principles (rule, layer, true story, cost, permission) are supplied. No story is invented.
**Status:** Waiting on the owner.

## D-56 Hero headline emphasises software, web and system development (18 Nov 2026)
**Decision:** The owner wants the headline to highlight and emphasise software, web and system development. New headline: "Software, web and system development, built around your business." The first phrase sits on an orange marker highlight with ink text (6.21 to 1, per D-05); the h1 line height is 1.2 so the highlighted lines do not overlap. The hero description now leads with the same emphasis ("We specialise in software, web and system development, and we also design, build and install the hardware, networks and CCTV that those systems run on"), and the page title, Open Graph and Twitter titles read "5iveStack Labs | Software, web and system development". Hardware, networks and CCTV stay on the site (Systems, Lab) but are no longer the lead.
**Checked:** rendered with the real Hubot Sans font at 320, 390 and 1280 px: no sideways overflow, lines wrap cleanly. Not seen in the built site.
**Alternatives not used:** keep "From sensor to screen, we build every layer." (it leads with hardware); a plain headline with no highlight.
**Supersedes:** D-38 headline choice.
**Status:** Decided. The owner can change the wording in `src/app/page.tsx` only.

## D-57 Content-Security-Policy (18 Nov 2026)
**Decision:** The owner asked for the CSP now. It is set in `next.config.ts` as an enforced `Content-Security-Policy` header on every route: `default-src 'self'`; scripts and styles `'self' 'unsafe-inline'`; images `'self' data: blob:`; fonts `'self' data:`; `connect-src 'self'`; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`; `frame-ancestors 'none'`. Development adds `'unsafe-eval'` and WebSockets for hot reload only. The site loads nothing from other websites, so no third-party hosts are listed.
- **Why `'unsafe-inline'` for scripts:** the pages are built statically and Next.js writes small inline bootstrap scripts into them. Removing it needs a per-request nonce, which forces every page to render on demand (slower, and it changes how the environment variables are read). Left for later as a separate decision. The policy still blocks other sites' scripts, plugins, framing, form posts elsewhere and `<base>` tricks.
- **Safety switch:** set `CSP_REPORT_ONLY=true` in Vercel and redeploy to turn the policy into report-only (browsers log problems, nothing is blocked). Leave unset normally.
- **Left out on purpose:** `upgrade-insecure-requests` (breaks a local `next start` over http), a nonce policy, report endpoints.
**Verification:** the exact header strings were read from `next.config.ts` and served by a test server to headless Chromium. **Not verified:** the real Next.js build and Vercel, and every page and the hero's WebGL scene under the policy. The owner's first check after deploy: open the live site with the browser console open and look for "Refused to ..." messages (section M3e in the handoff). If anything breaks, use `CSP_REPORT_ONLY=true` and send the console message.
**Status:** Decided. Unverified on the live site.

## D-58 Privacy facts filled (18 Nov 2026)
**Decision:** Owner answers: the registered legal name is exactly the project name, "5iveStack Labs"; the M & L Attorneys address is the registered office; for retention "choose the standard recommended period". Entered in `src/content/privacy.ts`: legal entity "5iveStack Labs"; server logs "up to 30 days" (the draft's own suggestion, written as a ceiling because the host may keep them for less); contract records "for the life of the contract and then for the period required by law or by our legal obligations" (the draft's own suggestion; no fixed number was invented because the legal period is for counsel to name). Because the legal name equals the trading name, the notice no longer says "trading as 5iveStack Labs". "Last updated" is now 18 November 2026. All DRAFT banners and "[... to be confirmed]" markers are gone.
**Open:** counsel reviewed the notice on 15 Nov 2026 before these values were filled; they should glance at the three filled values and the removed "trading as" (Q-13).
**Status:** Decided.

## D-59 Footer: five-values strip removed (18 Nov 2026)
**Decision:** The owner asked to get rid of the L1 to L5 section in the footer. Removed from `src/components/shell/Footer.tsx` together with its `layers` import. The footer is now three bands: call to action, link columns (logo, Explore, Contact, Display and legal), legal line. The five layers still appear in the Systems section.
**Status:** Decided.

## D-61 Hero idle invitation: what the shut laptop does before the first scroll (11 Dec 2026)
**Problem:** Before scrolling, the hero was a closed laptop on an empty dark stage with a small "Scroll to open" line. It said nothing about the company and gave no reason to scroll. A full-screen hero with nothing below it is the "false floor" NN/g describe in "The Illusion of Completeness": in their test of a full-screen video hero, six of eight users did not realise they could scroll and clicked the main button instead.
**Decision (all in `LaptopHero.tsx`, `laptopRig.ts`, `globals.css`; copy in `src/content/site.ts`):**
- **Teaser copy** above the laptop: "There's a business running in here." plus one line saying what the company does ("Software, web and systems, and the hardware they run on. Built in Malawi."). The first line opens a specific question that the opened screen answers (information-gap curiosity, Loewenstein 1994; Golman and Loewenstein); the second makes sure a visitor who never scrolls still knows what 5iveStack does. Words rise out of line masks once on load (60 ms stagger, expo-out). The teaser fades and lifts away in the first 10% of the scroll. Owner-editable in `site.heroTeaser`.
- **Lid peeks:** at 1.9 s, then every 6.5 s of rest, the lid lifts 5 to 8 degrees and settles (rise 0.55 s, hold 0.35 s, ease down 0.9 s; no overshoot). At most five automatic peeks per visit. Reason: the onset of motion captures attention but continuous motion is soon ignored (Abrams and Christ, "Motion onset captures attention", Psychological Science 2003), so brief motion onsets beat a loop, and a cap avoids nagging. Peeks resume 2.5 s after the visitor returns to the top.
- **Display spill:** while the lid is only slightly open, a warm point light in front of the display lights the keys and trackpad through the gap (strongest at 5 to 16 degrees, gone by 50). It is real scene lighting, not a glow, blur or bloom (D-06 still holds). It shows the screen is on inside.
- **Sleep light:** a small pill on the front edge of the base breathes between the dark off colour and orange: a raised cosine then a rest at zero, the waveform described in Apple's "Breathing status LED indicator" patent (US 6,658,577), slowed to a 3.6 s breath plus 1.2 s rest. It goes dark as the lid opens. Flat colour, no halo. Orange here is a signal, as D-19 allows.
- **Cue tied to the lid:** the cue's 2px track fills orange with the real lid angle, and a JetBrains Mono readout shows that angle (0 to 106 degrees), peeks included. This is real data, so mono is allowed (D-07). The cue stays while the lid opens and leaves before the camera flies in.
- **Click, tap or hover:** hovering the laptop with a mouse lifts the lid 10 degrees, shows a pointer and changes the cue to "Click to open". Clicking or tapping the laptop, or the cue (now a real button, at least 44px tall), scrolls the page to the end of the runway over 2.6 s so the same animation plays; any wheel, touch or key press cancels it (Lenis `scrollTo` when Lenis is running). If the cue was used, focus moves to the screen's h1 once it is flat, because the cue disappears.
- **Framing:** while shut, the laptop is fitted into the free band between the teaser and the cue: the camera steps back or in (`idlePull`, -0.25 to 1.2 of the far distance) until the projected outline fits 94% of the band and 16px side margins, then camera and target rise together (`idleDrop`) to centre it. Both blend out as the lid opens, so the opening shot is unchanged. Re-fitted on resize and when the teaser's height changes (font load). On screens under 50rem tall the teaser steps down from display to headline size.
- **Cost:** while at the top, the scene is redrawn at 30 fps for the sleep light and at full rate only while the lid moves; nothing renders while the stage is off screen or the tab is hidden.
**Rejected:** a bouncing arrow or mouse icon (banned bounce, and the Viget eye-tracking study found custom scroll indicators rarely noticed); typewriter or rotating-word headlines (worn-out pattern); auto-scrolling the page by itself (takes control from the visitor); a light leak or glow from the lid seam (banned glow).
**Unchanged:** Tier 0 (reduced motion, Save-Data, Simple mode, no WebGL) never sees any of this; it gets the flat hero. Landscape phones under 420px tall still fall back to the flat hero (existing rig rule).
**Checked:** headless Chromium (SwiftShader WebGL) at 1440x900, 1366x768, 1920x1080, 390x844, 360x640 and 412x915: teaser and laptop never overlap, peek shows 7 degrees at 2.6 s, hover lifts to 10 degrees with the "Click to open" label, scrolling opens to 106 degrees and reaches flat mode, cue and laptop click both open and focus lands on the h1. `pnpm typecheck`, `pnpm lint` (no errors), `check:banned` and `check:contrast` pass. **Not checked:** real phones and real GPUs, how the spill light looks on real displays, Safari.
**Status:** Decided.

---

## Carried-forward decisions from the plan (still in force)
- One scroll owner: Lenis on window plus GSAP ScrollTrigger as the only choreography layer; no Drei ScrollControls, no Motion library.
- Hero geometry is procedural; no `.glb` in v1; no bloom or glow. (The shared-canvas-via-`View` idea is deferred, D-26.)
- Three rendering tiers (SVG, light WebGL, full WebGL) with runtime step-down and a visible Simple mode.
- No ScrollTrigger pinning on phones; CSS sticky plus ScrollTrigger progress.
- No database; consultation requests go out as email from a route handler (built, D-40 and D-41).
- No telemetry in v1 unless a real feed exists.
- Superseded by D-62: the site explains five parts (devices, setup, network, software, app) in plain language. The L1 to L5 codes and value labels are gone from the page.
- English only; Vercel; npm and pnpm available to the owner locally.

## D-62 Services section replaces the 3D stack walk (12 Dec 2026)
**Decision:** The pinned 3D "five layers" walk (D-36) and its WebGL stack scene were deleted. A Services section (`src/components/services/`, anchor `#services`) replaces them. The nav item is now "Services".
**Why:** The owner found the walk generic and too complicated for a simple visitor, and wants a business site that is as seamless as possible but still tells a story. Nielsen Norman Group ("Scrolljacking 101") finds that scroll-hijacked, pinned sequences disorient visitors, fail more on phones and hide important text.
**How it works:** The story is the order a system is built in: the devices, the setup, the network, the software, the app. A sticky intro column on wide screens, and a single vertical line whose orange fill grows as each part passes 65% down the screen. Ordinary scrolling, no pinning, no hidden text, no WebGL. With reduced motion, Simple mode or no script the line is fully orange. Spacing, palette and radius follow the existing rules.
**Copy rules:** Plain business language. Say what it is, what the client gets, then the technical term in brackets. No L-codes, no unexplained jargon. Copy lives in `src/content/services.ts`.
**Removed:** `StackScene`, `StackSvg`, `StackViewport`, `SystemsWalk`, `src/content/layers.ts`, and the `@react-three/fiber` dependency (`three` stays for the laptop hero).

## D-63 Footer rebuilt as a conversation (12 Dec 2026) (superseded by D-76)
**Decision:** The footer has no columns, tables or divider lines. Part one is a question, "Have a system in mind?", with the email address as the largest link and an orange "Start a consultation" button, plus phone and WhatsApp. Part two is the logo, a plain sentence about the company, the current time in Malawi (`MalawiClock.tsx`) and three large links with one-line descriptions. Part three is the small print: copyright, Privacy Notice, Back to top and Simple mode. Link hover is a 2px orange underline that grows in width (no scaling, per the banned patterns).
**Why:** The owner asked for a creative, non-standard arrangement without tabled design or splitting lines. Separation is made with space, scale and weight only. Supersedes D-52 and updates D-59.
**Kept:** dark ink surface with `data-viewport`, sky for secondary text, orange only for the action and hover, spacing on the 4px scale.

## D-64 Consultation form uses plain language (12 Dec 2026)
**Decision:** Option labels, step titles and intro were rewritten for non-technical visitors. Option ids are unchanged so the API and email keep working. Examples: "Custom software, a website or an online platform", "Electronic devices or sensors (embedded and IoT hardware)", "Advice on what to choose (IT and technical consultation)". Steps: "What do you need?", "Who are we speaking to?", "Tell us about it". The privacy paragraph is untouched because it was legally reviewed (D-58).

## D-66 Business sections added, gated on real content (12 Dec 2026)
**Decision:** Following the section advice given to the owner, seven sections were built and wired into the home page in this order: Services, How we work, Who we help, Work, Proof, Products, About, Questions, Talk to us (book a call), Consult. All copy and data live in `src/content/company.ts`.
**Rule:** Nothing is invented. How we work (four steps), Who we help (three groups, only SMS Malawi named as an example) and Talk to us (WhatsApp, phone, optional `meetingUrl`) are written now and visible. Proof, Products, About and team, and Questions render nothing until the owner supplies entries (`ready` flags), so the live page never shows empty boxes or "coming soon". Questions are listed without answers; only answered ones show. The About and Questions nav links appear automatically once those sections have content.
**Owner to supply:** true figures and agreed quotes (Proof), the company story and people (About), answers to the five listed questions (cost, time, support, outside Malawi, code ownership), any packaged products, and an optional booking link. Also confirm the four "How we work" steps match how you really work.
**Rules kept:** no cards, gradients, shadows or scaling; FAQ uses native `details` (works without script and by keyboard); sections are separated by space, not lines.

## D-67 About page, menu, Work viewer; Simple mode replaced by automatic fallback (12 Dec 2026)
**About:** The story, vision, mission and team live on `/about`; the home page carries a short About with the three names and a link. Reason: the team and mission are read by people deciding whether to trust us, which is a page-length read, while the home page must stay quick to scan. Copy was edited from the owner's text (premium, shorter, no dashes). Services, How we work, Who we help, Work and Questions stay on the home page because each is short; Work should get a page per project (`/work/[slug]`) once there are four projects or real outcomes.
**Questions:** answers drafted for cost, time and support from the owner's own statements (tailored to goals and budget, ongoing support). Two questions (outside Malawi, code ownership) have no answer and stay hidden. The "Talk to us" band was dropped: with no booking link it only repeated the Consult section and the footer.
**Menu:** The command palette (D-20) and the `cmdk` dependency were replaced by a full-screen ink sheet on a native `<dialog>` that lists every page and section with a one-line description, plus ways to contact us. Nav links are absolute (`/#id`, `/about`) so they work from every page. The same list feeds header, menu and footer.
**Work:** The 3D ribbon (D-53) is gone. Each project shows its screens in a plain browser frame whose address bar links to the live site, with one always-visible text tab per screen and a short fade (none for reduced motion). No auto-rotation and no hidden arrows, following Nielsen Norman Group's carousel and tab guidance. Section is titled "Our work: Systems we have built."
**Simple mode removed:** The visitor no longer chooses. The hero uses the plain photo version (Tier 0) automatically for reduced motion, Save-Data, a 2G connection, a device with 1 GB of memory or less, no WebGL or a lost context, and it drops to it live if the connection becomes slow. The saved browser setting no longer exists, so its row was removed from the Privacy Notice (this reduces what the notice describes; counsel need not re-review). Accessibility: reduced motion is honoured automatically; the earlier "stop animation" control is now the system setting only.

## D-68 Fewer calls to action, hiring on the About page, new About heading (12 Dec 2026)
**Calls to action:** A contact prompt had crept into almost every section (hero, Services, About, footer, plus the form). Reduced to three touchpoints: the hero (orange "Start a consultation" and WhatsApp), the Consult form, and the footer (email set large, with phone and WhatsApp as plain links; its orange button was removed). The Services "Ask for advice" link and the About closing buttons were removed. The reference site, Angle Dimension, has about ten action prompts down one page, which is a warning rather than a model.
**About heading:** The About page no longer repeats the home hero line. New h1: "Engineering and technology, built in Blantyre." The closing "From an idea to a working solution" block was removed because it repeated the footer's question and the Who we help section.
**Careers:** A Careers section sits at the end of the About page (not on the home page, to avoid another prompt there). No roles are invented: with none listed it says so and invites applications by email; add entries to `about.careers.roles` in `src/content/company.ts` and they appear.
**How we work:** stays as four text steps. Screenshots show what was built (Work), not how we work, and the reference site has no process section at all.

## D-69 The school system is shown by its client, without role or stack (12 Dec 2026)
**Decision:** The owner moved on from the name "SMS Malawi". The system is a school ERP that is set up as each school's own (its name, colours, website, needs and size), not a subscription to a shared product. The Work entry is now titled by the client, Chikangawa Hills Academy, and describes it that way; the Schools line in Who we help says the same. "Our role" and "Built with" were removed from every project: a business buyer does not need them, "Developer" did not say who, and the stack is a technical detail that belongs in a proposal. The fields were deleted from `src/content/work.ts` and the Work section.
**Open:** a product name for the school system (the Products section stays hidden until one is chosen), and a web address for the live school site that does not carry the old name (the browser frame still shows `sms-malawi.vercel.app`).

## D-70 Product named "5iveStack School ERP"; Products section live (12 Dec 2026)
**Decision:** The owner asked for a name, an "ERP" category and the Products section live. Name: **5iveStack School ERP**. Reasons: it says what it is in three words, it ties the product to the company brand, and a purely invented word risks clashing with an existing trademark (not checked; clear the name before printing or registering it). The Products section now shows it, ahead of Work, which serves as its proof (Chikangawa Hills Academy). The Work entry's web address was left as it is, by the owner's instruction.

## D-71 Team on its own page; home page order decided (12 Dec 2026)
**Team:** `/team` is its own page so each person has room for a portrait and a biography (photo is optional per person in `src/content/company.ts`; put images in `public/team/`). The home page no longer lists names: its About block is two sentences with links to Team and Our story. `/about` keeps the story, vision, mission and Careers, with a pointer to the team. Team is in the nav, menu, footer and sitemap.
**Home order and why:** Hero (says what we do) then Services (what exactly), Who we help (is it for me), Product (something ready to use), Work (proof), How we work (what happens if I contact you), About (who are you), Questions, Consult. Rule used: answer the visitor's questions in the order they ask them. About does not come first: visitors judge the offer before the people, and the hero already says who we are in one line. How we work moved after the proof because the process only matters once the visitor believes we can deliver.

## D-72 3D hidden on 2G only; progress bar removed; School ERP page; branded 404 (12 Dec 2026)
**3D fallback:** On the owner's instruction the plain photo hero is used only on a 2G connection (not 3G), plus Save-Data, reduced motion, no WebGL, a context loss, or a device reporting 1 GB of memory or less (was 2 GB). Risk the owner accepted: on a 3G connection the 3D code downloads (about the size of one large photo) and there is no live frame-rate guard, so a weak phone may stutter. If that shows up on real phones, the safest fix is an automatic frame-rate check that drops to the photo hero.
**Progress bar removed:** The orange bar under the header (D-19) duplicated the browser's scrollbar, sat on the header like a divider line, and used orange, which the rules keep for the main action. The code that wrote the progress value was removed too.
**School ERP page:** `/school-erp` is the product page, built only from facts the owner has stated: what it covers, who uses it, that it is set up as each school's own, and the live example (the Chikangawa screens). Not included because nothing has been supplied: pricing, hosting, security, support terms. The Products section now links to it.
**404:** a branded not-found page with two next steps.
**Outside review (12 Dec 2026), what was taken and what was not:** see the chat reply of that date. Taken: School ERP page, 404, SEO checks (already present: sitemap, robots, canonical URLs, social images, organisation data). Not taken: replacing the hero headline, regrouping services into three pillars, a budget field in the form, a review screen in the form.

## D-73 School ERP facts from the code; payment model; project labels (12 Dec 2026)
**Facts:** The School ERP page now lists what the system covers from its repository (admissions and applications, students and guardians with a parent portal, classes, timetable and attendance, exams, term results and MANEB records, fees, invoices, payments, instalment plans and scholarships, budgets and payroll, staff HR and leave, library, assets, purchasing and stock, and the public school website with news and events), and the user types it supports (admin, finance, library, HR, exam officers, teachers, parents, students). The Saviour entry was checked against its repository and live text.
**Labels:** Chikangawa Hills Academy is shown as a "Live demonstration" (owner: it is live and a demo); Saviour as a "Live website".
**Payment model (owner's terms):** buy once, pay in instalments, support at an agreed rate, optional upgrades at an agreed charge, no monthly subscription. Reasoning for the wording: schools collect fees by term and cannot carry a monthly bill; inflation was 23.8% in March 2026 with exchange-rate pressure on imported goods (Ministry figures reported by AllAfrica, 22 April 2026), so a fixed monthly price is risky for both sides. No price figures are published; the page says terms are agreed with each school. To confirm with the owner: that the plan and price are put in writing before work starts (not claimed on the page yet).

## D-74 New hero headline and subtitle (12 Dec 2026)
**Decision:** Headline "Building technology that works for Malawian business." Subtitle "We build the system, install the equipment and stay to support it, so you deal with one team, not five." Chosen by the owner from five options written for school heads and bursars, shop and office owners, institutions and NGOs, in plain Malawian English. The headline names who we serve, so the subtitle states the offer (one team for the whole job) instead of repeating "Malawian". The earlier headline, "We build what moves business forward", is retired. The closed-laptop teaser (D-61) is unchanged. Checked at 360, 390 and 1440 px wide.


## D-75 Closed-laptop teaser sits behind the laptop (12 Dec 2026)
**Decision:** The idle teaser is now part of the laptop scene instead of text laid over it. The headline "There's a business running in here." is set at hero size, centred, in a layer under the transparent WebGL canvas (teaser z-index 0, canvas 1), with the sub line above it. The rig measures the shut laptop's top edge (`--idle-top`) and the headline's foot rests about 40% of one line behind the lid, so the laptop is in front of the words on any screen shape. As the lid rises the screen covers more of the words, and closing the lid brings them back; the words fade out once the lid passes a fifth open, so nothing floats above the open screen. No new 3D work, no video, no extra image weight. Reduced motion, Save-Data, 2G and no WebGL (Tier 0) never run this layer: they show the plain hero. The words are real text. Rejected: a stock top-down desk flat-lay (generic, licensed, clashes with the 3D perspective, noisy), a video or "live" background (bandwidth in Malawi, the laptop is already the motion), a saturated full-field blue (contrast and orange pairing; the ink navy stays). On phones (under 640 px wide) the foot is tucked less, so the last word stays readable. Checked at 360, 390, 1366x650 and 1440x900.

## D-76 Footer regrouped under plain titles (12 Dec 2026)
**Decision:** The footer follows the owner's cleaner sample: the invitation ("Have a system in mind?") with the email address, call and WhatsApp on the right; then the brand (logo, one line, Malawi time) and three short link groups, "What we do" (Services, Work), "Company" (About, Team, Questions once answered) and "Get in touch" (Consult, Email us, WhatsApp, Call us); then one line of small print with the Privacy Notice and Back to top. The long list of page names with a description under each is gone, since the Menu already carries those. Page links still come from the one nav list, so the footer cannot list something the header lacks. The sample's divider lines, panel shading and drop shadow are not used (no rules, no shadows); groups are separated by space and by the group titles. Replaces D-63. Checked at 390 and 1440 px, no sideways scroll.

## D-77 Section spacing tightened (12 Dec 2026)
**Decision:** The gap between home-page sections was 160px everywhere (96px margin plus 64px padding), the same on a phone, more than six times the 24px between a heading and its content, and uneven before the consultation form. It is now 64px on phones (mt-8 + pt-8) and 96px from the medium breakpoint up (mt-12 + pt-12), one rule for every section including the consultation form. Sub-pages (About, Team, School ERP) stack blocks 48px apart on phones and 64px from medium up; the footer sits 48px / 64px below the last section. Spacing inside sections is unchanged; all values stay on the 4/8/12/16/24/32/48/64/96/128 scale. Measured before and after at 390 and 1440 px.

## D-78 Teaser is the headline alone, larger (12 Dec 2026)
**Decision:** The blue description line is removed from the closed-laptop teaser; "There's a business running in here." stands alone behind the laptop (D-75). With the line gone the headline is set larger (up to 9rem, about 130 px at 1440, 53 px on a phone) with tighter line height and the full screen width, which also lets the laptop be framed larger. On short wide screens (under 800 px tall) the size is capped by screen height so the sentence stays on one line and the lid tucks less (15% of a line) instead of cutting into the words. The sentence about software, web, systems and hardware is not lost: the hero's own subtitle and the Services section say it. `site.heroTeaser.sub` is deleted. Checked at 390, 1024x768, 1280x720, 1366x650, 1440x900.

## D-79 Teaser on tablet and desktop: three tall capital lines (13 Dec 2026)
**Decision:** From 640 px wide up, the teaser is exactly three centred lines in capitals: THERE'S A BUSINESS / RUNNING IN / HERE. The letters are set narrower (font-stretch 82%) and heavy (800) with tight line height so the words read tall, "HERE." is in orange (the signal colour, used once), and the laptop is framed so its lid just covers the foot of "HERE.". Size is the smaller of 10.4 vw and 13.5 vh, so three lines never push the laptop off a short laptop screen (it replaces the earlier rules that cut the size on screens under 800 px tall, which also hit phones and produced one long line). Phones keep the wide mixed-case stack, which the owner approved. Inspired by the owner's reference page; its glow, gradient and drop shadows, its Inter font and its "We build digital experiences" label are not used. Checked at 360, 390, 1024, 1366x650, 1366x768, 1440x900 and 1920x1080.

## D-80 Same tall capital teaser on phones (13 Dec 2026)
**Decision:** The phone teaser now uses the same narrow, heavy capitals with "HERE." in orange as tablet and desktop (D-79), in four centred lines (THERE'S A / BUSINESS / RUNNING IN / HERE.) at up to 17.6 vw, which leaves a margin of about 24 px each side at 390 px wide. The earlier wide mixed-case phone stack is retired. Checked at 320, 360, 390 and 430 px wide.

## D-81 Menu: smaller titles, no descriptions (15 Dec 2026)
**Decision:** The Menu shows each page and section as a plain title only; the line of blue description under each is removed (and the unused `description` field is deleted from the nav list). Titles are smaller (title size on phones, headline size from the medium breakpoint up, was headline and display) with tighter spacing, so all six entries and the contact links fit on one screen without scrolling on a laptop or a phone. Applies to desktop and mobile.

## D-82 One action, contact details in two places, three-field form (15 Dec 2026)
**Decision:** (1) The one action is now called "Start a consultation" everywhere it is a button or a heading: hero, footer, 404, School ERP page, Services. The header link is "Consultation" (the section it goes to). "Consult", "Start a project", "Talk to us", "Get in touch", "Ask for advice", "Ask for a demonstration" and "Contact us" are retired as names for the action. (2) Phone, WhatsApp and email are listed in two places only: the Menu ("Contact") and the footer ("Contact" column, with an anchor `#contact`). Removed from the hero (the WhatsApp link), the consultation section, the form's thank-you and error messages (they point to the Menu), and the footer's own call-to-action block, which is now the headline and one button. The Privacy Notice and the Careers mailto keep their addresses because they have a legal or single-purpose reason. If the form is switched off, the section points to the footer's contact details. (3) The consultation form is one screen: name, phone (required, we call or message on WhatsApp), what you need, and the consent box. The service and organisation tick lists and the email field are gone, so the email sent to us no longer has a Reply-To (we reply by phone or WhatsApp); the Privacy Notice and its draft now list name, phone number and message. (4) Orange text on light backgrounds: none exists on the site (orange is used for fills, lines and the one word "HERE." on ink); `check-banned` now fails on `text-orange` so it cannot creep in (orange on paper is about 2.8:1).

## D-83 Consultation form reworked from research: email or phone, shorter privacy layer, better errors (15 Dec 2026)
**Why:** The owner pointed out that big institutions do not deal on WhatsApp, so a phone-only form (D-82) shuts them out. He asked for the form to be researched and built to the best practice, one that attracts customers and does not bore them.

**Evidence used** (Baymard, CXL, GOV.UK Design System, Forrester, Disruptive Advertising's optional-field test, HubSpot on multi-step forms, a success-message guide; the NN/g pages could not be read because the fetch service was rate-limited, so nothing here rests on them):
- Single column, labels above the field, no placeholder-as-label (Baymard; CXL measured a single column about 15 seconds faster than two).
- Fewer fields win, but requiring a phone number cost one test 43% of its leads. Baymard found 15% of people would never give a phone number. Forrester: there is no universal field count, it depends on the audience.
- Mark what is optional and what is required; unclear marking made 44% of users stall at one checkout (Baymard).
- Validate on submit, keep what was typed, move focus to the problem, be lenient on formats and never reject a real address (GOV.UK, Baymard).
- Multi-step helps long forms; for a contact request a single screen is right (HubSpot's own caveat).
- A thank-you should confirm receipt, say what happens next and give a timescale the team can keep.

**Decision:**
1. **Email or phone, at least one, both visible.** Fields: name; "How can we reach you?" with Email address and Phone number (calls and WhatsApp); what do you need; the consent box. Institutions give an email, small businesses give a phone number, and anyone can give both. When an email is given the message we receive carries a Reply-To, so Reply works. Phone-only requests still say "reply by phone or WhatsApp".
2. **Lenient checks.** Email: something@something.something, no spaces and none of `< > , ; "` (so it cannot add recipients). Phone: spaces, dots, hyphens and brackets are ignored; 7 to 15 digits with an optional leading +.
3. **Errors.** Shown on submit only; the cursor moves to the first problem (so a phone user is not left looking at a button with errors scrolled off the top); an error clears the moment its field is fixed; typing in one field never adds an error to another; the message says what to do ("Check the phone number. It needs 7 to 15 digits."). What the visitor typed is kept after any failure.
4. **Privacy layer shortened** to who, why, how long, "some outside Malawi" and a link to the full Privacy Notice (a layered notice). The consent checkbox stays, because the notice relies on consent as well as on steps taken at the visitor's request; whether it can go is a question for the person who reviews the notice. The duplicated "5iveStack Labs, trading as 5iveStack Labs" is gone.
5. **What happens next** is stated under the button and in the thank-you: we reply within one working day, by the email or phone the visitor gave, to agree a time to talk. The promise lives in `site.consultReply` so it is changed in one place. The owner must be able to keep it.

**Considered and rejected:** a "How should we reach you?" choice with one changing field (an extra tap and a decision for everyone, and the visitor can give only one route); an Organisation field (put "who you are" in the hint under the message instead); a budget or service picker (abandonment, and D-82 already removed them); multi-step; CAPTCHA (the honeypot and time trap stay); validating on blur; floating labels; a date and time picker for the call; an automatic confirmation email to the visitor (it would let a stranger make us send mail to any address, and the test sender cannot do it until a domain is verified in Resend).

**Open:** the message field is still required (it qualifies the lead and is what institutions expect to write). If real numbers show people leaving at that box, make it optional. A confirmation email to the visitor is worth adding once a domain is verified in Resend.

## D-84 School ERP has its own consultation form (15 Dec 2026)
**Decision:** The `/school-erp` page now carries its own "Start a consultation about the School ERP" form, and its buttons go to it (the home form stays for everything else). It is the same component and the same endpoint as the home form with `kind="school-erp"`, so the checks, spam traps, rate limit, Reply-To and privacy layer are identical.

**Why:** A school is the buyer, not a person: the useful first facts are which school and how big, not a paragraph about "what do you need". The product is also defined (admissions, fees, results and so on), so the open question can be one short line. Fewer words to write for a headteacher, a better-prepared first call for us.

**Fields (D-83 rules apply):** your name; your school (required); how can we reach you (email and/or phone, at least one); how many pupils (optional, a list: up to 200, 201 to 500, 501 to 1,000, more than 1,000, not sure); what should it fix first (optional, a hint says "for example fees, results or admissions"); the consent box. Only name, school, a way to reach you and consent are required. Optional fields are marked "(optional)". The home form's message stays required because it has no other context.

**The email we receive:** subject "School ERP request from {name}, {school}", with School and Pupils lines, "What they want fixed first", and a Reply-To when an email was given. The thank-you and the line under the button say we reply within one working day "to agree a time to show you the School ERP".

**Considered and rejected:** tick-lists of the eight modules (D-82 removed ticks; eight rows is a long scroll on a phone, and one written line is quicker for the visitor and more telling for us); a "demonstration or quotation" choice (the call settles it, and the live demonstration is on the same page); a role field (learned on the call); a price or budget field (no figures are published or invented).

**Privacy:** the Privacy Notice and its draft now say that on the School ERP form we also ask for the school's name and, if the visitor chooses, its size. The school's name is not personal data on its own, but it identifies the sender's workplace, so it is declared.

