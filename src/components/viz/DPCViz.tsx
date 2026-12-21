"use client";

import { useMemo, useState } from "react";

interface Pt {
  x: number;
  y: number;
}

// 三个密度不同的簇 + 五个离群点（固定数据）
const POINTS: Pt[] = [
  { x: 1.72, y: 1.54 }, { x: 1.91, y: 2.15 }, { x: 2.4, y: 2.04 }, { x: 1.81, y: 1.73 },
  { x: 2.26, y: 2.57 }, { x: 2.1, y: 1.57 }, { x: 1.66, y: 2.56 }, { x: 2.07, y: 1.39 },
  { x: 1.97, y: 1.59 }, { x: 1.78, y: 1.83 }, { x: 1.75, y: 2.19 }, { x: 1.98, y: 1.79 },
  { x: 2.14, y: 2.29 }, { x: 1.42, y: 1.91 }, { x: 1.66, y: 1.94 }, { x: 1.55, y: 2.01 },
  { x: 1.99, y: 1.89 }, { x: 1.63, y: 1.86 }, { x: 1.62, y: 1.53 }, { x: 2.08, y: 1.61 },
  { x: 5.82, y: 4.5 }, { x: 3.6, y: 4.19 }, { x: 4.23, y: 4.02 }, { x: 5.03, y: 2.61 },
  { x: 4.84, y: 3.82 }, { x: 5.67, y: 3.17 }, { x: 5.52, y: 3.23 }, { x: 4.77, y: 3.41 },
  { x: 6.01, y: 4.4 }, { x: 6.7, y: 4.45 }, { x: 5.59, y: 4.59 }, { x: 4.58, y: 3.95 },
  { x: 5.95, y: 3.72 }, { x: 5.13, y: 3.99 }, { x: 5.43, y: 3.74 },
  { x: 7.05, y: 1.69 }, { x: 7.3, y: 0.81 }, { x: 8.1, y: 0.46 }, { x: 6.0, y: 0.47 },
  { x: 8.17, y: 1.21 }, { x: 6.23, y: 0.59 }, { x: 7.62, y: 0.66 }, { x: 5.93, y: 1.99 },
  { x: 6.0, y: 1.24 }, { x: 7.19, y: 1.14 },
  { x: 4.0, y: 1.0 }, { x: 1.0, y: 5.2 }, { x: 8.6, y: 4.8 }, { x: 6.3, y: 5.4 }, { x: 3.2, y: 5.8 },
];

const DIST: number[][] = POINTS.map((p) =>
  POINTS.map((q) => Math.hypot(p.x - q.x, p.y - q.y)),
);

const COLORS = ["#2563eb", "#d97706", "#059669", "#7c3aed", "#e11d48", "#0891b2"];
const DEFAULT_DC = 0.6;
const DEFAULT_K = 3;

const W = 380;
const H = 330;
const PAD = 34;
const X_MIN = 0.5;
const X_MAX = 9.0;
const Y_MIN = 0;
const Y_MAX = 6.2;

const sx = (x: number) => PAD + ((x - X_MIN) / (X_MAX - X_MIN)) * (W - 2 * PAD);
const sy = (y: number) => H - PAD - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * (H - 2 * PAD);

interface DpcResult {
  rho: number[];
  delta: number[];
  nneigh: number[];
  gamma: number[];
  centers: number[];
  labels: number[];
  halo: boolean[];
}

function computeDpc(dc: number, k: number): DpcResult {
  const n = POINTS.length;
  const rho = new Array<number>(n).fill(0);
  for (let i = 0; i < n; i += 1) {
    let sum = 0;
    for (let j = 0; j < n; j += 1) {
      const u = DIST[i][j] / dc;
      sum += Math.exp(-u * u);
    }
    rho[i] = sum;
  }

  const delta = new Array<number>(n).fill(0);
  const nneigh = new Array<number>(n).fill(-1);
  for (let i = 0; i < n; i += 1) {
    let best = Infinity;
    let parent = -1;
    for (let j = 0; j < n; j += 1) {
      if (i === j || rho[j] <= rho[i]) continue;
      if (DIST[i][j] < best) {
        best = DIST[i][j];
        parent = j;
      }
    }
    if (parent === -1) {
      delta[i] = Math.max(...DIST[i]);
      nneigh[i] = -1;
    } else {
      delta[i] = best;
      nneigh[i] = parent;
    }
  }

  const gamma = rho.map((r, i) => r * delta[i]);
  const centers = Array.from({ length: n }, (_, i) => i)
    .sort((a, b) => gamma[b] - gamma[a])
    .slice(0, Math.min(k, n));

  const labels = new Array<number>(n).fill(-1);
  centers.forEach((center, cid) => {
    labels[center] = cid;
  });

  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => rho[b] - rho[a]);
  const nearestCenter = (i: number) => {
    let best = 0;
    let bestD = Infinity;
    centers.forEach((center, cid) => {
      if (DIST[i][center] < bestD) {
        bestD = DIST[i][center];
        best = cid;
      }
    });
    return best;
  };

  for (const i of order) {
    if (labels[i] !== -1) continue;
    const parent = nneigh[i];
    labels[i] = parent >= 0 && labels[parent] !== -1 ? labels[parent] : nearestCenter(i);
  }

  const halo = labels.map((label, i) => {
    if (centers.includes(i)) return false;
    for (let j = 0; j < n; j += 1) {
      if (labels[j] !== label && DIST[i][j] <= dc) return true;
    }
    return false;
  });

  return { rho, delta, nneigh, gamma, centers, labels, halo };
}

const DW = 330;
const DH = 330;
const DPAD = 36;

/** 密度峰值聚类演示：调 dc 看 ρ / δ 如何变化，选 K 个中心，再按最近更高密度点归队。 */
export default function DPCViz() {
  const [dc, setDc] = useState(DEFAULT_DC);
  const [k, setK] = useState(DEFAULT_K);

  const result = useMemo(() => computeDpc(dc, k), [dc, k]);
  const maxRho = Math.max(...result.rho, 1e-9);
  const maxDelta = Math.max(...result.delta, 1e-9);

  const px = (rho: number) => DPAD + (rho / maxRho) * (DW - 2 * DPAD);
  const py = (delta: number) => DH - DPAD - (delta / maxDelta) * (DH - 2 * DPAD);

  const haloCount = result.halo.filter(Boolean).length;

  const reset = () => {
    setDc(DEFAULT_DC);
    setK(DEFAULT_K);
  };

  return (
    <div className="my-6 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <div className="mb-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">数据空间</div>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            width={W}
            height={H}
            className="mx-auto h-auto max-w-full rounded-lg bg-chart-surface shadow-sm"
            role="img"
            aria-label="密度峰值聚类的二维点集：不同颜色表示簇，圆环标出簇中心，灰色点表示 halo"
          >
            {[1, 3, 5, 7, 9].map((v) => (
              <g key={`gx-${v}`}>
                <line x1={sx(v)} y1={sy(Y_MIN)} x2={sx(v)} y2={sy(Y_MAX)} stroke="var(--chart-grid)" />
                <text x={sx(v)} y={H - 14} textAnchor="middle" fontSize={9} fill="#71717a">
                  {v}
                </text>
              </g>
            ))}
            {[1, 2, 3, 4, 5, 6].map((v) => (
              <g key={`gy-${v}`}>
                <line x1={sx(X_MIN)} y1={sy(v)} x2={sx(X_MAX)} y2={sy(v)} stroke="var(--chart-grid)" />
                <text x={8} y={sy(v) + 3} fontSize={9} fill="#71717a">
                  {v}
                </text>
              </g>
            ))}

            {POINTS.map((p, i) => {
              const color = result.labels[i] >= 0 ? COLORS[result.labels[i] % COLORS.length] : "#a1a1aa";
              if (result.halo[i]) {
                return (
                  <circle key={`p-${i}`} cx={sx(p.x)} cy={sy(p.y)} r={3.6} fill="#d4d4d8" stroke="#a1a1aa" />
                );
              }
              return <circle key={`p-${i}`} cx={sx(p.x)} cy={sy(p.y)} r={4.8} fill={color} />;
            })}

            {result.centers.map((center, cid) => (
              <g key={`c-${cid}`}>
                <circle
                  cx={sx(POINTS[center].x)}
                  cy={sy(POINTS[center].y)}
                  r={9}
                  fill="none"
                  stroke="#18181b"
                  strokeWidth={2.4}
                  opacity={0.8}
                />
                <circle
                  cx={sx(POINTS[center].x)}
                  cy={sy(POINTS[center].y)}
                  r={4}
                  fill={COLORS[cid % COLORS.length]}
                />
              </g>
            ))}
          </svg>
        </div>

        <div>
          <div className="mb-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">决策图：ρ–δ</div>
          <svg
            viewBox={`0 0 ${DW} ${DH}`}
            width={DW}
            height={DH}
            className="mx-auto h-auto max-w-full rounded-lg bg-chart-surface shadow-sm"
            role="img"
            aria-label="密度峰值聚类的决策图：横轴局部密度 rho，纵轴到更高密度点的距离 delta；右上角的点适合作为簇中心"
          >
            <line x1={DPAD} y1={DH - DPAD} x2={DW - 10} y2={DH - DPAD} stroke="#a1a1aa" />
            <line x1={DPAD} y1={DH - DPAD} x2={DPAD} y2={10} stroke="#a1a1aa" />
            <text x={DW - 18} y={DH - DPAD + 18} fontSize={11} fill="#71717a">
              ρ
            </text>
            <text x={DPAD - 22} y={DPAD - 8} fontSize={11} fill="#71717a" transform={`rotate(-90 ${DPAD - 22} ${DPAD - 8})`}>
              δ
            </text>

            {POINTS.map((_, i) => {
              const color = result.labels[i] >= 0 ? COLORS[result.labels[i] % COLORS.length] : "#a1a1aa";
              const isCenter = result.centers.includes(i);
              return (
                <circle
                  key={`d-${i}`}
                  cx={px(result.rho[i])}
                  cy={py(result.delta[i])}
                  r={isCenter ? 5.5 : 3.4}
                  fill={result.halo[i] ? "#d4d4d8" : color}
                  stroke={isCenter ? "#18181b" : "none"}
                  strokeWidth={isCenter ? 1.8 : 0}
                />
              );
            })}

            <text x={DPAD + 8} y={24} fontSize={10} fill="#a1a1aa">
              右上角：ρ 大、δ 大 → γ = ρ·δ 大
            </text>
          </svg>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
        <div className="rounded-lg bg-chart-surface p-3 text-sm shadow-sm">
          <label className="flex items-center justify-between">
            <span className="text-zinc-600 dark:text-zinc-300">截断距离 dc</span>
            <span className="font-mono text-xs">{dc.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min={0.3}
            max={1.2}
            step={0.05}
            value={dc}
            onChange={(event) => setDc(Number(event.target.value))}
            className="mt-1 w-full accent-emerald-600"
            aria-label="截断距离 dc"
          />
        </div>

        <div className="rounded-lg bg-chart-surface p-3 text-sm shadow-sm">
          <label className="flex items-center justify-between">
            <span className="text-zinc-600 dark:text-zinc-300">簇中心数 K</span>
            <span className="font-mono text-xs">{k}</span>
          </label>
          <input
            type="range"
            min={2}
            max={5}
            step={1}
            value={k}
            onChange={(event) => setK(Number(event.target.value))}
            className="mt-1 w-full accent-emerald-600"
            aria-label="簇中心数 K"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-chart-surface px-3 py-2 text-center text-xs shadow-sm">
            <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">{haloCount}</div>
            <div className="text-zinc-500 dark:text-zinc-400">halo / 噪声</div>
          </div>
          <button
            onClick={reset}
            className="rounded-md border border-zinc-300 px-3 py-2 text-xs text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            重置
          </button>
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
        决策图右上角的点同时具有「局部密度大」和「离更高密度点远」两个特征，适合当簇中心。其余点沿「最近的高密度邻居」归队；落在其他簇 dc 邻域内的点标成 halo（灰色）。
      </p>
    </div>
  );
}
