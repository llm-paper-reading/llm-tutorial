"use client";

import { useMemo, useState } from "react";

interface Pt {
  x: number;
  y: number;
}

interface CF {
  n: number;
  sx: number;
  sy: number;
  sxx: number;
  syy: number;
  cluster: number;
}

// 三组点 + 少量均匀噪声，用来观察 BIRCH 的微簇（CF）如何随阈值变化
const POINTS: Pt[] = [
  { x: 2.92, y: 0.85 }, { x: 2.19, y: 1.74 }, { x: 1.8, y: 1.9 }, { x: 1.09, y: 1.9 },
  { x: 1.61, y: 3.5 }, { x: 2.1, y: 1.84 }, { x: 1.87, y: 1.7 }, { x: 1.53, y: 1.82 },
  { x: 2.22, y: 1.89 }, { x: 2.43, y: 1.91 }, { x: 2.01, y: 2.7 }, { x: 2.25, y: 1.77 },
  { x: 1.92, y: 2.24 }, { x: 2.87, y: 1.88 }, { x: 1.89, y: 2.45 }, { x: 1.6, y: 1.87 },
  { x: 2.4, y: 2.26 }, { x: 2.04, y: 2.3 }, { x: 0.73, y: 2.46 }, { x: 1.57, y: 1.25 },
  { x: 2.12, y: 2.32 }, { x: 1.8, y: 1.52 }, { x: 2.01, y: 1.98 }, { x: 2.63, y: 2.34 },
  { x: 2.09, y: 2.5 }, { x: 1.91, y: 1.58 },
  { x: 5.29, y: 4.29 }, { x: 4.89, y: 3.61 }, { x: 5.11, y: 2.75 }, { x: 5.35, y: 4.25 },
  { x: 4.18, y: 4.03 }, { x: 4.52, y: 4.38 }, { x: 3.98, y: 3.54 }, { x: 5.35, y: 4.58 },
  { x: 3.92, y: 3.75 }, { x: 5.16, y: 3.7 }, { x: 5.8, y: 3.4 }, { x: 5.18, y: 3.48 },
  { x: 5.7, y: 3.99 }, { x: 4.81, y: 3.14 }, { x: 5.84, y: 4.38 }, { x: 5.38, y: 4.57 },
  { x: 5.17, y: 3.68 }, { x: 4.6, y: 3.6 }, { x: 5.69, y: 3.27 }, { x: 4.7, y: 3.84 },
  { x: 5.11, y: 4.29 }, { x: 4.38, y: 3.13 }, { x: 5.0, y: 4.61 }, { x: 5.38, y: 4.11 },
  { x: 4.84, y: 4.15 }, { x: 4.88, y: 4.41 },
  { x: 7.64, y: 2.06 }, { x: 7.95, y: 2.24 }, { x: 8.1, y: 3.15 }, { x: 8.67, y: 2.67 },
  { x: 7.08, y: 1.85 }, { x: 7.73, y: 2.24 }, { x: 6.97, y: 2.53 }, { x: 8.48, y: 1.41 },
  { x: 7.56, y: 1.64 }, { x: 8.02, y: 2.29 }, { x: 8.92, y: 1.91 }, { x: 8.35, y: 2.07 },
  { x: 8.79, y: 2.33 }, { x: 8.62, y: 1.52 }, { x: 7.91, y: 1.63 }, { x: 8.68, y: 2.3 },
  { x: 7.86, y: 1.8 }, { x: 8.22, y: 1.68 }, { x: 7.58, y: 2.22 }, { x: 9.11, y: 1.89 },
  { x: 7.75, y: 1.47 }, { x: 7.4, y: 2.24 }, { x: 8.38, y: 2.0 },
  { x: 3.74, y: 4.01 }, { x: 7.96, y: 6.0 }, { x: 1.29, y: 3.22 }, { x: 7.93, y: 0.32 },
  { x: 5.29, y: 1.04 },
];

const COLORS = ["#2563eb", "#d97706", "#059669", "#7c3aed", "#e11d48"];
const W = 430;
const H = 340;
const PAD = 32;
const X_MIN = 0;
const X_MAX = 9.5;
const Y_MIN = 0;
const Y_MAX = 6.5;
const AVG_SCALE = ((W - 2 * PAD) / (X_MAX - X_MIN) + (H - 2 * PAD) / (Y_MAX - Y_MIN)) / 2;
const MAX_CF = 40;

const sx = (x: number) => PAD + ((x - X_MIN) / (X_MAX - X_MIN)) * (W - 2 * PAD);
const sy = (y: number) => H - PAD - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * (H - 2 * PAD);

function centroid(cf: CF): Pt {
  return { x: cf.sx / cf.n, y: cf.sy / cf.n };
}

function radius(cf: CF): number {
  const c = centroid(cf);
  const meanSq = (cf.sxx + cf.syy) / cf.n - (c.x * c.x + c.y * c.y);
  return Math.sqrt(Math.max(0, meanSq));
}

function addPoint(cf: CF, p: Pt): CF {
  return {
    n: cf.n + 1,
    sx: cf.sx + p.x,
    sy: cf.sy + p.y,
    sxx: cf.sxx + p.x * p.x,
    syy: cf.syy + p.y * p.y,
    cluster: 0,
  };
}

function weightedKMeans(cfs: CF[], k: number): { centers: Pt[]; labels: number[] } {
  let centers = [centroid(cfs[0])];
  while (centers.length < k) {
    let best = 0;
    let bestD = -1;
    cfs.forEach((cf, i) => {
      const c = centroid(cf);
      const d = Math.min(...centers.map((m) => Math.hypot(c.x - m.x, c.y - m.y)));
      if (d > bestD) {
        bestD = d;
        best = i;
      }
    });
    centers.push(centroid(cfs[best]));
  }

  let labels = new Array(cfs.length).fill(0);
  for (let iter = 0; iter < 30; iter += 1) {
    labels = cfs.map((cf) => {
      const c = centroid(cf);
      let best = 0;
      let bestD = Infinity;
      centers.forEach((m, j) => {
        const d = Math.hypot(c.x - m.x, c.y - m.y);
        if (d < bestD) {
          bestD = d;
          best = j;
        }
      });
      return best;
    });

    const next = centers.map((_, j) => {
      let nx = 0;
      let ny = 0;
      let den = 0;
      cfs.forEach((cf, i) => {
        if (labels[i] !== j) return;
        const c = centroid(cf);
        nx += c.x * cf.n;
        ny += c.y * cf.n;
        den += cf.n;
      });
      return den ? { x: nx / den, y: ny / den } : centers[j];
    });
    if (next.every((c, j) => Math.hypot(c.x - centers[j].x, c.y - centers[j].y) < 1e-6)) break;
    centers = next;
  }

  return { centers, labels };
}

function runBirch(threshold: number) {
  const cfs: CF[] = [];

  for (const p of POINTS) {
    let best = -1;
    let bestD = Infinity;
    cfs.forEach((cf, i) => {
      const c = centroid(cf);
      const d = Math.hypot(p.x - c.x, p.y - c.y);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });

    if (best >= 0) {
      const merged = addPoint(cfs[best], p);
      if (radius(merged) <= threshold) {
        cfs[best] = merged;
        continue;
      }
    }
    cfs.push({ n: 1, sx: p.x, sy: p.y, sxx: p.x * p.x, syy: p.y * p.y, cluster: 0 });
  }

  // 控制 CF 数量：超过上限时合并最近的两个 CF
  while (cfs.length > MAX_CF) {
    let bi = 0;
    let bj = 1;
    let bestD = Infinity;
    for (let i = 0; i < cfs.length; i += 1) {
      for (let j = i + 1; j < cfs.length; j += 1) {
        const a = centroid(cfs[i]);
        const b = centroid(cfs[j]);
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < bestD) {
          bestD = d;
          bi = i;
          bj = j;
        }
      }
    }
    const a = cfs[bi];
    const b = cfs[bj];
    const merged: CF = {
      n: a.n + b.n,
      sx: a.sx + b.sx,
      sy: a.sy + b.sy,
      sxx: a.sxx + b.sxx,
      syy: a.syy + b.syy,
      cluster: 0,
    };
    cfs.splice(bj, 1);
    cfs[bi] = merged;
  }

  const { centers, labels } = weightedKMeans(cfs, 3);
  const cfLabels = cfs.map((_, i) => labels[i]);
  const pointLabels = POINTS.map((p, idx) => {
    let best = 0;
    let bestD = Infinity;
    cfs.forEach((cf, i) => {
      const c = centroid(cf);
      const d = Math.hypot(p.x - c.x, p.y - c.y);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    return cfLabels[best] ?? 0;
  });

  return { cfs, centers, labels: pointLabels };
}

/** BIRCH 演示：threshold 越大，CF 越少；过大时不同簇会被合并进同一个 CF。 */
export default function BIRCHViz() {
  const [threshold, setThreshold] = useState(0.5);
  const { cfs, centers, labels } = useMemo(() => runBirch(threshold), [threshold]);

  return (
    <div className="my-6 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,430px)_1fr]">
        <div>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            width={W}
            height={H}
            className="mx-auto h-auto max-w-full rounded-lg bg-chart-surface shadow-sm"
            role="img"
            aria-label="BIRCH 演示：点按最终簇着色，虚线圆表示 CF 微簇的半径，threshold 越大微簇越少"
          >
            {[1, 3, 5, 7, 9].map((v) => (
              <g key={`gx-${v}`}>
                <line x1={sx(v)} y1={sy(Y_MIN)} x2={sx(v)} y2={sy(Y_MAX)} stroke="var(--chart-grid)" />
                <text x={sx(v)} y={H - 12} textAnchor="middle" fontSize={9} fill="#71717a">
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

            {cfs.map((cf, i) => {
              const c = centroid(cf);
              const r = radius(cf) * AVG_SCALE;
              return (
                <g key={`cf-${i}`}>
                  <circle cx={sx(c.x)} cy={sy(c.y)} r={r} fill="none" stroke="#a1a1aa" strokeWidth={1} strokeDasharray="3 3" opacity={0.6} />
                  <circle cx={sx(c.x)} cy={sy(c.y)} r={2.2} fill="#71717a" />
                </g>
              );
            })}

            {POINTS.map((p, i) => (
              <circle key={`p-${i}`} cx={sx(p.x)} cy={sy(p.y)} r={4.6} fill={COLORS[labels[i] % COLORS.length]} />
            ))}

            {centers.map((c, j) => (
              <g key={`c-${j}`}>
                <line x1={sx(c.x) - 8} y1={sy(c.y)} x2={sx(c.x) + 8} y2={sy(c.y)} stroke="white" strokeWidth={5} />
                <line x1={sx(c.x)} y1={sy(c.y) - 8} x2={sx(c.x)} y2={sy(c.y) + 8} stroke="white" strokeWidth={5} />
                <line x1={sx(c.x) - 8} y1={sy(c.y)} x2={sx(c.x) + 8} y2={sy(c.y)} stroke={COLORS[j % COLORS.length]} strokeWidth={2.5} />
                <line x1={sx(c.x)} y1={sy(c.y) - 8} x2={sx(c.x)} y2={sy(c.y) + 8} stroke={COLORS[j % COLORS.length]} strokeWidth={2.5} />
              </g>
            ))}
          </svg>

          <div className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
            虚线圆 = CF 微簇的半径，灰点 = CF 中心，十字 = 最终簇中心。
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-lg bg-chart-surface p-3 text-sm shadow-sm">
            <label className="flex items-center justify-between">
              <span className="text-zinc-600 dark:text-zinc-300">threshold T</span>
              <span className="font-mono text-xs">{threshold.toFixed(2)}</span>
            </label>
            <input
              type="range"
              min={0.3}
              max={1.3}
              step={0.05}
              value={threshold}
              onChange={(event) => setThreshold(Number(event.target.value))}
              className="mt-1 w-full accent-emerald-600"
              aria-label="threshold T"
            />
            <div className="mt-1 flex justify-between text-[10px] text-zinc-400">
              <span>小：CF 多、细节多</span>
              <span>大：CF 少、易合并</span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-zinc-200 pt-3 text-center dark:border-zinc-700">
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">{cfs.length}</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">CF 数</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">{new Set(labels).size}</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">最终簇</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">{POINTS.length}</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">样本</div>
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            T 小的时候，每个 CF 只包住很少的点，树更细；T 变大后，CF 会吸收更多点，微簇数量下降。T 过大时，不同簇的点可能被同一个 CF 概括，最终簇的边界就会失真。
          </p>
        </div>
      </div>
    </div>
  );
}
