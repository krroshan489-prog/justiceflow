"use client";

/**
 * JusticeFlow Priority Pour Stage
 * 
 * An interactive judicial triage stage. Picking a legal case knocks the previous
 * courtroom vessel off the bench, springs the next legal measure in, and pours
 * its objective scoring vectors (Custody Remand, POCSO Severity, Vulnerability,
 * Backlog Delay, and Higher Court Mandates) using real-time fluid physics.
 */

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Scale, ShieldAlert, Clock, Users, Gavel, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  type CourtVessel,
  type JudicialLiquid,
  type TriageLayer,
  type JudicialCaseItem,
  type JusticePourMenuProps,
  DEFAULT_JUDICIAL_ITEMS,
} from "./justice-pour-data";

export type {
  CourtVessel,
  JudicialLiquid,
  TriageLayer,
  JudicialCaseItem,
  JusticePourMenuProps,
};

/* -------------------------------------------------------------------------- */
/*                                  Geometry                                  */
/* -------------------------------------------------------------------------- */

const W = 360;
const H = 400;
const FLOOR = 330;
const CX = 180;
const SRC = -FLOOR - 10;
const P = 0.34;
const N = 14;

type Profile = { top: number; r: number; bot: number; rb: number; c: number };

type Geo = {
  outer: Profile;
  inner: Profile;
  glass: boolean;
  glaze?: "cream" | "navy" | "gold";
  saucer?: { y: number; r: number };
  handle?: string;
  handleW?: number;
  height: number;
  shadowR: number;
  streamX: number;
  streamW: number;
};

const GEO: Record<CourtVessel, Geo> = {
  demitasse: {
    outer: { top: -86, r: 46, bot: -14, rb: 27, c: 53 },
    inner: { top: -86, r: 41, bot: -60, rb: 33, c: 42 },
    glass: false,
    glaze: "gold",
    saucer: { y: -6, r: 90 },
    handle: "M41 -74C66 -80 76 -56 60 -44C52 -38 42 -37 34 -39",
    handleW: 8,
    height: 92,
    shadowR: 90,
    streamX: 0.12,
    streamW: 3,
  },
  "glass-mug": {
    outer: { top: -170, r: 58, bot: 0, rb: 52, c: 55 },
    inner: { top: -170, r: 53.5, bot: -16, rb: 46.5, c: 50 },
    glass: true,
    handle: "M55 -148C94 -148 98 -130 98 -100C98 -64 92 -42 53 -40",
    handleW: 13,
    height: 172,
    shadowR: 62,
    streamX: 0.14,
    streamW: 4.2,
  },
  cup: {
    outer: { top: -114, r: 80, bot: -16, rb: 38, c: 95 },
    inner: { top: -114, r: 74.5, bot: -76, rb: 57, c: 74 },
    glass: false,
    glaze: "cream",
    saucer: { y: -6, r: 132 },
    handle: "M75 -98C112 -106 126 -68 98 -52C88 -46 78 -45 66 -47",
    handleW: 11,
    height: 120,
    shadowR: 132,
    streamX: 0.13,
    streamW: 4,
  },
  "tall-glass": {
    outer: { top: -238, r: 48, bot: 0, rb: 39, c: 43.5 },
    inner: { top: -238, r: 44.5, bot: -24, rb: 35, c: 39.8 },
    glass: true,
    height: 240,
    shadowR: 48,
    streamX: 0.12,
    streamW: 4,
  },
};

const f1 = (n: number) => Math.round(n * 10) / 10;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mid = (p: Profile) => (p.top + p.bot) / 2;
const wallR = (p: Profile, t: number) =>
  (1 - t) * (1 - t) * p.r + 2 * t * (1 - t) * p.c + t * t * p.rb;

function silhouette(p: Profile) {
  const m = mid(p);
  return `M${-p.r} ${p.top}A${p.r} ${f1(p.r * P)} 0 0 1 ${p.r} ${p.top}Q${p.c} ${m} ${p.rb} ${p.bot}A${p.rb} ${f1(p.rb * P)} 0 0 1 ${-p.rb} ${p.bot}Q${-p.c} ${m} ${-p.r} ${p.top}Z`;
}
function bodyPath(p: Profile) {
  const m = mid(p);
  return `M${-p.r} ${p.top}Q${-p.c} ${m} ${-p.rb} ${p.bot}A${p.rb} ${f1(p.rb * P)} 0 0 0 ${p.rb} ${p.bot}Q${p.c} ${m} ${p.r} ${p.top}A${p.r} ${f1(p.r * P)} 0 0 1 ${-p.r} ${p.top}Z`;
}
function frontBand(r1: number, y1: number, r2: number, y2: number) {
  return `M${-r1} ${y1}A${r1} ${f1(r1 * P)} 0 0 0 ${r1} ${y1}L${r2} ${y2}A${r2} ${f1(r2 * P)} 0 0 1 ${-r2} ${y2}Z`;
}
function wallLine(p: Profile, k: number, t0: number, t1: number) {
  const y0 = lerp(p.top, p.bot, t0);
  const y1 = lerp(p.top, p.bot, t1);
  const ym = (y0 + y1) / 2;
  return `M${f1(k * wallR(p, t0))} ${f1(y0)}Q${f1(k * wallR(p, (t0 + t1) / 2) * 1.02)} ${f1(ym)} ${f1(k * wallR(p, t1))} ${f1(y1)}`;
}

/* -------------------------------------------------------------------------- */
/*                               Liquid Colors                                */
/* -------------------------------------------------------------------------- */

type RGB = [number, number, number];

// Colors for the 5 Judicial Priority Vectors:
// Custody: Crimson Red [239, 68, 68]
// Severity: Warm Amber [245, 158, 11]
// Vulnerability: Deep Rose [225, 29, 72]
// Pendency: Royal Indigo [79, 70, 229]
// Statutory: Emerald Green [16, 185, 129]

const LIQUID_COLORS: Record<JudicialLiquid, RGB> = {
  custody: [239, 68, 68],
  severity: [245, 158, 11],
  vulnerability: [225, 29, 72],
  pendency: [79, 70, 229],
  statutory: [16, 185, 129],
};

const STREAM_STYLES: Record<JudicialLiquid, { fill: string; a: number; hi: number }> = {
  custody: { fill: "rgb(239, 68, 68)", a: 1, hi: 0.7 },
  severity: { fill: "rgb(245, 158, 11)", a: 1, hi: 0.8 },
  vulnerability: { fill: "rgb(225, 29, 72)", a: 1, hi: 0.7 },
  pendency: { fill: "rgb(79, 70, 229)", a: 1, hi: 0.8 },
  statutory: { fill: "rgb(16, 185, 129)", a: 1, hi: 0.9 },
};

const css = (c: RGB) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;

/* -------------------------------------------------------------------------- */
/*                                   Physics                                  */
/* -------------------------------------------------------------------------- */

const G_STREAM = 3200;
const G_FALL = 2600;
const V0 = 230;
const PARTS = 26;
const RIPPLES = 6;
const SPILLS = 32;

type Pour = {
  type: JudicialLiquid;
  amount: number;
  rate: number;
  poured: number;
  x: number;
  w: number;
  phase: "lead" | "fall" | "flow" | "tail" | "drips" | "done";
  timer: number;
  head: number;
  headV: number;
  tail: number;
  tailV: number;
  drips: number;
  lead: number;
  rippleT: number;
  slot: number;
};
type Particle = { x: number; y: number; vx: number; vy: number; r: number; col: string; drop: boolean };

type Els = {
  root: SVGGElement;
  shadow: SVGGElement | null;
  body: SVGGElement | null;
  liquid: SVGGElement | null;
  liq: SVGPathElement | null;
  depth: SVGPathElement | null;
  foam: SVGPathElement | null;
  surf: SVGPathElement | null;
  sclip: SVGPathElement | null;
  decor: SVGGElement | null;
  crema: SVGGElement | null;
  foamTop: SVGGElement | null;
  art: SVGGElement | null;
  base: SVGPathElement | null;
  stops: SVGStopElement[];
  ripples: SVGEllipseElement[];
  streams: { path: SVGPathElement | null }[];
  parts: SVGCircleElement[];
};

type Cup = {
  key: number;
  item: JudicialCaseItem;
  geo: Geo;
  mode: "wait" | "enter" | "rest" | "fall" | "fadeIn" | "fadeOut";
  wait: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  pivot: number;
  opacity: number;
  fallT: number;
  level: number;
  cells: Float32Array;
  pours: Pour[];
  next: number;
  pourT: number;
  parts: Particle[];
  ripples: { x: number; age: number }[];
  w1: number;
  v1: number;
  w2: number;
  v2: number;
  w3: number;
  mix: number;
  foam: number;
  art: number;
  artV: number;
  spill: number;
  dirty: boolean;
  el?: Els;
};

const LIQ_INDEX: Record<JudicialLiquid, number> = {
  custody: 0,
  severity: 1,
  vulnerability: 2,
  pendency: 3,
  statutory: 4,
};

function makeCup(key: number, item: JudicialCaseItem): Cup {
  const geo = GEO[item.vessel] ?? GEO.cup;
  return {
    key,
    item,
    geo,
    mode: "wait",
    wait: 0,
    x: W + 160,
    y: FLOOR,
    vx: 0,
    vy: 0,
    a: 0,
    va: 0,
    pivot: 0,
    opacity: 1,
    fallT: 0,
    level: 0,
    cells: new Float32Array(N * 5),
    pours: [],
    next: 0,
    pourT: 0,
    parts: [],
    ripples: [],
    w1: 0,
    v1: 0,
    w2: 0,
    v2: 0,
    w3: 0,
    mix: 0,
    foam: 0,
    art: 0,
    artV: 0,
    spill: 0,
    dirty: true,
  };
}

const levelY = (g: Geo, f: number) => lerp(g.inner.bot, g.inner.top, f);
const levelR = (g: Geo, f: number) => wallR(g.inner, 1 - f);
const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

function deposit(c: Cup, type: JudicialLiquid, dv: number) {
  const T = LIQ_INDEX[type];
  const L0 = c.level;
  const L1 = Math.min(0.96, L0 + dv);
  const cells = c.cells;
  for (let i = 0; i < N; i++) {
    if (i / N >= L1) break;
    const o = i * 5;
    const a0 = clamp(L0 * N - i, 0, 1);
    const a1 = clamp(L1 * N - i, 0, 1);
    if (a1 > a0) {
      const k = (a1 - a0) / a1;
      for (let j = 0; j < 5; j++) cells[o + j] *= 1 - k;
      cells[o + T] += k;
    }
  }
  c.level = L1;
  c.dirty = true;
}

function startPour(c: Cup, i: number) {
  const l = c.item.layers[i];
  const r = c.geo.inner.r;
  const side = i % 2 === 0 ? -1 : 1;
  c.pours.push({
    type: l.type,
    amount: l.amount,
    rate: l.amount / clamp(l.amount * 2.5, 0.6, 1.4),
    poured: 0,
    x: side * c.geo.streamX * r,
    w: c.geo.streamW * 1.5,
    phase: "fall",
    timer: 0,
    head: SRC,
    headV: V0,
    tail: SRC,
    tailV: V0,
    drips: 1,
    lead: 0,
    rippleT: 0,
    slot: c.pours.filter((p) => p.phase !== "done").length > 0 ? (c.pours[c.pours.length - 1].slot + 1) % 2 : 0,
  });
}

function splash(c: Cup, x: number, y: number, col: string, n: number, s: number) {
  for (let k = 0; k < n && c.parts.length < PARTS; k++) {
    c.parts.push({
      x: x + (Math.random() - 0.5) * 4,
      y: y - 1,
      vx: (Math.random() - 0.5) * 140 * s,
      vy: -(70 + Math.random() * 160) * s,
      r: 1.0 + Math.random() * 1.5,
      col,
      drop: false,
    });
  }
  if (c.ripples.length >= RIPPLES) c.ripples.shift();
  c.ripples.push({ x, age: 0 });
}

function stepCup(c: Cup, dt: number, t: number, spills: Particle[]): boolean {
  const g = c.geo;
  const it = c.item;
  let busy = false;

  if (c.mode === "wait") {
    c.wait -= dt;
    if (c.wait <= 0) c.mode = "enter";
    return true;
  }
  if (c.mode === "enter" || c.mode === "rest") {
    const ax = -130 * (c.x - CX) - 15.5 * c.vx;
    c.vx += ax * dt;
    c.x += c.vx * dt;
    const target = clamp(-ax * 0.00011, -0.14, 0.14);
    c.va += (-240 * (c.a - target) - 15 * c.va) * dt;
    c.a += c.va * dt;
    if (c.mode === "enter") {
      busy = true;
      if (Math.abs(c.x - CX) < 0.4 && Math.abs(c.vx) < 8 && Math.abs(c.a) < 0.003) {
        c.x = CX;
        c.vx = 0;
        c.a = 0;
        c.mode = "rest";
      }
    }
  } else if (c.mode === "fall") {
    c.fallT += dt;
    c.vy += G_FALL * dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.a += c.va * dt;
    busy = true;
  }

  const arrived = c.mode === "rest" || (c.mode === "enter" && Math.abs(c.x - CX) < 16);
  if (arrived && c.next < it.layers.length) {
    c.pourT += dt;
    const prev = c.pours[c.pours.length - 1];
    const ready = !prev || prev.phase === "drips" || prev.phase === "done";
    if (ready) startPour(c, c.next++);
    busy = true;
  }

  const fTop = c.level;
  const yS = levelY(g, fTop);
  const rS = levelR(g, fTop);

  for (const p of c.pours) {
    if (p.phase === "done") continue;
    busy = true;
    p.timer += dt;
    const surfY = yS;

    if (p.phase === "fall") {
      p.headV += G_STREAM * dt;
      p.head += p.headV * dt;
      if (p.head >= surfY) {
        p.phase = "flow";
        splash(c, p.x, surfY, STREAM_STYLES[p.type].fill, 4, 1);
      }
    }
    if (p.phase === "flow" || p.phase === "tail") {
      if (p.poured < p.amount) {
        const dv = Math.min(p.rate * dt, p.amount - p.poured);
        deposit(c, p.type, dv);
        p.poured += dv;
      }
      p.rippleT += dt;
      if (p.rippleT > 0.085) {
        p.rippleT = 0;
        splash(c, p.x, surfY, STREAM_STYLES[p.type].fill, 1, 0.7);
      }
      if (p.phase === "flow" && p.poured >= p.amount) p.phase = "tail";
    }
    if (p.phase === "tail") {
      p.tailV += G_STREAM * dt;
      p.tail += p.tailV * dt;
      if (p.tail >= surfY) {
        p.phase = "drips";
        p.timer = 0;
      }
    }
    if (p.phase === "drips") {
      if (p.timer > 0.15) p.phase = "done";
    }
  }

  // Wave dynamics
  const tiltTarget = clamp(-Math.tan(c.a), -0.9, 0.9) * rS;
  c.v1 += (-70 * (c.w1 - tiltTarget) - 3.2 * c.v1) * dt;
  c.w1 += c.v1 * dt;
  c.v2 += (-190 * c.w2 - 5 * c.v2) * dt;
  c.w2 += c.v2 * dt;

  if (it.seal === "scales" && c.level > 0.4 && c.art < 1) {
    c.art = Math.min(1, c.art + dt / 0.8);
    busy = true;
  }

  return busy;
}

function renderCup(c: Cup, t: number) {
  try {
    const e = c.el;
    if (!e) return;
    const g = c.geo;
    const it = c.item;

    if (e.body) {
      e.body.setAttribute(
        "transform",
        `translate(${f1(c.x)} ${f1(c.y)}) rotate(${((c.a * 180) / Math.PI).toFixed(2)} 0 ${-c.pivot})`
      );
    }
    if (e.shadow) {
      e.shadow.setAttribute("transform", `translate(${f1(c.x)} ${FLOOR})`);
    }

    const fTop = c.level;
    const yS = levelY(g, fTop);
    const rS = levelR(g, fTop) * 1.02;
    const ry = rS * P;

    if (e.liquid) {
      e.liquid.setAttribute("opacity", clamp(c.level * 40, 0, 1).toFixed(3));
    }
    if (c.level <= 0) return;

    const pts: string[] = [];
    let back = "";
    for (let i = 0; i <= 36; i++) {
      const u = Math.cos((i / 36) * Math.PI * 2 + Math.PI);
      const pt = `${f1(rS * u)} ${f1(yS + ry * Math.sin((i / 36) * Math.PI * 2 + Math.PI))}`;
      pts.push(pt);
      if (i <= 18) back += (i ? "L" : "M") + pt;
    }
    const surf = `M${pts.join("L")}Z`;
    if (e.surf) e.surf.setAttribute("d", surf);
    if (e.sclip) e.sclip.setAttribute("d", surf);

    const body = `${back}L${f1(rS + 40)} ${g.inner.bot + 40}L${f1(-rS - 40)} ${g.inner.bot + 40}Z`;
    if (e.liq) e.liq.setAttribute("d", body);

    if (c.dirty && e.stops && e.stops.length > 0) {
      c.dirty = false;
      for (let i = 0; i < N; i++) {
        const stopEl = e.stops[i];
        if (!stopEl) continue;
        let r = 0, gCol = 0, b = 0, sum = 0;
        for (let k = 0; k < 5; k++) {
          const val = c.cells[i * 5 + k];
          sum += val;
          const colorKey = Object.keys(LIQUID_COLORS)[k] as JudicialLiquid;
          const col = LIQUID_COLORS[colorKey];
          r += col[0] * val;
          gCol += col[1] * val;
          b += col[2] * val;
        }
        if (sum > 0) {
          r /= sum; gCol /= sum; b /= sum;
        } else {
          r = 239; gCol = 68; b = 68;
        }
        stopEl.setAttribute("stop-color", `rgb(${r | 0}, ${gCol | 0}, ${b | 0})`);
        stopEl.setAttribute("stop-opacity", sum > 0 ? "0.95" : "0");
      }

      // Top surface color
      const topIdx = Math.max(0, Math.min(N - 1, Math.ceil(c.level * N) - 1));
      let tr = 0, tg = 0, tb = 0, tsum = 0;
      for (let k = 0; k < 5; k++) {
        const val = c.cells[topIdx * 5 + k];
        tsum += val;
        const colorKey = Object.keys(LIQUID_COLORS)[k] as JudicialLiquid;
        const col = LIQUID_COLORS[colorKey];
        tr += col[0] * val; tg += col[1] * val; tb += col[2] * val;
      }
      if (tsum > 0) {
        tr /= tsum; tg /= tsum; tb /= tsum;
      } else {
        tr = 239; tg = 68; tb = 68;
      }
      if (e.surf) e.surf.setAttribute("fill", `rgb(${tr | 0}, ${tg | 0}, ${tb | 0})`);
    }

    // Scales of Justice Emblem Seal on top
    if (e.art && it.seal === "scales") {
      e.art.setAttribute("opacity", easeOut(c.art).toFixed(3));
      e.art.setAttribute("transform", `translate(0 ${f1(yS)}) scale(${f1(rS / 80)})`);
    }

    // Streams
    if (e.streams) {
      for (let k = 0; k < 2; k++) {
        const p = c.pours.find((q) => q.slot === k && q.phase !== "done");
        const s = e.streams[k];
        if (!s || !s.path) continue;
        if (!p) {
          s.path.setAttribute("d", "");
          continue;
        }
        const yBot = p.phase === "fall" ? p.head : yS;
        const yTop = p.phase === "tail" ? p.tail : SRC;
        if (yBot <= yTop) continue;

        const d = `M${f1(p.x - p.w / 2)} ${f1(yTop)} L${f1(p.x + p.w / 2)} ${f1(yTop)} L${f1(p.x + p.w / 2)} ${f1(yBot)} L${f1(p.x - p.w / 2)} ${f1(yBot)} Z`;
        s.path.setAttribute("d", d);
        s.path.setAttribute("fill", STREAM_STYLES[p.type].fill);
      }
    }
  } catch (err) {
    console.error("renderCup error:", err);
  }
}

function cacheEls(root: SVGGElement): Els {
  const q = <T extends Element>(k: string) => root.querySelector(`[data-k="${k}"]`) as T | null;
  const all = <T extends Element>(k: string) => Array.from(root.querySelectorAll(`[data-k="${k}"]`)) as T[];
  return {
    root,
    shadow: q("shadow") as SVGGElement | null,
    body: q("body") as SVGGElement | null,
    liquid: q("liquid") as SVGGElement | null,
    liq: q("liq") as SVGPathElement | null,
    depth: null,
    foam: null,
    surf: q("surf") as SVGPathElement | null,
    sclip: q("sclip") as SVGPathElement | null,
    decor: null,
    crema: null,
    foamTop: null,
    art: q("art") as SVGGElement | null,
    base: null,
    stops: all("stop") as SVGStopElement[],
    ripples: [],
    streams: [0, 1].map((i) => ({
      path: q(`stream${i}`) as SVGPathElement | null,
    })),
    parts: all("part") as SVGCircleElement[],
  };
}

/* -------------------------------------------------------------------------- */
/*                                Component UI                                */
/* -------------------------------------------------------------------------- */

export function JusticePourMenu({
  items = DEFAULT_JUDICIAL_ITEMS,
  defaultValue,
  value,
  onValueChange,
  className,
}: JusticePourMenuProps) {
  const [inner, setInner] = React.useState(defaultValue ?? items[0]?.id);
  const selectedId = value ?? inner;
  const selected = items.find((i) => i.id === selectedId) ?? items[0];
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = React.useCallback((s: string) => `jpm${uid}-${s}`, [uid]);

  const [cups, setCups] = React.useState<{ key: number; item: JudicialCaseItem }[]>([]);
  const sim = React.useRef(new Map<number, Cup>());
  const spills = React.useRef<Particle[]>([]);
  const raf = React.useRef(0);
  const nextKey = React.useRef(1);
  const shown = React.useRef<string | null>(null);

  const loop = React.useCallback(() => {
    if (raf.current) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(1 / 30, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      let busy = false;
      let removed = false;
      for (const c of sim.current.values()) {
        busy = stepCup(c, dt, t, spills.current) || busy;
        const gone = c.mode === "fall" && c.y > H + 50;
        if (gone) {
          sim.current.delete(c.key);
          removed = true;
        } else renderCup(c, t);
      }
      if (removed) setCups((cs) => cs.filter((c) => sim.current.has(c.key)));
      raf.current = busy ? requestAnimationFrame(tick) : 0;
    };
    raf.current = requestAnimationFrame(tick);
  }, []);

  React.useEffect(() => {
    return () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, []);

  React.useEffect(() => {
    if (!selected) return;
    if (shown.current === selected.id) {
      loop();
      return;
    }
    shown.current = selected.id;

    for (const c of [...sim.current.values()]) {
      c.mode = "fall";
      c.vy = -140;
      c.vx = -40;
      c.va = -1.2;
    }

    const cup = makeCup(nextKey.current++, selected);
    cup.wait = 0.08;
    sim.current.set(cup.key, cup);
    setCups((cs) => [...cs.filter((c) => sim.current.has(c.key)), { key: cup.key, item: selected }]);
    loop();
  }, [selected, loop]);

  const register = React.useCallback(
    (key: number, el: SVGGElement | null) => {
      const c = sim.current.get(key);
      if (c && el) {
        c.el = cacheEls(el);
        c.dirty = true;
        try {
          renderCup(c, performance.now() / 1000);
        } catch (e) {
          console.error("register error:", e);
        }
        loop();
      }
    },
    [loop]
  );

  const select = (itemId: string) => {
    if (itemId === selectedId) return;
    if (value === undefined) setInner(itemId);
    onValueChange?.(itemId);
  };

  return (
    <div
      className={cn(
        "relative grid w-full items-center gap-6 rounded-[28px] bg-slate-900 border border-slate-800 p-5 text-white shadow-2xl lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:p-8",
        className
      )}
    >
      {/* Left: Case Triage Selector */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-amber-400" />
              <span className="text-[11px] font-mono uppercase tracking-widest text-amber-400 font-bold">
                Live Evidence Triage Pouring Engine
              </span>
            </div>
            <h2 className="text-xl font-extrabold text-white mt-1">
              Objective Legal Weight Simulation
            </h2>
          </div>
          <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700">
            Zero Bias
          </span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          Select a case docket below. The previous matter is knocked off the bench, the assigned courtroom vessel springs in, and legal scoring vectors pour in real time:
        </p>

        {/* Case Selection Cards */}
        <div className="space-y-2">
          {items.map((it) => {
            const active = it.id === selected?.id;
            return (
              <button
                key={it.id}
                type="button"
                onClick={() => select(it.id)}
                className={cn(
                  "group relative w-full rounded-2xl p-3.5 text-left transition-all border outline-none",
                  active
                    ? "bg-slate-800/90 border-amber-400/50 shadow-md"
                    : "bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/40 hover:border-slate-700"
                )}
              >
                {active && (
                  <motion.div
                    layoutId={`${uid}-pill`}
                    className="absolute inset-0 rounded-2xl bg-amber-500/10 border border-amber-400/40 pointer-events-none"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <div className="flex items-center justify-between relative z-10">
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-amber-400">
                        #{it.caseNo}
                      </span>
                      <h3 className="font-bold text-sm text-white truncate">{it.name}</h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">{it.subtitle}</p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span
                      className={cn(
                        "text-xs font-mono font-black px-2.5 py-1 rounded-full border",
                        it.tier === "Urgent"
                          ? "bg-rose-950/80 text-rose-300 border-rose-700"
                          : it.tier === "High"
                          ? "bg-red-950/80 text-red-400 border-red-800"
                          : it.tier === "Medium"
                          ? "bg-amber-950/80 text-amber-400 border-amber-800"
                          : "bg-emerald-950/80 text-emerald-400 border-emerald-800"
                      )}
                    >
                      {it.score} PTS
                    </span>
                  </div>
                </div>

                {/* Sub-layers indicator when active */}
                {active && (
                  <div className="mt-2.5 pt-2 border-t border-slate-700/60 flex flex-wrap gap-1.5 relative z-10">
                    {it.layers.map((layer, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300"
                      >
                        {layer.label}
                      </span>
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: SVG Pouring Bench Stage */}
      <div className="relative aspect-[9/10] w-full overflow-hidden rounded-[24px] bg-gradient-to-b from-slate-950 via-[#0D1322] to-slate-950 border border-slate-800 shadow-2xl flex items-center justify-center">
        {/* Ambient Court Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Bench Calibration Markers */}
        <div className="absolute left-4 top-16 bottom-20 flex flex-col justify-between font-mono text-[9px] text-slate-500 pointer-events-none select-none z-0">
          <span className="text-red-400 font-bold">─ 100 PTS (MAX REMAND)</span>
          <span className="text-amber-400 font-bold">─ 75 PTS (HIGH TIER)</span>
          <span className="text-emerald-400 font-bold">─ 45 PTS (MEDIUM)</span>
          <span>─ 0 PTS (BASELINE)</span>
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id={id("table")} x1={0} y1={0} x2={0} y2={1}>
              <stop offset={0} stopColor="#1E293B" stopOpacity={0.6} />
              <stop offset={1} stopColor="#0F172A" stopOpacity={1} />
            </linearGradient>

            <linearGradient id={id("glassBase")} x1={0} y1={0} x2={0} y2={1}>
              <stop offset={0} stopColor="rgba(255,255,255,0.4)" />
              <stop offset={1} stopColor="rgba(200,220,240,0.1)" />
            </linearGradient>

            <filter id={id("shadowBlur")}>
              <feGaussianBlur stdDeviation={3} />
            </filter>
          </defs>

          {/* Wooden Courtroom Bench Counter */}
          <rect x={0} y={FLOOR - 24} width={W} height={H - FLOOR + 24} fill={`url(#${id("table")})`} />
          <line x1={0} y1={FLOOR - 24} x2={W} y2={FLOOR - 24} stroke="#334155" strokeWidth={1.5} />

          {/* Render Active and Falling Cups */}
          {[...cups].reverse().map((c) => {
            const it = c.item;
            const g = GEO[it.vessel] ?? GEO.cup;
            const k = c.key;
            const liqId = id(`liq${k}`);

            return (
              <g key={k} ref={(el) => register(k, el)}>
                <defs>
                  <linearGradient id={liqId} gradientUnits="userSpaceOnUse" x1={0} y1={g.inner.bot} x2={0} y2={g.inner.top}>
                    {Array.from({ length: N }, (_, i) => (
                      <stop key={i} data-k="stop" offset={(i + 0.5) / N} stopColor="#EF4444" />
                    ))}
                  </linearGradient>
                  <clipPath id={id(`sclip${k}`)}>
                    <path data-k="sclip" />
                  </clipPath>
                </defs>

                {/* Shadow */}
                <ellipse data-k="shadow" cx={180} cy={FLOOR + 2} rx={g.shadowR} ry={12} fill="rgba(0,0,0,0.5)" filter={`url(#${id("shadowBlur")})`} />

                {/* Vessel Body */}
                <g data-k="body">
                  {/* Back Vessel Outline */}
                  <path d={silhouette(g.inner)} fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.15)" strokeWidth={1} />

                  {/* Liquid Fill */}
                  <g data-k="liquid" opacity={0}>
                    <path data-k="liq" fill={`url(#${liqId})`} />
                    <path data-k="surf" fill="#EF4444" />
                    <g clipPath={`url(#${id(`sclip${k}`)})`}>
                      {/* Scales of Justice Watermark Seal on Surface */}
                      <g data-k="art" opacity={0}>
                        <circle r={14} fill="rgba(255,255,255,0.2)" />
                        <path d="M-6 -4 L6 -4 M0 -6 L0 6 M-8 2 L-4 2 M4 2 L8 2" stroke="white" strokeWidth={1.2} fill="none" />
                      </g>
                    </g>
                  </g>

                  {/* Glass Highlights & Front Wall */}
                  <path d={bodyPath(g.outer)} fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.3)" strokeWidth={1.2} />
                  <ellipse cx={0} cy={g.outer.top} rx={g.outer.r} ry={g.outer.r * P} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={1.5} />

                  {/* Calibration Ticks on Glass */}
                  <line x1={-g.outer.r * 0.7} y1={-50} x2={-g.outer.r * 0.5} y2={-50} stroke="rgba(255,255,255,0.3)" strokeWidth={1} />
                  <line x1={-g.outer.r * 0.7} y1={-100} x2={-g.outer.r * 0.5} y2={-100} stroke="rgba(255,255,255,0.3)" strokeWidth={1} />
                  <line x1={-g.outer.r * 0.7} y1={-150} x2={-g.outer.r * 0.5} y2={-150} stroke="rgba(255,255,255,0.3)" strokeWidth={1} />
                </g>

                {/* Pouring Streams */}
                {[0, 1].map((s) => (
                  <path key={s} data-k={`stream${s}`} fill="#EF4444" />
                ))}

                {/* Splashes */}
                {Array.from({ length: PARTS }, (_, i) => (
                  <circle key={i} data-k="part" r={0} />
                ))}
              </g>
            );
          })}
        </svg>

        {/* Overlay Current Score Badge */}
        {selected && (
          <div className="absolute top-4 right-4 bg-slate-900/90 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-slate-700/80 text-right shadow-lg">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-mono">
              Simulated Priority
            </span>
            <span className="font-mono text-lg font-black text-amber-400">
              {selected.score} <span className="text-xs text-slate-500">/ 100</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default JusticePourMenu;

