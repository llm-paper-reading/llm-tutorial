"use client";

import { useMemo, useState } from "react";

interface Pt {
  x: number;
  y: number;
}

// 两个月亮 + 均匀噪声（固定数据，参数与 scikit-learn 示例同一套生成方式）
const POINTS: Pt[] = [
  { x: 1.917, y: 0.213 }, { x: 0.504, y: -0.379 }, { x: 0.935, y: 0.322 }, { x: 0.398, y: -0.185 },
  { x: 1.93, y: 0.354 }, { x: 1.511, y: -0.267 }, { x: 2.022, y: 0.47 }, { x: -0.869, y: 0.446 },
  { x: -0.102, y: 1.069 }, { x: 0.504, y: 0.832 }, { x: 1.19, y: -0.529 }, { x: 0.845, y: 0.604 },
  { x: 0.776, y: -0.519 }, { x: 1.846, y: 0.324 }, { x: -0.602, y: 0.794 }, { x: 0.984, y: -0.481 },
  { x: 1.434, y: -0.392 }, { x: 0.13, y: 0.953 }, { x: 0.147, y: 0.062 }, { x: -0.924, y: 0.189 },
  { x: 0.9, y: -0.467 }, { x: 0.78, y: 0.703 }, { x: 0.845, y: 0.454 }, { x: 1.0, y: 0.269 },
  { x: 1.259, y: -0.468 }, { x: 1.651, y: -0.204 }, { x: 0.428, y: 0.911 }, { x: 0.47, y: -0.296 },
  { x: -1.034, y: 0.195 }, { x: -0.034, y: 0.521 }, { x: -0.383, y: 0.851 }, { x: 0.96, y: 0.329 },
  { x: 0.668, y: 0.754 }, { x: -0.437, y: 0.878 }, { x: 1.753, y: -0.053 }, { x: 0.802, y: 0.622 },
  { x: 0.157, y: -0.015 }, { x: 1.601, y: -0.239 }, { x: -0.489, y: 0.803 }, { x: -0.883, y: 0.55 },
  { x: 0.525, y: 0.917 }, { x: -0.195, y: 1.024 }, { x: -0.602, y: 0.774 }, { x: -0.631, y: 0.765 },
  { x: 1.858, y: 0.12 }, { x: 1.777, y: -0.043 }, { x: 1.223, y: -0.454 }, { x: 1.06, y: -0.497 },
  { x: 0.588, y: -0.365 }, { x: -1.021, y: 0.195 }, { x: 0.005, y: 0.244 }, { x: 0.849, y: -0.462 },
  { x: 1.271, y: -0.368 }, { x: 0.185, y: -0.13 }, { x: 0.448, y: 0.882 }, { x: 1.85, y: -0.018 },
  { x: 0.093, y: -0.015 }, { x: 1.906, y: 0.239 }, { x: 0.085, y: 0.278 }, { x: 0.137, y: 0.22 },
  { x: -0.248, y: 0.969 }, { x: -0.093, y: 0.324 }, { x: 1.521, y: -0.307 }, { x: 1.834, y: -0.126 },
  { x: -1.029, y: -0.077 }, { x: 1.712, y: -0.183 }, { x: -0.696, y: 0.657 }, { x: -0.899, y: 0.124 },
  { x: -0.523, y: 0.829 }, { x: -0.943, y: 0.383 }, { x: 0.9, y: 0.458 }, { x: 0.32, y: -0.127 },
  { x: 2.057, y: 0.494 }, { x: -0.265, y: 0.939 }, { x: 0.625, y: -0.343 }, { x: -0.021, y: 0.535 },
  { x: 0.98, y: 0.077 }, { x: 0.253, y: -0.097 }, { x: 0.347, y: -0.252 }, { x: 0.968, y: 0.12 },
  { x: 0.449, y: -0.274 }, { x: 0.151, y: 1.073 }, { x: 1.271, y: -0.413 }, { x: -0.068, y: 0.981 },
  { x: 0.678, y: 0.814 }, { x: -0.815, y: 0.62 }, { x: -0.808, y: 0.328 }, { x: 0.3, y: 0.937 },
  { x: -0.755, y: 0.584 }, { x: 1.939, y: 0.308 }, { x: 0.855, y: 0.63 }, { x: -0.816, y: 0.585 },
  { x: 0.998, y: -0.396 }, { x: 0.399, y: 0.947 }, { x: 0.308, y: 0.857 }, { x: 0.971, y: 0.013 },
  { x: 0.795, y: -0.495 }, { x: 0.041, y: 0.092 }, { x: 1.117, y: 0.223 }, { x: 0.029, y: 1.065 },
  { x: 1.712, y: 0.913 }, { x: 1.535, y: -0.158 }, { x: -0.879, y: 1.077 }, { x: 0.886, y: -0.624 },
  { x: 1.863, y: 1.146 }, { x: -0.191, y: 0.837 }, { x: -0.862, y: 0.161 }, { x: 1.557, y: 0.108 },
  { x: 0.57, y: -0.418 }, { x: 1.545, y: 0.268 }, { x: -0.316, y: 0.771 }, { x: 2.089, y: 0.341 },
  { x: 1.292, y: 1.16 }, { x: -1.034, y: 0.451 }, { x: 2.05, y: -0.418 }, { x: -0.399, y: 0.363 },
  { x: 1.244, y: 0.367 }, { x: 0.669, y: -0.536 }, { x: 1.299, y: -0.051 }, { x: -0.89, y: 1.098 },
];

const DIST: number[][] = POINTS.map((p) =>
  POINTS.map((q) => Math.hypot(p.x - q.x, p.y - q.y)),
);

const UNVISITED = -2;
const NOISE = -1;

const W = 460;
const H = 300;
const PAD = 30;
const X_MIN = -1.2;
const X_MAX = 2.2;
const Y_MIN = -0.8;
const Y_MAX = 1.3;
const X_SCALE = (W - 2 * PAD) / (X_MAX - X_MIN);
const Y_SCALE = (H - 2 * PAD) / (Y_MAX - Y_MIN);

const COLORS = ["#2563eb", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444", "#06b6d4", "#84cc16", "#f97316"];
const DEFAULT_EPS = 0.22;
const DEFAULT_MIN_PTS = 5;

const sx = (x: number) => PAD + (x - X_MIN) * X_SCALE;
const sy = (y: number) => H - PAD - (y - Y_MIN) * Y_SCALE;

interface Result {
  labels: number[];
  core: boolean[];
}

function runDbscan(eps: number, minPts: number): Result {
  const n = POINTS.length;
  const labels = new Array<number>(n).fill(UNVISITED);
  const core = new Array<boolean>(n).fill(false);
  const cache = new Array<number[] | undefined>(n);

  const neighborsOf = (i: number): number[] => {
    if (!cache[i]) {
      const list: number[] = [];
      for (let j = 0; j < n; j += 1) {
        if (DIST[i][j] <= eps) list.push(j);
      }
      cache[i] = list;
    }
    return cache[i]!;
  };

  let clusterId = -1;
  for (let i = 0; i < n; i += 1) {
    if (labels[i] !== UNVISITED) continue;
    const neighbors = neighborsOf(i);
    if (neighbors.length < minPts) {
      labels[i] = NOISE;
      continue;
    }

    clusterId += 1;
    core[i] = true;
    labels[i] = clusterId;

    const queue = neighbors.slice();
    const queued = new Set<number>(neighbors);
    for (let qi = 0; qi < queue.length; qi += 1) {
      const j = queue[qi];
      if (labels[j] === UNVISITED) {
        const nb = neighborsOf(j);
        if (nb.length >= minPts) {
          core[j] = true;
          for (const k of nb) {
            if (!queued.has(k)) {
              queued.add(k);
              queue.push(k);
            }
          }
        }
      }
      if (labels[j] === UNVISITED || labels[j] === NOISE) {
        labels[j] = clusterId;
      }
    }
  }

  return { labels, core };
}

/** DBSCAN 交互演示：拖动 eps / minPts，观察核心点、边界点与噪声如何变化。 */
export default function DBSCANViz() {
  const [eps, setEps] = useState(DEFAULT_EPS);
  const [minPts, setMinPts] = useState(DEFAULT_MIN_PTS);
  const [selected, setSelected] = useState<number | null>(null);

  const { labels, core } = useMemo(() => runDbscan(eps, minPts), [eps, minPts]);

  const clusterCount = labels.reduce((max, l) => Math.max(max, l), -1) + 1;
  const noiseCount = labels.filter((l) => l === NOISE).length;
  const coreCount = core.filter(Boolean).length;

  const selectedNeighbors = selected === null ? 0 : DIST[selected].filter((d) => d <= eps).length;
  const selectedType =
    selected === null
      ? null
      : core[selected]
        ? "核心点"
        : labels[selected] === NOISE
          ? "噪声点"
          : "边界点";

  const reset = () => {
    setEps(DEFAULT_EPS);
    setMinPts(DEFAULT_MIN_PTS);
    setSelected(null);
  };

  return (
    <div className="my-6 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,460px)_1fr]">
        <div>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            width={W}
            height={H}
            className="mx-auto h-auto max-w-full rounded-lg bg-chart-surface shadow-sm"
            onClick={() => setSelected(null)}
          >
            {[-1, 0, 1, 2].map((v) => (
              <g key={`gx-${v}`}>
                <line x1={sx(v)} y1={sy(Y_MIN)} x2={sx(v)} y2={sy(Y_MAX)} stroke="var(--chart-grid)" />
                <text x={sx(v)} y={H - 12} textAnchor="middle" fontSize={9} fill="#71717a">
                  {v}
                </text>
              </g>
            ))}
            {[-0.5, 0, 0.5, 1].map((v) => (
              <g key={`gy-${v}`}>
                <line x1={sx(X_MIN)} y1={sy(v)} x2={sx(X_MAX)} y2={sy(v)} stroke="var(--chart-grid)" />
                <text x={8} y={sy(v) + 3} textAnchor="start" fontSize={9} fill="#71717a">
                  {v}
                </text>
              </g>
            ))}

            {selected !== null && (
              <ellipse
                cx={sx(POINTS[selected].x)}
                cy={sy(POINTS[selected].y)}
                rx={eps * X_SCALE}
                ry={eps * Y_SCALE}
                fill="none"
                stroke="#10b981"
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
            )}

            {POINTS.map((p, i) => {
              const label = labels[i];
              const color = label >= 0 ? COLORS[label % COLORS.length] : "#9ca3af";
              const isNoise = label === NOISE;
              const isCore = core[i];
              return (
                <g
                  key={`p-${i}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    setSelected(i);
                  }}
                  style={{ cursor: "pointer" }}
                >
                  {isNoise ? (
                    <g stroke="#9ca3af" strokeWidth={1.6}>
                      <line x1={sx(p.x) - 3.5} y1={sy(p.y) - 3.5} x2={sx(p.x) + 3.5} y2={sy(p.y) + 3.5} />
                      <line x1={sx(p.x) - 3.5} y1={sy(p.y) + 3.5} x2={sx(p.x) + 3.5} y2={sy(p.y) - 3.5} />
                    </g>
                  ) : isCore ? (
                    <circle cx={sx(p.x)} cy={sy(p.y)} r={5} fill={color} />
                  ) : (
                    <circle
                      cx={sx(p.x)}
                      cy={sy(p.y)}
                      r={4.5}
                      fill="var(--chart-surface)"
                      stroke={color}
                      strokeWidth={2}
                    />
                  )}
                </g>
              );
            })}

            {selected !== null && (
              <circle
                cx={sx(POINTS[selected].x)}
                cy={sy(POINTS[selected].y)}
                r={9}
                fill="none"
                stroke="#059669"
                strokeWidth={2}
              />
            )}
          </svg>

          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> 核心点
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-emerald-500" /> 边界点
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="text-zinc-400">×</span> 噪声
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-lg bg-chart-surface p-3 text-sm shadow-sm">
            <label className="flex items-center justify-between">
              <span className="text-zinc-600 dark:text-zinc-300">eps</span>
              <span className="font-mono text-xs">{eps.toFixed(2)}</span>
            </label>
            <input
              type="range"
              min={0.1}
              max={0.4}
              step={0.01}
              value={eps}
              onChange={(event) => setEps(Number(event.target.value))}
              className="mt-1 w-full accent-emerald-600"
              aria-label="eps"
            />

            <label className="mt-3 flex items-center justify-between">
              <span className="text-zinc-600 dark:text-zinc-300">minPts</span>
              <span className="font-mono text-xs">{minPts}</span>
            </label>
            <input
              type="range"
              min={2}
              max={8}
              step={1}
              value={minPts}
              onChange={(event) => setMinPts(Number(event.target.value))}
              className="mt-1 w-full accent-emerald-600"
              aria-label="minPts"
            />

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-zinc-200 pt-3 text-center dark:border-zinc-700">
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">{clusterCount}</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">簇</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">{noiseCount}</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">噪声</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">{coreCount}</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">核心点</div>
              </div>
            </div>
          </div>

          <div className="min-h-16 rounded-lg border border-zinc-200 bg-chart-surface p-3 text-xs leading-relaxed text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
            {selected === null ? (
              <span className="text-zinc-400 dark:text-zinc-500">点击任意点，查看它的 ε 邻域和核心点判定。</span>
            ) : (
              <>
                <div>
                  点 <span className="font-mono">#{selected}</span>：ε 邻域内{" "}
                  <span className="font-mono">{selectedNeighbors}</span> 个点（含自身），判定为{" "}
                  <span className="font-medium text-emerald-700 dark:text-emerald-400">{selectedType}</span>。
                </div>
                <div className="mt-1 text-zinc-400 dark:text-zinc-500">
                  核心点要求邻域点数 ≥ minPts（当前 {minPts}）。
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={reset}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              重置参数
            </button>
            <p className="text-xs leading-relaxed text-zinc-400 dark:text-zinc-500">
              调大 eps 会把邻近的簇连起来；调小 eps 会让更多点变成噪声。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
