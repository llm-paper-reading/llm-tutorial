"use client";

import { useMemo, useState } from "react";

interface Pt {
  x: number;
  y: number;
}

// 三个有重叠的高斯团，用来观察隶属度如何随 m 变「软」
const POINTS: Pt[] = [
  { x: 2.0, y: 2.15 }, { x: 1.84, y: 1.55 }, { x: 1.73, y: 1.5 }, { x: 2.04, y: 2.67 },
  { x: 1.7, y: 1.69 }, { x: 2.29, y: 2.18 }, { x: 2.06, y: 1.53 }, { x: 1.98, y: 2.35 },
  { x: 1.19, y: 1.77 }, { x: 0.86, y: 1.36 }, { x: 0.89, y: 1.88 }, { x: 1.24, y: 2.14 },
  { x: 2.09, y: 1.91 }, { x: 0.49, y: 1.73 }, { x: 1.97, y: 2.06 }, { x: 1.08, y: 1.76 },
  { x: 1.41, y: 1.6 }, { x: 2.64, y: 1.6 },
  { x: 4.48, y: 4.03 }, { x: 4.09, y: 3.43 }, { x: 4.58, y: 3.54 }, { x: 3.64, y: 3.55 },
  { x: 5.45, y: 2.57 }, { x: 5.1, y: 3.57 }, { x: 4.05, y: 4.7 }, { x: 5.03, y: 2.78 },
  { x: 4.55, y: 3.85 }, { x: 4.37, y: 3.91 }, { x: 4.45, y: 3.9 }, { x: 5.51, y: 3.09 },
  { x: 4.64, y: 3.22 }, { x: 4.59, y: 2.79 }, { x: 4.09, y: 3.38 }, { x: 5.13, y: 4.19 },
  { x: 3.57, y: 3.02 }, { x: 4.95, y: 2.3 },
  { x: 6.77, y: 1.93 }, { x: 7.63, y: 2.48 }, { x: 6.84, y: 1.74 }, { x: 6.87, y: 3.07 },
  { x: 6.79, y: 1.79 }, { x: 7.18, y: 1.92 }, { x: 6.9, y: 1.22 }, { x: 6.99, y: 1.69 },
  { x: 7.58, y: 2.46 }, { x: 6.99, y: 2.47 }, { x: 6.83, y: 2.74 }, { x: 7.0, y: 2.41 },
  { x: 6.35, y: 2.24 }, { x: 6.16, y: 0.58 }, { x: 6.85, y: 1.37 }, { x: 7.08, y: 3.57 },
];

const COLORS = ["#2563eb", "#d97706", "#059669", "#7c3aed"];
const W = 430;
const H = 340;
const PAD = 32;
const X_MIN = 0;
const X_MAX = 9;
const Y_MIN = 0;
const Y_MAX = 5;

const sx = (x: number) => PAD + ((x - X_MIN) / (X_MAX - X_MIN)) * (W - 2 * PAD);
const sy = (y: number) => H - PAD - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * (H - 2 * PAD);

function dist(a: Pt, b: Pt) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function farthestFirst(k: number): Pt[] {
  const centers: Pt[] = [{ ...POINTS[0] }];
  while (centers.length < k) {
    let best = 0;
    let bestD = -1;
    POINTS.forEach((p, i) => {
      const d = Math.min(...centers.map((c) => dist(p, c)));
      if (d > bestD) {
        bestD = d;
        best = i;
      }
    });
    centers.push({ ...POINTS[best] });
  }
  return centers;
}

function runFcm(k: number, m: number) {
  const centers = farthestFirst(k);
  let u: number[][] = [];
  let objective = 0;
  let iterations = 0;

  for (let iter = 0; iter < 60; iter += 1) {
    iterations = iter + 1;
    const exponent = 2 / (m - 1);
    u = POINTS.map((p) => {
      const d = centers.map((c) => Math.max(dist(p, c), 1e-9));
      const raw = d.map((di) => 1 / Math.pow(di, exponent));
      const sum = raw.reduce((a, b) => a + b, 0);
      return raw.map((v) => v / sum);
    });

    const next = centers.map((_, j) => {
      let numX = 0;
      let numY = 0;
      let den = 0;
      POINTS.forEach((p, i) => {
        const w = Math.pow(u[i][j], m);
        numX += w * p.x;
        numY += w * p.y;
        den += w;
      });
      return den > 0 ? { x: numX / den, y: numY / den } : centers[j];
    });

    const moved = Math.max(...next.map((c, j) => dist(c, centers[j])));
    centers.splice(0, centers.length, ...next);

    objective = POINTS.reduce((sum, p, i) => {
      return sum + centers.reduce((s, c, j) => s + u[i][j] ** m * dist(p, c) ** 2, 0);
    }, 0);

    if (moved < 1e-5) break;
  }

  return { centers, u, objective, iterations };
}

function mixColor(weights: number[]): string {
  const rgb = [0, 0, 0];
  weights.forEach((w, j) => {
    const hex = COLORS[j % COLORS.length].slice(1);
    rgb[0] += parseInt(hex.slice(0, 2), 16) * w;
    rgb[1] += parseInt(hex.slice(2, 4), 16) * w;
    rgb[2] += parseInt(hex.slice(4, 6), 16) * w;
  });
  return `rgb(${rgb.map((v) => Math.round(v)).join(",")})`;
}

/** Fuzzy C-means 演示：m 越大，点的颜色越混合，隶属度越「软」。 */
export default function FuzzyCMeansViz() {
  const [m, setM] = useState(2);
  const { centers, u, objective, iterations } = useMemo(() => runFcm(3, m), [m]);

  const softCount = u.filter((row) => Math.max(...row) < 0.8).length;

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
            aria-label="Fuzzy C-means 聚类：点的颜色由三个簇的隶属度混合而成，十字为簇中心"
          >
            {[1, 3, 5, 7, 9].map((v) => (
              <g key={`gx-${v}`}>
                <line x1={sx(v)} y1={sy(Y_MIN)} x2={sx(v)} y2={sy(Y_MAX)} stroke="var(--chart-grid)" />
                <text x={sx(v)} y={H - 12} textAnchor="middle" fontSize={9} fill="#71717a">
                  {v}
                </text>
              </g>
            ))}
            {[1, 2, 3, 4].map((v) => (
              <g key={`gy-${v}`}>
                <line x1={sx(X_MIN)} y1={sy(v)} x2={sx(X_MAX)} y2={sy(v)} stroke="var(--chart-grid)" />
                <text x={8} y={sy(v) + 3} fontSize={9} fill="#71717a">
                  {v}
                </text>
              </g>
            ))}

            {POINTS.map((p, i) => (
              <circle key={`p-${i}`} cx={sx(p.x)} cy={sy(p.y)} r={5} fill={mixColor(u[i])} />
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
            点的颜色 = 三个簇隶属度的混合；十字 = 模糊中心。m 越大，边界点越「混色」。
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-lg bg-chart-surface p-3 text-sm shadow-sm">
            <label className="flex items-center justify-between">
              <span className="text-zinc-600 dark:text-zinc-300">模糊指数 m</span>
              <span className="font-mono text-xs">{m.toFixed(1)}</span>
            </label>
            <input
              type="range"
              min={1.2}
              max={3}
              step={0.1}
              value={m}
              onChange={(event) => setM(Number(event.target.value))}
              className="mt-1 w-full accent-emerald-600"
              aria-label="模糊指数 m"
            />
            <div className="mt-1 flex justify-between text-[10px] text-zinc-400">
              <span>接近 1：硬分配</span>
              <span>越大：越模糊</span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-zinc-200 pt-3 text-center dark:border-zinc-700">
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">{iterations}</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">迭代</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">{softCount}</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">软点</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">{objective.toFixed(1)}</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">目标 J</div>
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            「软点」指最大隶属度小于 0.8 的点。m 接近 1 时，隶属度趋近 0/1，Fuzzy C-means 退化成硬聚类；m 增大时，点会同时以不同比例属于多个簇，颜色也跟着混合。
          </p>
        </div>
      </div>
    </div>
  );
}
