"use client";

import { useMemo, useState } from "react";

interface Pt {
  x: number;
  y: number;
}

// 六个子群，两两靠近：preference 高时分成 6 簇，中低时合并成 3 簇
const POINTS: Pt[] = [
  { x: 1.58, y: 1.23 }, { x: 1.73, y: 1.72 }, { x: 2.12, y: 1.63 }, { x: 1.65, y: 1.38 },
  { x: 2.01, y: 2.06 }, { x: 1.88, y: 1.25 }, { x: 1.53, y: 2.05 },
  { x: 2.66, y: 2.12 }, { x: 2.58, y: 2.27 }, { x: 2.42, y: 2.46 }, { x: 2.4, y: 2.75 },
  { x: 2.58, y: 2.43 }, { x: 2.71, y: 2.83 }, { x: 2.14, y: 2.53 },
  { x: 4.53, y: 3.35 }, { x: 4.44, y: 3.41 }, { x: 4.79, y: 3.31 }, { x: 4.51, y: 3.29 },
  { x: 4.49, y: 3.02 }, { x: 4.86, y: 3.09 }, { x: 5.13, y: 3.6 },
  { x: 5.04, y: 4.48 }, { x: 5.29, y: 4.41 }, { x: 5.61, y: 3.84 }, { x: 5.53, y: 4.33 },
  { x: 5.87, y: 4.07 }, { x: 5.81, y: 4.09 }, { x: 5.51, y: 4.16 },
  { x: 8.21, y: 1.56 }, { x: 8.48, y: 1.58 }, { x: 8.04, y: 1.64 }, { x: 7.63, y: 1.38 },
  { x: 8.18, y: 1.29 }, { x: 7.85, y: 1.39 }, { x: 7.97, y: 1.3 },
  { x: 8.56, y: 2.47 }, { x: 8.63, y: 2.16 }, { x: 8.85, y: 2.04 }, { x: 8.26, y: 2.04 },
  { x: 8.87, y: 2.3 }, { x: 8.33, y: 2.08 }, { x: 8.72, y: 2.1 },
];

const COLORS = ["#2563eb", "#d97706", "#059669", "#7c3aed", "#e11d48", "#0891b2", "#84cc16", "#f97316"];
const W = 430;
const H = 340;
const PAD = 32;
const X_MIN = 0.5;
const X_MAX = 9.5;
const Y_MIN = 0.5;
const Y_MAX = 5.5;

const sx = (x: number) => PAD + ((x - X_MIN) / (X_MAX - X_MIN)) * (W - 2 * PAD);
const sy = (y: number) => H - PAD - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * (H - 2 * PAD);

const DIST: number[][] = POINTS.map((p) =>
  POINTS.map((q) => Math.hypot(p.x - q.x, p.y - q.y)),
);

const DAMPING = 0.9;
const MAX_ITER = 300;
const CONVERGE_ITER = 15;

function runAffinityPropagation(preference: number) {
  const n = POINTS.length;
  const S = DIST.map((row, i) => row.map((d, j) => (i === j ? preference : -(d * d))));

  let R: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  let A: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  let stable = 0;
  let last = "";
  let iterations = 0;

  for (let iter = 0; iter < MAX_ITER; iter += 1) {
    iterations = iter + 1;

    const newR = R.map((row) => row.slice());
    for (let i = 0; i < n; i += 1) {
      let max1 = -Infinity;
      let max2 = -Infinity;
      let best = 0;
      for (let k = 0; k < n; k += 1) {
        const v = A[i][k] + S[i][k];
        if (v > max1) {
          max2 = max1;
          max1 = v;
          best = k;
        } else if (v > max2) {
          max2 = v;
        }
      }
      for (let k = 0; k < n; k += 1) {
        const target = k === best ? S[i][k] - max2 : S[i][k] - max1;
        newR[i][k] = (1 - DAMPING) * target + DAMPING * R[i][k];
      }
    }

    const newA = A.map((row) => row.slice());
    for (let k = 0; k < n; k += 1) {
      let sumPos = 0;
      for (let i = 0; i < n; i += 1) {
        if (i !== k) sumPos += Math.max(0, newR[i][k]);
      }
      for (let i = 0; i < n; i += 1) {
        const target =
          i === k
            ? sumPos
            : Math.min(0, newR[k][k] + sumPos - Math.max(0, newR[i][k]));
        newA[i][k] = (1 - DAMPING) * target + DAMPING * A[i][k];
      }
    }

    R = newR;
    A = newA;

    const exemplars = Array.from({ length: n }, (_, k) => k)
      .filter((k) => A[k][k] + R[k][k] > 0)
      .join(",");
    if (exemplars !== "" && exemplars === last) stable += 1;
    else {
      stable = 0;
      last = exemplars;
    }
    if (stable >= CONVERGE_ITER) break;
  }

  let exemplars = Array.from({ length: n }, (_, k) => k).filter((k) => A[k][k] + R[k][k] > 0);
  if (exemplars.length === 0) {
    let best = 0;
    for (let k = 1; k < n; k += 1) {
      if (A[k][k] + R[k][k] > A[best][best] + R[best][best]) best = k;
    }
    exemplars = [best];
  }

  const clusterOf = new Map<number, number>();
  exemplars.forEach((k, cid) => clusterOf.set(k, cid));

  const labels = Array.from({ length: n }, (_, i) => {
    let best = exemplars[0];
    let bestScore = -Infinity;
    exemplars.forEach((k) => {
      const score = A[i][k] + R[i][k];
      if (score > bestScore) {
        bestScore = score;
        best = k;
      }
    });
    return clusterOf.get(best) ?? 0;
  });

  return { labels, exemplars, iterations };
}

/** Affinity Propagation 演示：preference 越高，越多的点愿意成为 exemplar，簇数随之增加。 */
export default function AffinityPropagationViz() {
  const [preference, setPreference] = useState(-8);
  const { labels, exemplars, iterations } = useMemo(
    () => runAffinityPropagation(preference),
    [preference],
  );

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
            aria-label="Affinity Propagation 聚类：点按簇着色，圆环标出 exemplar，preference 越高簇越多"
          >
            {[1, 3, 5, 7, 9].map((v) => (
              <g key={`gx-${v}`}>
                <line x1={sx(v)} y1={sy(Y_MIN)} x2={sx(v)} y2={sy(Y_MAX)} stroke="var(--chart-grid)" />
                <text x={sx(v)} y={H - 12} textAnchor="middle" fontSize={9} fill="#71717a">
                  {v}
                </text>
              </g>
            ))}
            {[1, 2, 3, 4, 5].map((v) => (
              <g key={`gy-${v}`}>
                <line x1={sx(X_MIN)} y1={sy(v)} x2={sx(X_MAX)} y2={sy(v)} stroke="var(--chart-grid)" />
                <text x={8} y={sy(v) + 3} fontSize={9} fill="#71717a">
                  {v}
                </text>
              </g>
            ))}

            {POINTS.map((p, i) => (
              <circle key={`p-${i}`} cx={sx(p.x)} cy={sy(p.y)} r={5} fill={COLORS[labels[i] % COLORS.length]} />
            ))}

            {exemplars.map((e, cid) => (
              <g key={`e-${e}`}>
                <circle cx={sx(POINTS[e].x)} cy={sy(POINTS[e].y)} r={9} fill="none" stroke="white" strokeWidth={5} />
                <circle cx={sx(POINTS[e].x)} cy={sy(POINTS[e].y)} r={9} fill="none" stroke={COLORS[cid % COLORS.length]} strokeWidth={2.5} />
                <circle cx={sx(POINTS[e].x)} cy={sy(POINTS[e].y)} r={4.5} fill={COLORS[cid % COLORS.length]} />
              </g>
            ))}
          </svg>

          <div className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
            圆环 = exemplar（代表点）。preference 越高，点越愿意「自己当代表」，簇数越多。
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-lg bg-chart-surface p-3 text-sm shadow-sm">
            <label className="flex items-center justify-between">
              <span className="text-zinc-600 dark:text-zinc-300">preference</span>
              <span className="font-mono text-xs">{preference.toFixed(1)}</span>
            </label>
            <input
              type="range"
              min={-20}
              max={0}
              step={0.5}
              value={preference}
              onChange={(event) => setPreference(Number(event.target.value))}
              className="mt-1 w-full accent-emerald-600"
              aria-label="preference"
            />
            <div className="mt-1 flex justify-between text-[10px] text-zinc-400">
              <span>低：少 exemplar</span>
              <span>高：多 exemplar</span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-zinc-200 pt-3 text-center dark:border-zinc-700">
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">
                  {exemplars.length}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">exemplar</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">
                  {new Set(labels).size}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">簇</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">
                  {iterations}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">迭代</div>
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            数据是六个两两靠近的子群。preference 在 -8 附近时，相邻子群合并成 3 簇；调到 -3 左右会分成 6 簇；拉到 0 时每个点都想当 exemplar，簇数接近样本数。这就是 AP「不需要预设 K、但要调 preference」的直观含义。
          </p>
        </div>
      </div>
    </div>
  );
}
