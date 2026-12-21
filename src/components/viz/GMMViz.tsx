"use client";

import { useState } from "react";

interface Pt {
  x: number;
  y: number;
}

interface Gaussian {
  mean: Pt;
  /** 协方差矩阵 [[xx, xy], [xy, yy]]，只存三个独立元素。 */
  cov: { xx: number; xy: number; yy: number };
  weight: number;
}

// 两个有重叠、方向相反的椭圆高斯簇（固定数据，保证每次演示一致）
const POINTS: Pt[] = [
  { x: 2.09, y: 2.4 }, { x: 2.79, y: 2.26 }, { x: 3.01, y: 2.41 }, { x: 1.67, y: 2.71 },
  { x: 2.92, y: 2.58 }, { x: 1.58, y: 1.93 }, { x: 2.42, y: 1.86 }, { x: 1.98, y: 2.58 },
  { x: 3.72, y: 3.5 }, { x: 4.58, y: 3.77 }, { x: 4.15, y: 4.08 }, { x: 3.39, y: 3.68 },
  { x: 2.11, y: 2.08 }, { x: 4.94, y: 4.66 }, { x: 2.21, y: 2.39 }, { x: 3.92, y: 3.68 },
  { x: 3.48, y: 3.0 }, { x: 1.41, y: 0.94 }, { x: 1.92, y: 2.65 }, { x: 2.83, y: 2.85 },
  { x: 2.07, y: 2.21 }, { x: 3.41, y: 3.57 }, { x: 1.37, y: 0.38 }, { x: 1.29, y: 1.47 },
  { x: 2.14, y: 3.66 }, { x: 1.85, y: 1.1 }, { x: 1.92, y: 2.43 }, { x: 2.15, y: 2.73 },
  { x: 2.03, y: 2.6 }, { x: 0.98, y: 0.6 }, { x: 4.84, y: 4.21 }, { x: 4.65, y: 3.87 },
  { x: 5.67, y: 3.61 }, { x: 4.78, y: 5.44 }, { x: 6.14, y: 2.71 }, { x: 3.87, y: 4.03 },
  { x: 5.6, y: 3.75 }, { x: 4.28, y: 5.59 }, { x: 5.37, y: 3.77 }, { x: 5.99, y: 4.55 },
  { x: 5.49, y: 3.7 }, { x: 4.83, y: 4.47 }, { x: 4.98, y: 3.6 }, { x: 5.05, y: 4.02 },
  { x: 4.35, y: 5.49 }, { x: 5.47, y: 4.43 }, { x: 5.9, y: 4.29 }, { x: 5.42, y: 4.42 },
  { x: 6.53, y: 3.17 }, { x: 6.03, y: 1.92 }, { x: 5.16, y: 3.59 }, { x: 5.86, y: 5.19 },
  { x: 5.75, y: 3.22 }, { x: 5.19, y: 4.57 }, { x: 5.29, y: 3.96 }, { x: 4.73, y: 5.03 },
  { x: 6.13, y: 3.24 }, { x: 4.78, y: 3.83 }, { x: 4.65, y: 4.11 }, { x: 4.36, y: 5.15 },
];

// 故意放偏的初始参数：两个「圆」高斯，远离各自真实中心
const INIT: Gaussian[] = [
  { mean: { x: 1.6, y: 4.3 }, cov: { xx: 1.4, xy: 0, yy: 1.4 }, weight: 0.5 },
  { mean: { x: 5.8, y: 1.9 }, cov: { xx: 1.4, xy: 0, yy: 1.4 }, weight: 0.5 },
];

const W = 400;
const H = 400;
const PAD = 32;
const AXIS = 7;
const COLORS = ["#2563eb", "#f59e0b"];
const REG = 1e-4;
const CONVERGE_EPS = 1e-2;

const sx = (x: number) => PAD + (x / AXIS) * (W - 2 * PAD);
const sy = (y: number) => H - PAD - (y / AXIS) * (H - 2 * PAD);

function logGaussian(p: Pt, g: Gaussian): number {
  const dx = p.x - g.mean.x;
  const dy = p.y - g.mean.y;
  const { xx, xy, yy } = g.cov;
  const det = xx * yy - xy * xy;
  if (det <= 0) return -Infinity;
  const invXX = yy / det;
  const invXY = -xy / det;
  const invYY = xx / det;
  const maha = invXX * dx * dx + 2 * invXY * dx * dy + invYY * dy * dy;
  return -Math.log(2 * Math.PI) - 0.5 * Math.log(det) - 0.5 * maha;
}

function eStep(points: Pt[], comps: Gaussian[]): { resp: number[][]; ll: number } {
  let ll = 0;
  const resp = points.map((p) => {
    const logs = comps.map((g) => Math.log(Math.max(g.weight, 1e-12)) + logGaussian(p, g));
    const mx = Math.max(...logs);
    const exps = logs.map((v) => Math.exp(v - mx));
    const sum = exps.reduce((a, b) => a + b, 0);
    ll += mx + Math.log(sum);
    return exps.map((v) => v / sum);
  });
  return { resp, ll };
}

function mStep(points: Pt[], resp: number[][]): Gaussian[] {
  const k = resp[0].length;
  return Array.from({ length: k }, (_, j) => {
    let nk = 0;
    for (const r of resp) nk += r[j];

    let mx = 0;
    let my = 0;
    points.forEach((p, i) => {
      mx += resp[i][j] * p.x;
      my += resp[i][j] * p.y;
    });
    mx /= nk;
    my /= nk;

    let xx = 0;
    let xy = 0;
    let yy = 0;
    points.forEach((p, i) => {
      const w = resp[i][j];
      const dx = p.x - mx;
      const dy = p.y - my;
      xx += w * dx * dx;
      xy += w * dx * dy;
      yy += w * dy * dy;
    });

    return {
      mean: { x: mx, y: my },
      cov: { xx: xx / nk + REG, xy: xy / nk, yy: yy / nk + REG },
      weight: nk / points.length,
    };
  });
}

/** 把协方差矩阵画成一条椭圆路径；scale 为几倍标准差。 */
function ellipsePath(g: Gaussian, scale: number): string {
  const { xx, xy, yy } = g.cov;
  const tr = xx + yy;
  const det = xx * yy - xy * xy;
  const disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - det));
  const l1 = tr / 2 + disc;
  const l2 = Math.max(0, tr / 2 - disc);

  let vx = 1;
  let vy = 0;
  if (Math.abs(xy) > 1e-9) {
    vx = l1 - yy;
    vy = xy;
  } else if (yy > xx) {
    vx = 0;
    vy = 1;
  }
  const norm = Math.hypot(vx, vy) || 1;
  vx /= norm;
  vy /= norm;

  const r1 = Math.sqrt(Math.max(l1, 0)) * scale;
  const r2 = Math.sqrt(Math.max(l2, 0)) * scale;
  const pts: string[] = [];
  for (let i = 0; i <= 72; i += 1) {
    const t = (i / 72) * Math.PI * 2;
    const dx = vx * r1 * Math.cos(t) - vy * r2 * Math.sin(t);
    const dy = vy * r1 * Math.cos(t) + vx * r2 * Math.sin(t);
    pts.push(`${sx(g.mean.x + dx).toFixed(1)},${sy(g.mean.y + dy).toFixed(1)}`);
  }
  return `M${pts.join(" L")} Z`;
}

/** 责任度 (γ1, γ2) 混合成点的颜色：纯蓝 → 紫 → 纯橙。 */
function respColor(g1: number, g2: number): string {
  const a = [37, 99, 235];
  const b = [245, 158, 11];
  const t = g2 / Math.max(g1 + g2, 1e-9);
  const c = a.map((v, i) => Math.round(v * (1 - t) + b[i] * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

const INITIAL_LL = eStep(POINTS, INIT).ll;

/** GMM 的 EM 演示：E 步算责任度，M 步加权更新 π、μ、Σ。 */
export default function GMMViz() {
  const [comps, setComps] = useState<Gaussian[]>(INIT);
  const [resp, setResp] = useState<number[][] | null>(null);
  const [ll, setLl] = useState(INITIAL_LL);
  const [phase, setPhase] = useState<"E" | "M">("E");
  const [iter, setIter] = useState(0);
  const [converged, setConverged] = useState(false);

  const runE = () => {
    const e = eStep(POINTS, comps);
    setResp(e.resp);
    setLl(e.ll);
    setPhase("M");
  };

  const runM = () => {
    if (!resp) return;
    const next = mStep(POINTS, resp);
    const e = eStep(POINTS, next);
    setComps(next);
    setResp(e.resp);
    setLl(e.ll);
    setPhase("E");
    setIter((n) => n + 1);
    setConverged(e.ll - ll < CONVERGE_EPS);
  };

  const fastForward = () => {
    let next = comps;
    let lastLl = eStep(POINTS, next).ll;
    let delta = Infinity;
    for (let i = 0; i < 5; i += 1) {
      const e = eStep(POINTS, next);
      next = mStep(POINTS, e.resp);
      const after = eStep(POINTS, next).ll;
      delta = after - lastLl;
      lastLl = after;
    }
    const finalE = eStep(POINTS, next);
    setComps(next);
    setResp(finalE.resp);
    setLl(finalE.ll);
    setPhase("M");
    setIter((n) => n + 5);
    setConverged(delta < CONVERGE_EPS);
  };

  const nextStep = () => {
    if (phase === "E") runE();
    else runM();
  };

  const reset = () => {
    setComps(INIT);
    setResp(null);
    setLl(INITIAL_LL);
    setPhase("E");
    setIter(0);
    setConverged(false);
  };

  return (
    <div className="my-6 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="grid gap-4 sm:grid-cols-[400px_1fr]">
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mx-auto h-auto max-w-full rounded-lg bg-chart-surface shadow-sm">
          {[1, 2, 3, 4, 5, 6].map((v) => (
            <g key={`grid-${v}`}>
              <line x1={sx(v)} y1={sy(0)} x2={sx(v)} y2={sy(AXIS)} stroke="var(--chart-grid)" strokeWidth={1} />
              <line x1={sx(0)} y1={sy(v)} x2={sx(AXIS)} y2={sy(v)} stroke="var(--chart-grid)" strokeWidth={1} />
            </g>
          ))}
          <line x1={sx(0)} y1={sy(0)} x2={sx(AXIS)} y2={sy(0)} stroke="var(--chart-grid)" />
          <line x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(AXIS)} stroke="var(--chart-grid)" />

          {/* 协方差椭圆：虚线 2σ，实线 1σ */}
          {comps.map((g, j) => (
            <g key={`ellipse-${j}`}>
              <path d={ellipsePath(g, 2)} fill="none" stroke={COLORS[j]} strokeOpacity={0.3} strokeDasharray="4 4" />
              <path d={ellipsePath(g, 1)} fill={COLORS[j]} fillOpacity={0.08} stroke={COLORS[j]} strokeOpacity={0.75} strokeWidth={1.5} />
            </g>
          ))}

          {/* 数据点：颜色由两个成分的责任度混合 */}
          {POINTS.map((p, i) => (
            <circle
              key={`p-${i}`}
              cx={sx(p.x)}
              cy={sy(p.y)}
              r={5}
              fill={resp ? respColor(resp[i][0], resp[i][1]) : "#d4d4d8"}
            />
          ))}

          {/* 均值向量 */}
          {comps.map((g, j) => (
            <g key={`mean-${j}`}>
              <line x1={sx(g.mean.x) - 8} y1={sy(g.mean.y)} x2={sx(g.mean.x) + 8} y2={sy(g.mean.y)} stroke="white" strokeWidth={5} />
              <line x1={sx(g.mean.x)} y1={sy(g.mean.y) - 8} x2={sx(g.mean.x)} y2={sy(g.mean.y) + 8} stroke="white" strokeWidth={5} />
              <line x1={sx(g.mean.x) - 8} y1={sy(g.mean.y)} x2={sx(g.mean.x) + 8} y2={sy(g.mean.y)} stroke={COLORS[j]} strokeWidth={2.5} />
              <line x1={sx(g.mean.x)} y1={sy(g.mean.y) - 8} x2={sx(g.mean.x)} y2={sy(g.mean.y) + 8} stroke={COLORS[j]} strokeWidth={2.5} />
              <text x={sx(g.mean.x) + 9} y={sy(g.mean.y) - 9} fontSize={11} fontWeight={600} fill={COLORS[j]}>
                μ{j + 1}
              </text>
            </g>
          ))}
        </svg>

        <div className="flex flex-col justify-center gap-3">
          <div className="rounded-lg bg-chart-surface p-3 text-sm shadow-sm">
            <div className="flex justify-between">
              <span className="text-zinc-500 dark:text-zinc-400">迭代轮数</span>
              <span className="font-mono">{iter}</span>
            </div>
            <div className="mt-1 text-zinc-600 dark:text-zinc-300">
              下一步：
              <span className="ml-1 font-medium text-emerald-700">
                {phase === "E" ? "E 步 · 算每个点的责任度 γ" : "M 步 · 按 γ 加权更新 π、μ、Σ"}
              </span>
            </div>
            <div className="mt-2 flex justify-between font-mono text-xs text-zinc-500 dark:text-zinc-400">
              <span>π₁ = {comps[0].weight.toFixed(2)}</span>
              <span>π₂ = {comps[1].weight.toFixed(2)}</span>
            </div>
            <div className="mt-1 flex justify-between text-zinc-500 dark:text-zinc-400">
              <span>对数似然 log p(X|θ)</span>
              <span className="font-mono">{ll.toFixed(1)}</span>
            </div>
            {converged && <div className="mt-2 text-emerald-600">✓ 已收敛，似然几乎不再上升</div>}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={nextStep}
              disabled={converged || (phase === "M" && !resp)}
              className="flex-1 rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-500 disabled:opacity-50"
            >
              {phase === "E" ? "执行 E 步 →" : "执行 M 步 →"}
            </button>
            <button
              onClick={fastForward}
              disabled={converged}
              className="rounded-md border border-emerald-300 px-3 py-2 text-sm text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50 dark:border-emerald-800 dark:text-emerald-400 dark:hover:bg-emerald-950"
            >
              快进 5 轮
            </button>
            <button onClick={reset} className="rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800">
              重置
            </button>
          </div>

          <p className="text-xs leading-relaxed text-zinc-400 dark:text-zinc-500">
            点的颜色 = 责任度 γ 的混合：蓝色偏向成分 1，橙色偏向成分 2，紫色表示两个成分都说得通。虚线是 2σ 椭圆，实线是 1σ 椭圆；椭圆的方向和胖瘦由协方差矩阵决定。
          </p>
        </div>
      </div>
    </div>
  );
}
