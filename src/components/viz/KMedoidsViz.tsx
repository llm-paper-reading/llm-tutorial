"use client";

import { useMemo, useState } from "react";

interface Pt {
  x: number;
  y: number;
}

// 三组点 + 四个明显离群点：用来对比均值中心与真实样本中心
const POINTS: Pt[] = [
  { x: 2.01, y: 2.48 }, { x: 2.43, y: 1.82 }, { x: 1.9, y: 1.82 }, { x: 2.2, y: 1.98 },
  { x: 2.26, y: 1.35 }, { x: 2.55, y: 1.97 }, { x: 2.24, y: 1.95 }, { x: 1.87, y: 2.16 },
  { x: 2.29, y: 1.93 }, { x: 1.95, y: 2.24 }, { x: 1.7, y: 1.47 }, { x: 2.14, y: 1.77 },
  { x: 1.33, y: 1.72 }, { x: 1.84, y: 1.58 }, { x: 1.48, y: 2.01 },
  { x: 5.4, y: 3.9 }, { x: 4.67, y: 4.17 }, { x: 5.32, y: 3.86 }, { x: 5.25, y: 4.47 },
  { x: 4.91, y: 3.63 }, { x: 5.16, y: 4.11 }, { x: 5.49, y: 3.42 }, { x: 4.7, y: 3.62 },
  { x: 4.22, y: 4.06 }, { x: 5.24, y: 3.67 }, { x: 5.62, y: 4.37 }, { x: 5.28, y: 4.18 },
  { x: 5.43, y: 3.4 }, { x: 5.28, y: 4.27 }, { x: 4.2, y: 4.16 },
  { x: 7.87, y: 2.39 }, { x: 7.78, y: 1.99 }, { x: 8.17, y: 1.56 }, { x: 8.3, y: 1.95 },
  { x: 8.25, y: 1.74 }, { x: 8.54, y: 2.3 }, { x: 7.91, y: 2.32 }, { x: 8.63, y: 2.9 },
  { x: 7.21, y: 2.44 }, { x: 8.23, y: 1.95 }, { x: 7.5, y: 2.63 }, { x: 7.37, y: 2.28 },
  { x: 4.0, y: 6.0 }, { x: 0.0, y: 5.0 }, { x: 9.0, y: 5.0 }, { x: 6.0, y: -1.0 },
];

const COLORS = ["#2563eb", "#d97706", "#059669", "#7c3aed", "#e11d48", "#0891b2"];
const W = 420;
const H = 340;
const PAD = 32;
const X_MIN = -0.5;
const X_MAX = 10;
const Y_MIN = -1.5;
const Y_MAX = 6.5;

const sx = (x: number) => PAD + ((x - X_MIN) / (X_MAX - X_MIN)) * (W - 2 * PAD);
const sy = (y: number) => H - PAD - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * (H - 2 * PAD);

const DIST: number[][] = POINTS.map((p) =>
  POINTS.map((q) => Math.hypot(p.x - q.x, p.y - q.y)),
);

function farthestFirst(k: number): number[] {
  const picked = [0];
  while (picked.length < k) {
    let best = -1;
    let bestD = -1;
    for (let i = 0; i < POINTS.length; i += 1) {
      if (picked.includes(i)) continue;
      const d = Math.min(...picked.map((p) => DIST[i][p]));
      if (d > bestD) {
        bestD = d;
        best = i;
      }
    }
    picked.push(best);
  }
  return picked;
}

function assignToPoints(centers: Pt[]): number[] {
  return POINTS.map((p) => {
    let best = 0;
    let bestD = Infinity;
    centers.forEach((c, j) => {
      const d = Math.hypot(p.x - c.x, p.y - c.y);
      if (d < bestD) {
        bestD = d;
        best = j;
      }
    });
    return best;
  });
}

function runKMeans(k: number): { centers: Pt[]; labels: number[]; sse: number } {
  let centers = farthestFirst(k).map((i) => ({ ...POINTS[i] }));
  let labels = assignToPoints(centers);

  for (let iter = 0; iter < 30; iter += 1) {
    const sums = Array.from({ length: k }, () => ({ x: 0, y: 0, n: 0 }));
    POINTS.forEach((p, i) => {
      const c = sums[labels[i]];
      c.x += p.x;
      c.y += p.y;
      c.n += 1;
    });
    centers = sums.map((s, j) => (s.n ? { x: s.x / s.n, y: s.y / s.n } : centers[j]));
    const next = assignToPoints(centers);
    if (next.every((l, i) => l === labels[i])) break;
    labels = next;
  }

  const sse = POINTS.reduce((sum, p, i) => {
    const c = centers[labels[i]];
    return sum + (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
  }, 0);

  return { centers, labels, sse };
}

function runPam(k: number): { medoids: number[]; labels: number[]; cost: number } {
  let medoids = farthestFirst(k);
  const totalCost = (current: number[]) =>
    POINTS.reduce((sum, _, i) => sum + Math.min(...current.map((m) => DIST[i][m])), 0);

  for (let iter = 0; iter < 30; iter += 1) {
    const best = totalCost(medoids);
    let bestSwap: number[] | null = null;
    let bestCost = best;
    for (let mi = 0; mi < medoids.length; mi += 1) {
      for (let p = 0; p < POINTS.length; p += 1) {
        if (medoids.includes(p)) continue;
        const candidate = medoids.slice();
        candidate[mi] = p;
        const cost = totalCost(candidate);
        if (cost < bestCost - 1e-9) {
          bestCost = cost;
          bestSwap = candidate;
        }
      }
    }
    if (!bestSwap) break;
    medoids = bestSwap;
  }

  const labels = POINTS.map((_, i) => {
    let best = 0;
    let bestD = Infinity;
    medoids.forEach((m, j) => {
      if (DIST[i][m] < bestD) {
        bestD = DIST[i][m];
        best = j;
      }
    });
    return best;
  });

  return { medoids, labels, cost: totalCost(medoids) };
}

/** K-means 与 K-medoids 对比：均值中心会被离群点拽走，medoid 始终落在真实样本上。 */
export default function KMedoidsViz() {
  const [k, setK] = useState(3);
  const [method, setMethod] = useState<"kmeans" | "medoids">("medoids");

  const kmeans = useMemo(() => runKMeans(k), [k]);
  const pam = useMemo(() => runPam(k), [k]);

  const centers = method === "kmeans" ? kmeans.centers : pam.medoids.map((i) => POINTS[i]);
  const labels = method === "kmeans" ? kmeans.labels : pam.labels;
  const objective = method === "kmeans" ? kmeans.sse : pam.cost;

  return (
    <div className="my-6 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,420px)_1fr]">
        <div>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            width={W}
            height={H}
            className="mx-auto h-auto max-w-full rounded-lg bg-chart-surface shadow-sm"
            role="img"
            aria-label="K-means 与 K-medoids 的二维对比：点按簇着色，中心用十字或圆环标出，数据中包含四个离群点"
          >
            {[0, 2, 4, 6, 8, 10].map((v) => (
              <g key={`gx-${v}`}>
                <line x1={sx(v)} y1={sy(Y_MIN)} x2={sx(v)} y2={sy(Y_MAX)} stroke="var(--chart-grid)" />
                <text x={sx(v)} y={H - 12} textAnchor="middle" fontSize={9} fill="#71717a">
                  {v}
                </text>
              </g>
            ))}
            {[-1, 1, 3, 5].map((v) => (
              <g key={`gy-${v}`}>
                <line x1={sx(X_MIN)} y1={sy(v)} x2={sx(X_MAX)} y2={sy(v)} stroke="var(--chart-grid)" />
                <text x={8} y={sy(v) + 3} fontSize={9} fill="#71717a">
                  {v}
                </text>
              </g>
            ))}

            {POINTS.map((p, i) => (
              <circle key={`p-${i}`} cx={sx(p.x)} cy={sy(p.y)} r={4.8} fill={COLORS[labels[i] % COLORS.length]} />
            ))}

            {method === "kmeans"
              ? kmeans.centers.map((c, j) => (
                  <g key={`c-${j}`}>
                    <line x1={sx(c.x) - 8} y1={sy(c.y)} x2={sx(c.x) + 8} y2={sy(c.y)} stroke="white" strokeWidth={5} />
                    <line x1={sx(c.x)} y1={sy(c.y) - 8} x2={sx(c.x)} y2={sy(c.y) + 8} stroke="white" strokeWidth={5} />
                    <line x1={sx(c.x) - 8} y1={sy(c.y)} x2={sx(c.x) + 8} y2={sy(c.y)} stroke={COLORS[j % COLORS.length]} strokeWidth={2.5} />
                    <line x1={sx(c.x)} y1={sy(c.y) - 8} x2={sx(c.x)} y2={sy(c.y) + 8} stroke={COLORS[j % COLORS.length]} strokeWidth={2.5} />
                  </g>
                ))
              : pam.medoids.map((m, j) => (
                  <g key={`m-${j}`}>
                    <circle cx={sx(POINTS[m].x)} cy={sy(POINTS[m].y)} r={9} fill="none" stroke="white" strokeWidth={5} />
                    <circle cx={sx(POINTS[m].x)} cy={sy(POINTS[m].y)} r={9} fill="none" stroke={COLORS[j % COLORS.length]} strokeWidth={2.5} />
                    <circle cx={sx(POINTS[m].x)} cy={sy(POINTS[m].y)} r={4.5} fill={COLORS[j % COLORS.length]} />
                  </g>
                ))}
          </svg>

          <div className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
            {method === "kmeans" ? "十字 = 均值中心（可以不在样本点上）" : "圆环 = medoid（一定是真实样本点）"}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-lg bg-chart-surface p-3 text-sm shadow-sm">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">方法</div>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <button
                onClick={() => setMethod("kmeans")}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  method === "kmeans"
                    ? "bg-emerald-600 text-white"
                    : "border border-zinc-300 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
              >
                K-means
              </button>
              <button
                onClick={() => setMethod("medoids")}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  method === "medoids"
                    ? "bg-emerald-600 text-white"
                    : "border border-zinc-300 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
              >
                K-medoids
              </button>
            </div>

            <label className="mt-3 flex items-center justify-between">
              <span className="text-zinc-600 dark:text-zinc-300">簇数 K</span>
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
              aria-label="簇数 K"
            />

            <div className="mt-3 border-t border-zinc-200 pt-3 dark:border-zinc-700">
              <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <span>{method === "kmeans" ? "簇内平方和 SSE" : "到 medoid 的总距离"}</span>
                <span className="font-mono">{objective.toFixed(2)}</span>
              </div>
              <div className="mt-1 flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <span>离群点数量</span>
                <span className="font-mono">4</span>
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            把 K 设为 3，对比两种方法：K-means 的某个中心会被下方的离群点拽走，甚至把它单独当成一个簇；K-medoids 的中心始终落在真实样本上，三个主簇更稳。medoid 用真实点当中心，所以也支持任意距离度量。
          </p>
        </div>
      </div>
    </div>
  );
}
