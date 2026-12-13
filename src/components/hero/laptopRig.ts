/*
  Laptop scroll rig (decision D-60). Loaded lazily by LaptopHero, only on Tier 1 and 2.
  Everything is procedural: no model files, no photo textures, no postprocessing, no glow.

  How it works
  - A closed laptop lies on a dark stage. Scrolling through the runway opens the lid around its
    hinge, then flies the camera into the screen until the screen fills the stage.
  - The screen is the real hero HTML. It is projected with CSS3DRenderer using the same camera as
    the WebGL laptop, and the laptop's display is a transparent hole in the WebGL canvas, so the
    HTML shows through it (the standard CSS3D plus WebGL cut-out technique).
  - World units are CSS pixels: the display plane is --screen-w px wide in the CSS3D scene and the
    laptop model is scaled to match. At the end of the flight the camera sits exactly one CSS
    perspective distance from the plane, so one plane pixel is one screen pixel.
  - At the very end the screen is moved out of the 3D layer into the stage as plain flat DOM, at
    the same size and crop, so text is sharp and links work. Scrolling back reverses it.
  - Rendering happens only when the scroll state or stage size changes and while the stage is on
    screen. Scroll progress comes from GSAP ScrollTrigger (no pinning: the stage is CSS sticky).
*/

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { CSS3DObject, CSS3DRenderer } from "three/addons/renderers/CSS3DRenderer.js";
import { getLenis } from "@/lib/scroll";

export type LaptopRigOptions = {
  root: HTMLElement; // the <section>; receives data-laptop, data-flat and the size variables
  runway: HTMLElement; // tall box whose scroll distance drives the animation
  stage: HTMLElement; // sticky box that holds the canvas and the CSS3D layer
  home: HTMLElement; // where the screen lives when the rig is off
  screen: HTMLElement; // the hero HTML, moved into the 3D scene
  tier: 1 | 2;
  onContextLost: () => void;
};

export type LaptopRig = { destroy: () => void };

// ---- Model dimensions, in model units (the display is 3.2 wide, 16:10) ----
const SCREEN_ASPECT = 1.6;
const SW = 3.2; // display width
const SH = SW / SCREEN_ASPECT; // display height, 2.0
const LW = 3.4; // lid width
const LH = 2.3; // lid height
const LT = 0.07; // lid thickness
const BW = 3.4; // base width
const BD = 2.3; // base depth
const BT = 0.1; // base thickness
const HINGE_Y = BT + 0.03;
const HINGE_Z = -BD / 2 + 0.02;
const BEZEL_TOP = 0.1;
const SCREEN_CY = LH - BEZEL_TOP - SH / 2; // display centre, measured up the lid
const OPEN_ANGLE = THREE.MathUtils.degToRad(106);
const FOV = 32;

// ---- Scroll choreography (progress 0 to 1 across the runway) ----
const LID_START = 0.03;
const LID_END = 0.42;
const FLY_START = 0.28;
const FLY_END = 0.9;
const FLAT_ON = 0.985; // hand over to flat DOM at or above this
const FLAT_OFF = 0.965; // go back to 3D below this

const Y_AXIS = new THREE.Vector3(0, 1, 0);

// ---- Idle invitation (D-61): what the closed laptop does before the first scroll ----
// Research behind the numbers is in docs/DECISIONS.md D-61. In short: the onset of motion catches
// the eye but steady motion is soon ignored (Abrams and Christ 2003), so the lid lifts briefly
// now and then instead of looping, and stops after a few tries so it never nags.
const DEG = Math.PI / 180;
const PEEK_FIRST = 1.9; // s after mount: after the teaser words have landed
const PEEK_EVERY = 6.5; // s of rest between peeks
const PEEK_MAX = 5; // automatic peeks per visit; hovering still lifts the lid after that
const PEEK_AMPS = [7, 5, 8, 6, 7]; // degrees, varied so it reads as alive, not mechanical
const PEEK_RISE = 0.55; // s
const PEEK_HOLD = 0.35; // s
const PEEK_FALL = 0.9; // s
const HOVER_ANGLE = 10 * DEG; // the lid lifts this far while the pointer rests on the laptop
// Limits for the shut framing search: how far the camera may step in (bigger laptop) or back.
const IDLE_PULL_MIN = -0.25;
const IDLE_PULL_MAX = 1.2;
const RETURN_DELAY = 2.5; // s at the top of the page before peeks resume after scrolling back
// Sleep light: a raised cosine and then a rest at zero, the shape described in Apple's breathing
// status LED patent (US 6,658,577). The cycle is slowed to read as calm on a big screen.
const LED_ACTIVE = 3.6; // s
const LED_REST = 1.2; // s
// Warm light from the display spilling onto the keys while the lid is only slightly open.
const SPILL_INTENSITY = 14;
const IDLE_FPS = 30; // the sleep light alone needs no more than this
const OPEN_DURATION = 2.6; // s, click or tap to open
const CUE_SCROLL = "Scroll to open"; // must match the label in LaptopHero.tsx
const CUE_CLICK = "Click to open";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Lid lift for one automatic peek, in radians, at `t` seconds since it began (null when done). */
function peekEnvelope(t: number, amplitude: number): number | null {
  if (t < PEEK_RISE) return amplitude * easeOut(t / PEEK_RISE);
  if (t < PEEK_RISE + PEEK_HOLD) return amplitude;
  const f = (t - PEEK_RISE - PEEK_HOLD) / PEEK_FALL;
  if (f < 1) return amplitude * (1 - ease(f));
  return null;
}

/** Sleep light brightness, 0 to 1, at time `t` seconds. */
function breathe(t: number): number {
  const phase = t % (LED_ACTIVE + LED_REST);
  if (phase >= LED_ACTIVE) return 0;
  return (1 - Math.cos((2 * Math.PI * phase) / LED_ACTIVE)) / 2;
}

// Colours come from the CSS tokens so there is one source of truth.
function readToken(name: string): THREE.Color {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(`--color-${name}`)
    .trim();
  return new THREE.Color(raw || "#ffffff");
}

type KeyRect = { x: number; z: number; w: number; d: number };

// Plain chiclet layout: a short function row, four full rows and a bottom row. Width 2.8.
function keyLayout(): KeyRect[] {
  const keys: KeyRect[] = [];
  const pitch = 0.2;
  const x0 = -1.4 + pitch / 2;
  const row = (z: number, d: number, count: number) => {
    for (let i = 0; i < count; i += 1) keys.push({ x: x0 + i * pitch, z, w: pitch, d });
  };
  row(-0.95, 0.11, 14);
  row(-0.76, 0.17, 14);
  row(-0.56, 0.17, 14);
  row(-0.36, 0.17, 14);
  row(-0.16, 0.17, 14);
  const zb = 0.04;
  for (let i = 0; i < 3; i += 1) {
    keys.push({ x: -1.4 + 0.15 + i * 0.3, z: zb, w: 0.3, d: 0.17 });
    keys.push({ x: 1.4 - 0.15 - i * 0.3, z: zb, w: 0.3, d: 0.17 });
  }
  keys.push({ x: 0, z: zb, w: 1.0, d: 0.17 });
  return keys;
}

export function mountLaptop(opts: LaptopRigOptions): LaptopRig | null {
  const { root, runway, stage, home, screen } = opts;

  // Do not start a runway under a visitor who is already part-way down the page.
  if (window.scrollY > 24) return null;
  if (screen.parentNode !== home) return null;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: opts.tier === 2,
      alpha: true,
      powerPreference: opts.tier === 2 ? "high-performance" : "default",
    });
  } catch {
    return null;
  }

  // Turn the section into a runway first, so the stage has its real size when measured.
  root.dataset.laptop = "on";
  root.dataset.flat = "false";
  const startW = stage.clientWidth;
  const startH = stage.clientHeight;
  if (startW < 300 || startH < 420) {
    delete root.dataset.laptop;
    delete root.dataset.flat;
    renderer.dispose();
    return null;
  }

  let destroyed = false;
  const screenNext = screen.nextSibling;
  const colors = {
    ink: readToken("ink"),
    paper: readToken("paper"),
    rule: readToken("rule"),
    inkMuted: readToken("ink-muted"),
    orange: readToken("orange"),
  };

  // ---------------------------------------------------------------- WebGL scene
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.tier === 2 ? 2 : 1.5));

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const envTarget = pmrem.fromScene(envScene, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.9;
  track(envTarget);
  envScene.dispose();
  pmrem.dispose();

  const key = new THREE.DirectionalLight(colors.paper, 1.1);
  key.position.set(-3, 6, 5);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(FOV, startW / startH, 1, 10000);

  const aluminium = track(
    new THREE.MeshStandardMaterial({ color: colors.rule, metalness: 0.85, roughness: 0.36 }),
  );
  const trackpadMat = track(
    new THREE.MeshStandardMaterial({ color: colors.paper, metalness: 0.7, roughness: 0.22 }),
  );
  const darkMat = track(
    new THREE.MeshStandardMaterial({ color: colors.ink, metalness: 0.05, roughness: 0.55 }),
  );
  const dotMat = track(new THREE.MeshBasicMaterial({ color: colors.inkMuted }));
  // Transparent hole: written with no blending so the CSS3D screen behind the canvas shows through.
  const holeMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x000000,
      opacity: 0,
      blending: THREE.NoBlending,
      side: THREE.DoubleSide,
    }),
  );

  const group = new THREE.Group();
  scene.add(group);

  // Base
  const baseGeo = track(new RoundedBoxGeometry(BW, BT, BD, 4, 0.035));
  const base = new THREE.Mesh(baseGeo, aluminium);
  base.position.set(0, BT / 2, 0);
  group.add(base);

  // Keys (one instanced mesh)
  const keyRects = keyLayout();
  const keyGeo = track(new RoundedBoxGeometry(1, 1, 1, 2, 0.1));
  const keys = new THREE.InstancedMesh(keyGeo, darkMat, keyRects.length);
  const dummy = new THREE.Object3D();
  const KEY_H = 0.022;
  const KEY_GAP = 0.03;
  keyRects.forEach((k, i) => {
    dummy.position.set(k.x, BT + KEY_H / 2, k.z);
    dummy.scale.set(k.w - KEY_GAP, KEY_H, k.d - KEY_GAP);
    dummy.updateMatrix();
    keys.setMatrixAt(i, dummy.matrix);
  });
  keys.instanceMatrix.needsUpdate = true;
  group.add(keys);
  track(keys);

  // Trackpad
  const padGeo = track(new RoundedBoxGeometry(1.15, 0.006, 0.7, 2, 0.003));
  const pad = new THREE.Mesh(padGeo, trackpadMat);
  pad.position.set(0, BT + 0.002, 0.62);
  group.add(pad);

  // Hinge barrel
  const hingeGeo = track(new THREE.CylinderGeometry(0.042, 0.042, 2.6, 16));
  hingeGeo.rotateZ(Math.PI / 2);
  const hinge = new THREE.Mesh(hingeGeo, darkMat);
  hinge.position.set(0, HINGE_Y, HINGE_Z);
  group.add(hinge);

  // Lid: pivot at the hinge. In its own frame the lid stands up (+Y) and the screen faces +Z.
  const lid = new THREE.Group();
  lid.position.set(0, HINGE_Y, HINGE_Z);
  group.add(lid);

  const lidGeo = track(new RoundedBoxGeometry(LW, LH, LT, 4, 0.035));
  const lidBody = new THREE.Mesh(lidGeo, aluminium);
  lidBody.position.set(0, LH / 2, -LT / 2);
  lid.add(lidBody);

  const plateGeo = track(new THREE.PlaneGeometry(LW - 0.05, LH - 0.05));
  const plate = new THREE.Mesh(plateGeo, darkMat);
  plate.position.set(0, LH / 2, 0.0015);
  lid.add(plate);

  const holeGeo = track(new THREE.PlaneGeometry(SW, SH));
  const hole = new THREE.Mesh(holeGeo, holeMat);
  hole.position.set(0, SCREEN_CY, 0.003);
  lid.add(hole);

  const dotGeo = track(new THREE.CircleGeometry(0.014, 16));
  const dot = new THREE.Mesh(dotGeo, dotMat);
  dot.position.set(0, LH - BEZEL_TOP / 2, 0.0032);
  lid.add(dot);

  // Sleep light: a small pill on the front edge of the base, breathing while the lid is shut.
  // Flat colour only (no bloom or halo, D-06): it moves between the dark "off" colour and orange.
  const ledOff = colors.inkMuted.clone();
  const ledMat = track(new THREE.MeshBasicMaterial({ color: ledOff, toneMapped: false }));
  const ledGeo = track(new THREE.CapsuleGeometry(0.014, 0.1, 4, 12));
  ledGeo.rotateZ(Math.PI / 2);
  const led = new THREE.Mesh(ledGeo, ledMat);
  led.position.set(0, BT * 0.55, BD / 2 + 0.002);
  led.scale.set(1, 1, 0.35);
  group.add(led);

  // Display spill: warm light from the screen that only reaches the keys through a narrow gap.
  // It sits just in front of the display, so it lights nothing outside while the lid is shut.
  const spill = new THREE.PointLight(colors.orange.clone().lerp(colors.paper, 0.4), 0, 1, 0);
  spill.position.set(0, SCREEN_CY, 0.06);
  lid.add(spill);

  // Brand mark on the outside of the lid. Upright for a viewer in front of the closed laptop.
  let logoMesh: THREE.Mesh | null = null;
  const logoGeo = track(new THREE.PlaneGeometry(0.5, 0.5));
  const logoMat = track(
    new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }),
  );
  let dirty = true;
  new THREE.TextureLoader().load("/brand/icon-512.png", (texture) => {
    if (destroyed) {
      texture.dispose();
      return;
    }
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    logoMat.map = texture;
    logoMat.needsUpdate = true;
    track(texture);
    logoMesh = new THREE.Mesh(logoGeo, logoMat);
    logoMesh.position.set(0, LH / 2, -LT - 0.002);
    logoMesh.rotation.x = Math.PI;
    lid.add(logoMesh);
    dirty = true;
  });

  // ---------------------------------------------------------------- CSS3D screen
  const holder = document.createElement("div");
  const cssScene = new THREE.Scene();
  const cssObject = new CSS3DObject(holder);
  cssObject.element.style.pointerEvents = "none";
  cssScene.add(cssObject);
  const css3d = new CSS3DRenderer();
  css3d.domElement.className = "hero-layer";
  renderer.domElement.className = "hero-layer";
  renderer.domElement.setAttribute("aria-hidden", "true");
  stage.prepend(renderer.domElement);
  stage.prepend(css3d.domElement);
  holder.appendChild(screen);
  screen.inert = true;

  // ---------------------------------------------------------------- layout
  let W = startW;
  let H = startH;
  let m = 1; // CSS px per model unit
  let dFinal = 1000;
  let dFar = 1000; // camera distance for the closed laptop, in px
  let idleDrop = 0; // camera and target rise by this while shut, so the laptop sits lower, in px
  let idlePull = 0; // extra camera distance while shut, as a share of the far distance

  const layout = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (w < 2 || h < 2) return;
    W = w;
    H = h;
    // The display plane covers the stage at 16:10. Sizes keep the stage's parity so every offset
    // is a whole pixel (sharp text in flat mode).
    const wp = W + 2 * Math.ceil((Math.max(W, SCREEN_ASPECT * H) - W) / 2);
    const hp = H + 2 * Math.ceil((wp / SCREEN_ASPECT - H) / 2);
    m = wp / SW;
    const fx = (wp - W) / 2;
    const fy = (hp - H) / 2;

    const style = root.style;
    style.setProperty("--screen-w", `${wp}px`);
    style.setProperty("--screen-h", `${hp}px`);
    style.setProperty("--frame-w", `${W}px`);
    style.setProperty("--frame-h", `${H}px`);
    style.setProperty("--frame-x", `${fx}px`);
    style.setProperty("--frame-y", `${fy}px`);
    style.setProperty("--flat-x", `${-fx}px`);
    style.setProperty("--flat-y", `${-fy}px`);
    holder.style.width = `${wp}px`;
    holder.style.height = `${hp}px`;

    renderer.setSize(W, H);
    css3d.setSize(W, H);
    camera.aspect = W / H;
    camera.fov = FOV;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    dFinal = H / (2 * tanHalf); // CSS perspective distance: 1 plane px = 1 screen px
    camera.near = dFinal * 0.02;
    camera.updateProjectionMatrix();
    group.scale.setScalar(m);

    // Far pose: a three-quarter view of the closed laptop, framed to fit the stage.
    const aspect = W / H;
    const widthFit = LW / (aspect >= 1 ? 0.5 : 0.62) / (2 * tanHalf * aspect);
    const heightFit = 3.6 / (2 * tanHalf);
    dFar = Math.max(widthFit, heightFit) * m;
    camera.far = dFar * 4;
    camera.updateProjectionMatrix();
    // Light range is in world units (px), not in the scaled model's units.
    spill.distance = 1.8 * m;
    fitIdle();
    dirty = true;
  };

  // ---------------------------------------------------------------- idle framing (D-61)
  // While shut, the laptop is framed into the free band between the teaser text and the cue, as
  // large as fits, on any screen shape. The search moves the camera back (idlePull) until the
  // laptop's projected outline fits, then raises camera and target together (idleDrop) to centre
  // it in the band. Both blend out as the lid opens, so the opening shot is unchanged.
  const corner = new THREE.Vector3();
  const outlinePoints: [THREE.Object3D, number, number, number][] = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (const y of [0, BT]) outlinePoints.push([group, (sx * BW) / 2, y, (sz * BD) / 2]);
      for (const z of [0, -LT]) outlinePoints.push([lid, (sx * LW) / 2, sz < 0 ? 0 : LH, z]);
    }
  }
  const idleOutline = () => {
    const saved = lidPeek;
    lidPeek = HOVER_ANGLE; // leave room for the largest lift
    pose(0);
    lidPeek = saved;
    camera.updateMatrixWorld();
    let top = Infinity;
    let bottom = -Infinity;
    let left = Infinity;
    let right = -Infinity;
    for (const [frame, x, y, z] of outlinePoints) {
      corner.set(x, y, z);
      if (frame === group) corner.multiplyScalar(m);
      else frame.localToWorld(corner);
      corner.project(camera);
      const px = ((corner.x + 1) / 2) * W;
      const py = ((1 - corner.y) / 2) * H;
      top = Math.min(top, py);
      bottom = Math.max(bottom, py);
      left = Math.min(left, px);
      right = Math.max(right, px);
    }
    return { top, bottom, left, right };
  };
  const fitIdle = () => {
    // Layout offsets, not bounding boxes: the teaser is translated while scrolling.
    const topIn = (el: HTMLElement) => {
      let y = 0;
      for (let n: HTMLElement | null = el; n && n !== stage; n = n.offsetParent as HTMLElement | null) {
        y += n.offsetTop;
      }
      return y;
    };
    // The headline is under the canvas on purpose: the laptop is framed to overlap its foot, so
    // the shut lid hides part of the words (D-75).
    // A share of one line of type, whatever the size or number of lines. Phones tuck less: the
    // laptop is narrow and the last word has to stay readable.
    const fontPx = teaserLine ? parseFloat(getComputedStyle(teaserLine).fontSize) : 0;
    // One line on a wide, short screen: tuck less, or the lid cuts into the middle of the words.
    const oneLine = teaserLine ? teaserLine.offsetHeight < fontPx * 1.5 : false;
    const tuck = W < 640 ? 0.1 : oneLine ? 0.15 : 0.18;
    const overlap = fontPx * tuck;
    // Height, not position: the teaser is placed from the laptop (--idle-top), so its offset would feed back.
    const bandTop = teaserBox ? 24 + teaserBox.offsetHeight - overlap : 24;
    const bandBottom = openButton ? topIn(openButton) - 8 : H - 64;
    const room = (bandBottom - bandTop) * 0.94;
    let pull = IDLE_PULL_MIN;
    idleDrop = 0;
    for (; pull < IDLE_PULL_MAX; pull += 0.025) {
      idlePull = pull;
      const o = idleOutline();
      if (o.bottom - o.top <= room && o.left >= 16 && o.right <= W - 16) break;
    }
    idlePull = Math.min(pull, IDLE_PULL_MAX);
    const a = idleOutline();
    idleDrop = m;
    const b = idleOutline();
    const pxPerM = (b.top + b.bottom - a.top - a.bottom) / 2; // image shift for a lift of m
    const want = (bandTop + bandBottom) / 2 - (a.top + a.bottom) / 2;
    idleDrop = pxPerM > 0.5 ? (want / pxPerM) * m : 0;
    // Tell the CSS where the shut laptop's top edge is, so the headline under the canvas can tuck
    // its foot behind the lid on any screen shape (D-75).
    root.style.setProperty("--idle-top", `${idleOutline().top.toFixed(1)}px`);
    root.style.setProperty("--teaser-overlap", `${overlap.toFixed(1)}px`);
  };

  // ---------------------------------------------------------------- per-frame state
  const C = new THREE.Vector3();
  const N = new THREE.Vector3();
  const U = new THREE.Vector3();
  const pNear = new THREE.Vector3();
  const pFarNow = new THREE.Vector3();
  const tFarNow = new THREE.Vector3();
  const tgt = new THREE.Vector3();
  const scratchScale = new THREE.Vector3();
  let isFlat = false;

  // Idle invitation state (D-61). All times in seconds.
  let clock = 0; // since mount; drives the sleep light
  let idleClock = 0; // time spent at the top of the page
  let nextPeekAt = PEEK_FIRST;
  let peeksDone = 0;
  let peekStartedAt = -1;
  let peekAuto = 0; // lift from the automatic peek, radians
  let hoverTarget = 0;
  let hoverNow = 0;
  let lidPeek = 0; // the larger of the two, added to the scroll-driven lid angle
  let ledLevel = 0;
  let sinceIdleRender = 0;
  let wasAtTop = true;
  let idleReady = false;
  let lastDeg = -1;
  const readout = root.querySelector<HTMLElement>("[data-lid-readout]");
  const openButton = root.querySelector<HTMLButtonElement>("[data-hero-open]");
  const cueLabel = root.querySelector<HTMLElement>("[data-cue-label]");
  const teaserBox = root.querySelector<HTMLElement>("[data-teaser-box]");
  const teaserLine = root.querySelector<HTMLElement>("[data-teaser-line]");

  const pose = (p: number): number => {
    const open = ease(seg(p, LID_START, LID_END));
    // The peek fades out as the scroll takes over the lid, so the two never fight.
    const angle = open * OPEN_ANGLE + lidPeek * (1 - open);
    lid.rotation.x = Math.PI / 2 - angle;

    // Sleep light goes dark as the lid opens, as on a real laptop.
    ledMat.color.copy(ledOff).lerp(colors.orange, ledLevel * (1 - smooth(0, 0.12, open)));
    // Spill is strongest through a narrow gap and gone once the lid is well open.
    spill.intensity =
      SPILL_INTENSITY * smooth(1 * DEG, 5 * DEG, angle) * (1 - smooth(16 * DEG, 50 * DEG, angle));
    group.updateMatrixWorld(true);
    hole.getWorldPosition(C);
    N.set(0, 0, 1).transformDirection(hole.matrixWorld);
    U.set(0, 1, 0).transformDirection(hole.matrixWorld);

    // Far pose: a three-quarter view from above that, as the lid opens, lowers, swings round to the
    // front, rises and backs off, so the taller open laptop stays whole in the frame.
    const el = THREE.MathUtils.degToRad(42 - open * 17);
    const az = THREE.MathUtils.degToRad(-16 * (1 - open));
    // While shut the camera also stands a little further back, so the first scroll reads as
    // stepping towards the laptop.
    const dist = dFar * (1 + 0.35 * open + idlePull * (1 - open));
    tFarNow.set(0, (0.1 + open * 1.0) * m + idleDrop * (1 - open), 0);
    pFarNow.set(
      Math.sin(az) * Math.cos(el) * dist,
      Math.sin(el) * dist + tFarNow.y,
      Math.cos(az) * Math.cos(el) * dist,
    );

    const e = ease(seg(p, FLY_START, FLY_END));
    pNear.copy(N).multiplyScalar(dFinal).add(C);
    camera.position.lerpVectors(pFarNow, pNear, e);
    tgt.lerpVectors(tFarNow, C, e);
    camera.up.lerpVectors(Y_AXIS, U, e).normalize();
    camera.lookAt(tgt);

    // Put the CSS3D screen exactly on the display. Its size is already in px, so scale stays 1.
    hole.matrixWorld.decompose(cssObject.position, cssObject.quaternion, scratchScale);
    cssObject.scale.set(1, 1, 1);
    return angle;
  };

  const setFlat = (flat: boolean) => {
    if (flat === isFlat) return;
    isFlat = flat;
    if (flat) {
      stage.appendChild(screen);
      css3d.domElement.style.display = "none";
      renderer.domElement.style.display = "none";
    } else {
      holder.appendChild(screen);
      css3d.domElement.style.display = "";
      renderer.domElement.style.display = "";
      dirty = true;
    }
    root.dataset.flat = flat ? "true" : "false";
    screen.inert = !flat;
  };

  const apply = (p: number) => {
    root.style.setProperty("--hero-p", p.toFixed(4));
    setFlat(isFlat ? p >= FLAT_OFF : p >= FLAT_ON);
    if (isFlat) return;
    const angle = pose(p);
    renderer.render(scene, camera);
    css3d.render(cssScene, camera);

    // The cue's track and readout follow the real lid angle, peeks included.
    root.style.setProperty("--lid", (angle / OPEN_ANGLE).toFixed(4));
    const deg = Math.round(angle / DEG);
    if (readout && deg !== lastDeg) {
      lastDeg = deg;
      readout.textContent = `${deg}°`;
    }
  };

  // ---------------------------------------------------------------- scroll
  gsap.registerPlugin(ScrollTrigger);
  const stickyTop = () => parseFloat(getComputedStyle(stage).top) || 0;
  let target = 0;
  let current = 0;
  const trigger = ScrollTrigger.create({
    trigger: runway,
    start: () => `top ${stickyTop()}px`,
    end: () => `bottom ${stickyTop() + stage.clientHeight}px`,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      target = self.progress;
    },
  });

  let visible = true;
  const observer =
    typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(([entry]) => {
          visible = entry?.isIntersecting ?? true;
          if (visible) dirty = true;
        });
  observer?.observe(stage);

  // Advances the idle invitation by dt seconds. Returns true while the lid itself is moving.
  const stepIdle = (dt: number): boolean => {
    clock += dt;
    if (!idleReady && clock > 1.7) {
      idleReady = true;
      root.dataset.idleReady = "true";
    }

    const atTop = target < 0.001 && current < 0.001;
    if (atTop) {
      if (!wasAtTop) nextPeekAt = Math.max(nextPeekAt, idleClock + RETURN_DELAY);
      idleClock += dt;
      const canStart = peekStartedAt < 0 && peeksDone < PEEK_MAX && hoverTarget === 0;
      if (canStart && idleClock >= nextPeekAt) peekStartedAt = idleClock;
    } else if (hovering) {
      setHover(false);
    }
    wasAtTop = atTop;

    let moving = false;
    if (peekStartedAt >= 0) {
      const amplitude = (PEEK_AMPS[peeksDone % PEEK_AMPS.length] ?? 6) * DEG;
      const lift = atTop ? peekEnvelope(idleClock - peekStartedAt, amplitude) : null;
      if (lift === null) {
        // Finished, or cut short by scrolling (then the lift eases out below).
        peekStartedAt = -1;
        peeksDone += 1;
        nextPeekAt = idleClock + PEEK_EVERY;
      } else {
        peekAuto = lift;
        moving = true;
      }
    }
    if (peekStartedAt < 0 && peekAuto > 0) {
      peekAuto = peekAuto < 0.0005 ? 0 : peekAuto * Math.exp(-dt * 10);
      moving = true;
    }

    const hoverDiff = hoverTarget - hoverNow;
    if (Math.abs(hoverDiff) > 0.0005) {
      // Exponential approach: no overshoot, no bounce (D-06).
      hoverNow += hoverDiff * (1 - Math.exp(-dt * 7));
      moving = true;
    } else if (hoverNow !== hoverTarget) {
      hoverNow = hoverTarget;
      moving = true;
    }

    lidPeek = Math.max(peekAuto, hoverNow);
    ledLevel = breathe(clock);
    return moving;
  };

  const tick = (_time: number, deltaMs: number) => {
    if (destroyed || !visible) return;
    const dt = Math.min(deltaMs, 100) / 1000;
    const diff = target - current;
    if (Math.abs(diff) > 0.0002) {
      // Light damping so wheel steps and touch flicks glide instead of snapping.
      current += diff * (1 - Math.exp(-dt * 12));
      dirty = true;
    } else if (current !== target) {
      current = target;
      dirty = true;
    }
    if (stepIdle(dt)) dirty = true;
    // The sleep light alone is redrawn at a modest rate, and only while it can be seen.
    if (current < 0.1) {
      sinceIdleRender += dt;
      if (sinceIdleRender >= 1 / IDLE_FPS) dirty = true;
    }
    if (!dirty) return;
    sinceIdleRender = 0;
    dirty = false;
    apply(current);
  };

  const resizeObserver =
    typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => layout());

  const onLost = (event: Event) => {
    event.preventDefault();
    opts.onContextLost();
  };
  renderer.domElement.addEventListener("webglcontextlost", onLost);

  // ---------------------------------------------------------------- hover, click and tap to open
  // In usability tests visitors often click a big hero instead of scrolling it (NN/g, "illusion of
  // completeness"). So the laptop itself, and the cue under it, also open the lid: they scroll the
  // page to the end of the runway, which plays the same animation a scroll would.
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hitTargets = [base, lidBody];
  const inviting = () => !isFlat && current < 0.05;
  // While the pointer rests on the laptop the lid lifts and the cue says what a click will do.
  let hovering = false;
  const setHover = (on: boolean) => {
    hoverTarget = on ? HOVER_ANGLE : 0;
    if (on === hovering) return;
    hovering = on;
    stage.style.cursor = on ? "pointer" : "";
    if (cueLabel) cueLabel.textContent = on ? CUE_CLICK : CUE_SCROLL;
  };
  const overLaptop = (event: PointerEvent) => {
    const rect = stage.getBoundingClientRect();
    ndc.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    raycaster.setFromCamera(ndc, camera);
    return raycaster.intersectObjects(hitTargets, false).length > 0;
  };
  const onControl = (event: Event) =>
    event.target instanceof Element && event.target.closest("a, button") !== null;

  let openTween: gsap.core.Tween | null = null;
  const interruptEvents = ["wheel", "touchstart", "keydown"] as const;
  const stopOpen = () => {
    openTween?.kill();
    openTween = null;
    for (const name of interruptEvents) window.removeEventListener(name, stopOpen);
  };
  // Keyboard and screen reader users who opened it with the cue land on the headline, because the
  // cue itself disappears once the screen is flat.
  let focusAfterOpen = false;
  const focusHeadline = () => {
    if (destroyed || !focusAfterOpen) return;
    focusAfterOpen = false;
    const active = document.activeElement;
    if (active !== openButton && active !== document.body) return;
    const title = screen.querySelector<HTMLElement>("h1");
    if (!title || screen.inert) return;
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  };
  const openLaptop = () => {
    setHover(false);
    const end = trigger.end;
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(end, {
        duration: OPEN_DURATION,
        easing: ease,
        onComplete: () => window.setTimeout(focusHeadline, 300),
      });
      return;
    }
    stopOpen();
    const proxy = { y: window.scrollY };
    openTween = gsap.to(proxy, {
      y: end,
      duration: OPEN_DURATION,
      ease: "power2.inOut",
      onUpdate: () => window.scrollTo({ top: proxy.y, behavior: "instant" }),
      onComplete: () => {
        stopOpen();
        window.setTimeout(focusHeadline, 300);
      },
    });
    // The visitor's own scroll or key press always wins over the automatic one.
    for (const name of interruptEvents) window.addEventListener(name, stopOpen, { passive: true });
  };

  let downX = 0;
  let downY = 0;
  let downAt = 0;
  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const hit = inviting() && !onControl(event) && overLaptop(event);
    setHover(hit);
  };
  const onPointerLeave = () => setHover(false);
  const onPointerDown = (event: PointerEvent) => {
    downX = event.clientX;
    downY = event.clientY;
    downAt = event.timeStamp;
  };
  const onPointerUp = (event: PointerEvent) => {
    if (event.button !== 0 || onControl(event) || !inviting()) return;
    const still = Math.hypot(event.clientX - downX, event.clientY - downY) < 8;
    if (still && event.timeStamp - downAt < 500 && overLaptop(event)) openLaptop();
  };
  stage.addEventListener("pointermove", onPointerMove);
  stage.addEventListener("pointerleave", onPointerLeave);
  stage.addEventListener("pointerdown", onPointerDown);
  stage.addEventListener("pointerup", onPointerUp);
  const onOpenButton = () => {
    focusAfterOpen = true;
    openLaptop();
  };
  openButton?.addEventListener("click", onOpenButton);

  // ---------------------------------------------------------------- go
  layout();
  trigger.refresh();
  target = trigger.progress;
  current = target;
  apply(current);
  gsap.ticker.add(tick);
  resizeObserver?.observe(stage);
  // The teaser's height changes when the web fonts arrive; reframe the laptop then.
  if (teaserBox) resizeObserver?.observe(teaserBox);

  const destroy = () => {
    if (destroyed) return;
    destroyed = true;
    // Remember where the next section sits, so the page does not lurch when the runway collapses.
    const next = root.nextElementSibling;
    const anchorBefore = next?.getBoundingClientRect().top ?? 0;
    const keepAnchor = next !== null && anchorBefore < window.innerHeight;

    gsap.ticker.remove(tick);
    trigger.kill();
    observer?.disconnect();
    resizeObserver?.disconnect();
    renderer.domElement.removeEventListener("webglcontextlost", onLost);
    stopOpen();
    stage.removeEventListener("pointermove", onPointerMove);
    stage.removeEventListener("pointerleave", onPointerLeave);
    stage.removeEventListener("pointerdown", onPointerDown);
    stage.removeEventListener("pointerup", onPointerUp);
    openButton?.removeEventListener("click", onOpenButton);
    if (cueLabel) cueLabel.textContent = CUE_SCROLL;
    stage.style.cursor = "";
    if (readout) readout.textContent = "0°";

    // Put the screen back where React put it, then turn the runway off.
    home.insertBefore(screen, screenNext);
    screen.inert = false;
    for (const name of [
      "--screen-w",
      "--screen-h",
      "--frame-w",
      "--frame-h",
      "--frame-x",
      "--frame-y",
      "--flat-x",
      "--flat-y",
      "--hero-p",
      "--lid",
      "--idle-top",
      "--teaser-overlap",
    ]) {
      root.style.removeProperty(name);
    }
    delete root.dataset.laptop;
    delete root.dataset.flat;
    delete root.dataset.idleReady;
    css3d.domElement.remove();
    renderer.domElement.remove();

    // If the next section was on screen (or above it), keep it exactly where it was.
    if (keepAnchor && next) window.scrollBy(0, next.getBoundingClientRect().top - anchorBefore);

    disposables.forEach((item) => item.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
  };

  return { destroy };
}
