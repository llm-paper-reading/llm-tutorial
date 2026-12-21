"use client";

import { useMemo, useState } from "react";

interface Pt {
  x: number;
  y: number;
}

// 两个同心圆 + 固定扰动（数据写死，保证每次演示与滑块结果一致）
const POINTS: Pt[] = [
  { x: 0.908, y: 0.0 }, { x: 0.892, y: 0.149 }, { x: 0.776, y: 0.245 },
  { x: 0.817, y: 0.389 }, { x: 0.813, y: 0.574 }, { x: 0.576, y: 0.543 },
  { x: 0.563, y: 0.778 }, { x: 0.38, y: 0.825 }, { x: 0.276, y: 0.809 },
  { x: 0.182, y: 1.024 }, { x: -0.014, y: 0.953 }, { x: -0.136, y: 0.805 },
  { x: -0.282, y: 0.86 }, { x: -0.403, y: 0.849 }, { x: -0.521, y: 0.718 },
  { x: -0.684, y: 0.656 }, { x: -0.703, y: 0.555 }, { x: -0.838, y: 0.441 },
  { x: -0.933, y: 0.363 }, { x: -0.836, y: 0.166 }, { x: -0.913, y: 0.05 },
  { x: -0.858, y: -0.13 }, { x: -0.874, y: -0.248 }, { x: -0.725, y: -0.377 },
  { x: -0.693, y: -0.508 }, { x: -0.63, y: -0.623 }, { x: -0.623, y: -0.734 },
  { x: -0.459, y: -0.866 }, { x: -0.251, y: -0.767 }, { x: -0.129, y: -0.834 },
  { x: -0.043, y: -0.944 }, { x: 0.108, y: -0.753 }, { x: 0.244, y: -0.833 },
  { x: 0.386, y: -0.805 }, { x: 0.606, y: -0.78 }, { x: 0.654, y: -0.687 },
  { x: 0.709, y: -0.516 }, { x: 0.789, y: -0.376 }, { x: 0.834, y: -0.287 },
  { x: 0.994, y: -0.161 }, { x: 2.141, y: -0.018 }, { x: 2.238, y: 0.269 },
  { x: 2.136, y: 0.564 }, { x: 1.947, y: 0.766 }, { x: 2.009, y: 1.094 },
  { x: 1.891, y: 1.311 }, { x: 1.601, y: 1.502 }, { x: 1.405, y: 1.668 },
  { x: 1.129, y: 1.875 }, { x: 0.882, y: 1.941 }, { x: 0.705, y: 2.165 },
  { x: 0.377, y: 2.129 }, { x: 0.153, y: 2.191 }, { x: -0.18, y: 2.137 },
  { x: -0.404, y: 2.118 }, { x: -0.676, y: 2.0 }, { x: -0.92, y: 2.095 },
  { x: -1.186, y: 1.84 }, { x: -1.386, y: 1.795 }, { x: -1.542, y: 1.571 },
  { x: -1.733, y: 1.275 }, { x: -1.889, y: 1.083 }, { x: -2.012, y: 0.789 },
  { x: -2.154, y: 0.451 }, { x: -2.152, y: 0.308 }, { x: -2.179, y: 0.027 },
  { x: -2.086, y: -0.272 }, { x: -2.071, y: -0.554 }, { x: -2.156, y: -0.845 },
  { x: -1.891, y: -1.029 }, { x: -1.702, y: -1.274 }, { x: -1.605, y: -1.539 },
  { x: -1.501, y: -1.74 }, { x: -1.127, y: -1.77 }, { x: -0.929, y: -1.978 },
  { x: -0.709, y: -2.036 }, { x: -0.379, y: -2.042 }, { x: -0.18, y: -2.244 },
  { x: 0.181, y: -2.191 }, { x: 0.422, y: -2.164 }, { x: 0.667, y: -2.041 },
  { x: 0.926, y: -2.031 }, { x: 1.154, y: -1.828 }, { x: 1.327, y: -1.742 },
  { x: 1.514, y: -1.488 }, { x: 1.72, y: -1.231 }, { x: 1.961, y: -1.189 },
  { x: 2.026, y: -0.763 }, { x: 2.13, y: -0.627 }, { x: 2.184, y: -0.242 },
];

const N = POINTS.length;
const W = 420;
const H = 340;
const PAD = 28;
const GAMMA = 2.0;
const DEFAULT_NEIGHBORS = 8;
const COLORS = ["#2563eb", "#f59e0b"];

const DIST: number[][] = POINTS.map((p) =>
  POINTS.map((q) => Math.hypot(p.x - q.x, p.y - q.y)),
);

interface Projection {
  x: (value: number) => number;
  y: (value: number) => number;
  scale: number;
}

/** 等比例投影，保证同心圆不会被拉成椭圆。 */
function makeProjection(min: number, max: number): Projection {
  const scale = Math.min((W - 2 * PAD) / (max - min), (H - 2 * PAD) / (max - min));
  const ox = (W - (max - min) * scale) / 2;
  const oy = (H - (max - min) * scale) / 2;
  return {
    x: (value) => ox + (value - min) * scale,
    y: (value) => H - oy - (value - min) * scale,
    scale,
  };
}

const ORIGINAL_PROJ = makeProjection(-2.6, 2.6);
const EMBED_PROJ = makeProjection(-1.12, 1.12);

interface Graph {
  S: number[][];
  edges: Array<[number, number]>;
}

interface Embedding {
  coords: Pt[];
  labels: number[];
  innerCluster: 0 | 1;
  counts: [number, number];
}

function buildGraph(k: number): Graph {
  const Wmat = Array.from({ length: N }, () => new Array<number>(N).fill(0));
  const edgeSet = new Set<string>();

  for (let i = 0; i < N; i += 1) {
    const order = Array.from({ length: N }, (_, j) => j)
      .filter((j) => j !== i)
      .sort((a, b) => DIST[i][a] - DIST[i][b]);
    for (const j of order.slice(0, k)) {
      const weight = Math.exp(-GAMMA * DIST[i][j] * DIST[i][j]);
      Wmat[i][j] = Math.max(Wmat[i][j], weight);
      Wmat[j][i] = Math.max(Wmat[j][i], weight);
      const a = Math.min(i, j);
      const b = Math.max(i, j);
      edgeSet.add(`${a}-${b}`);
    }
  }

  const degree = Wmat.map((row) => row.reduce((sum, value) => sum + value, 0));
  const S = Wmat.map((row, i) =>
    row.map(
      (value, j) =>
        value /
        Math.sqrt(Math.max(degree[i], 1e-12) * Math.max(degree[j], 1e-12)),
    ),
  );

  return {
    S,
    edges: [...edgeSet].map((key) => key.split("-").map(Number) as [number, number]),
  };
}

/** 幂迭代求 S 的主特征向量；通过正交化依次得到第 1、2 个特征向量。 */
function powerEigen(S: number[][], orthogonalTo: number[][]): number[] {
  const n = S.length;
  const orthonormalize = (w: number[]) => {
    for (const u of orthogonalTo) {
      let dot = 0;
      for (let i = 0; i < n; i += 1) dot += w[i] * u[i];
      for (let i = 0; i < n; i += 1) w[i] -= dot * u[i];
    }
  };

  let v = Array.from({ length: n }, (_, i) => Math.sin(i * 12.9898 + 78.233));
  orthonormalize(v);
  let norm = Math.sqrt(v.reduce((sum, value) => sum + value * value, 0)) || 1;
  v = v.map((value) => value / norm);

  for (let iter = 0; iter < 800; iter += 1) {
    const next = new Array<number>(n).fill(0);
    for (let i = 0; i < n; i += 1) {
      let sum = 0;
      const row = S[i];
      for (let j = 0; j < n; j += 1) sum += row[j] * v[j];
      next[i] = sum;
    }
    orthonormalize(next);
    norm = Math.sqrt(next.reduce((sum, value) => sum + value * value, 0)) || 1;
    for (let i = 0; i < n; i += 1) next[i] /= norm;

    let dot = 0;
    for (let i = 0; i < n; i += 1) dot += next[i] * v[i];
    v = next;
    if (dot > 1 - 1e-9) break;
  }

  // 特征向量符号任意，固定成「绝对值最大的分量为正」，避免画面翻转。
  let maxIndex = 0;
  for (let i = 1; i < n; i += 1) {
    if (Math.abs(v[i]) > Math.abs(v[maxIndex])) maxIndex = i;
  }
  if (v[maxIndex] < 0) v = v.map((value) => -value);
  return v;
}

function spectralEmbedding(graph: Graph): Embedding {
  const u1 = powerEigen(graph.S, []);
  const u2 = powerEigen(graph.S, [u1]);

  const coords = POINTS.map((_, i) => {
    const norm = Math.hypot(u1[i], u2[i]) || 1;
    return { x: u1[i] / norm, y: u2[i] / norm };
  });

  // 用行归一化后的嵌入做 2-means；初值固定为 x 最小与最大的两个点。
  let minX = 0;
  let maxX = 0;
  coords.forEach((point, i) => {
    if (point.x < coords[minX].x) minX = i;
    if (point.x > coords[maxX].x) maxX = i;
  });
  let centers: Pt[] = [{ ...coords[minX] }, { ...coords[maxX] }];
  let labels = new Array<number>(N).fill(0);

  for (let iter = 0; iter < 30; iter += 1) {
    labels = coords.map((point) => {
      const d0 = Math.hypot(point.x - centers[0].x, point.y - centers[0].y);
      const d1 = Math.hypot(point.x - centers[1].x, point.y - centers[1].y);
      return d0 <= d1 ? 0 : 1;
    });
    const next = [0, 1].map((cluster) => {
      let sx = 0;
      let sy = 0;
      let count = 0;
      labels.forEach((label, i) => {
        if (label === cluster) {
          sx += coords[i].x;
          sy += coords[i].y;
          count += 1;
        }
      });
      return count > 0 ? { x: sx / count, y: sy / count } : centers[cluster];
    });
    const shift =
      Math.hypot(next[0].x - centers[0].x, next[0].y - centers[0].y) +
      Math.hypot(next[1].x - centers[1].x, next[1].y - centers[1].y);
    centers = next;
    if (shift < 1e-10) break;
  }

  // 按平均半径稳定颜色：偏内圈的簇始终是蓝色。
  const meanRadius = [0, 1].map((cluster) => {
    let sum = 0;
    let count = 0;
    labels.forEach((label, i) => {
      if (label === cluster) {
        sum += Math.hypot(POINTS[i].x, POINTS[i].y);
        count += 1;
      }
    });
    return count > 0 ? sum / count : Number.POSITIVE_INFINITY;
  });
  const innerCluster: 0 | 1 = meanRadius[0] <= meanRadius[1] ? 0 : 1;
  const counts: [number, number] = [
    labels.filter((label) => label === 0).length,
    labels.filter((label) => label === 1).length,
  ];

  return { coords, labels, innerCluster, counts };
}

/** 谱聚类交互演示：切换原始空间 / 谱嵌入，调 n_neighbors 看切图结果。 */
export default function SpectralViz() {
  const [neighbors, setNeighbors] = useState(DEFAULT_NEIGHBORS);
  const [view, setView] = useState<"space" | "embedding">("space");

  const { graph, embedding } = useMemo(() => {
    const built = buildGraph(neighbors);
    return { graph: built, embedding: spectralEmbedding(built) };
  }, [neighbors]);

  const projection = view === "space" ? ORIGINAL_PROJ : EMBED_PROJ;
  const shownEdges = view === "space" ? graph.edges.filter((_, i) => i % 2 === 0) : [];

  const reset = () => {
    setNeighbors(DEFAULT_NEIGHBORS);
    setView("space");
  };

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
            aria-label={view === "space" ? "原始空间的同心圆数据与相似度图" : "行归一化后的谱嵌入"}
          >
            {[-2, 0, 2].map((value) =>
              view === "space" ? (
                <g key={`gx-${value}`}>
                  <line
                    x1={ORIGINAL_PROJ.x(value)}
                    y1={ORIGINAL_PROJ.y(-2.6)}
                    x2={ORIGINAL_PROJ.x(value)}
                    y2={ORIGINAL_PROJ.y(2.6)}
                    stroke="var(--chart-grid)"
                  />
                  <line
                    x1={ORIGINAL_PROJ.x(-2.6)}
                    y1={ORIGINAL_PROJ.y(value)}
                    x2={ORIGINAL_PROJ.x(2.6)}
                    y2={ORIGINAL_PROJ.y(value)}
                    stroke="var(--chart-grid)"
                  />
                </g>
              ) : (
                <g key={`ge-${value}`}>
                  <line
                    x1={EMBED_PROJ.x(value)}
                    y1={EMBED_PROJ.y(-1.12)}
                    x2={EMBED_PROJ.x(value)}
                    y2={EMBED_PROJ.y(1.12)}
                    stroke="var(--chart-grid)"
                  />
                  <line
                    x1={EMBED_PROJ.x(-1.12)}
                    y1={EMBED_PROJ.y(value)}
                    x2={EMBED_PROJ.x(1.12)}
                    y2={EMBED_PROJ.y(value)}
                    stroke="var(--chart-grid)"
                  />
                </g>
              ),
            )}

            {view === "embedding" && (
              <circle
                cx={EMBED_PROJ.x(0)}
                cy={EMBED_PROJ.y(0)}
                r={EMBED_PROJ.scale}
                fill="none"
                stroke="#a1a1aa"
                strokeDasharray="4 4"
                strokeOpacity={0.7}
              />
            )}

            {shownEdges.map(([a, b]) => (
              <line
                key={`edge-${a}-${b}`}
                x1={ORIGINAL_PROJ.x(POINTS[a].x)}
                y1={ORIGINAL_PROJ.y(POINTS[a].y)}
                x2={ORIGINAL_PROJ.x(POINTS[b].x)}
                y2={ORIGINAL_PROJ.y(POINTS[b].y)}
                stroke="#a1a1aa"
                strokeOpacity={0.22}
                strokeWidth={0.8}
              />
            ))}

            {POINTS.map((point, i) => {
              const color =
                embedding.labels[i] === embedding.innerCluster ? COLORS[0] : COLORS[1];
              const px = view === "space" ? ORIGINAL_PROJ.x(point.x) : EMBED_PROJ.x(embedding.coords[i].x);
              const py = view === "space" ? ORIGINAL_PROJ.y(point.y) : EMBED_PROJ.y(embedding.coords[i].y);
              return <circle key={`point-${i}`} cx={px} cy={py} r={4} fill={color} />;
            })}

            {view === "embedding" && (
              <>
                <text x={W - 18} y={EMBED_PROJ.y(0) - 8} textAnchor="end" fontSize={11} fill="#71717a">
                  u₁
                </text>
                <text x={EMBED_PROJ.x(0) + 8} y={18} fontSize={11} fill="#71717a">
                  u₂
                </text>
              </>
            )}
          </svg>

          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[0] }} /> 簇 A（偏内圈）
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[1] }} /> 簇 B（偏外圈）
            </span>
            {view === "space" && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-px w-4 bg-zinc-400" /> 相似度图的部分边
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-lg bg-chart-surface p-3 text-sm shadow-sm">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setView("space")}
                aria-pressed={view === "space"}
                className={
                  view === "space"
                    ? "flex-1 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white"
                    : "flex-1 rounded-md border border-zinc-300 px-3 py-1.5 text-xs text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }
              >
                原始空间
              </button>
              <button
                type="button"
                onClick={() => setView("embedding")}
                aria-pressed={view === "embedding"}
                className={
                  view === "embedding"
                    ? "flex-1 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white"
                    : "flex-1 rounded-md border border-zinc-300 px-3 py-1.5 text-xs text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }
              >
                谱嵌入
              </button>
            </div>

            <label className="mt-4 flex items-center justify-between">
              <span className="text-zinc-600 dark:text-zinc-300">n_neighbors</span>
              <span className="font-mono text-xs">{neighbors}</span>
            </label>
            <input
              type="range"
              min={3}
              max={15}
              step={1}
              value={neighbors}
              onChange={(event) => setNeighbors(Number(event.target.value))}
              className="mt-1 w-full accent-emerald-600"
              aria-label="n_neighbors"
            />

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-zinc-200 pt-3 text-center dark:border-zinc-700">
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">
                  {graph.edges.length}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">边数</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold" style={{ color: COLORS[0] }}>
                  {embedding.counts[embedding.innerCluster]}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">簇 A</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold" style={{ color: COLORS[1] }}>
                  {embedding.counts[1 - embedding.innerCluster]}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">簇 B</div>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-chart-surface p-3 text-xs leading-relaxed text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
            {view === "space" ? (
              <>
                原始坐标里的两个同心圆。每个点只连到最近的{" "}
                <span className="font-mono">{neighbors}</span>{" "}
                个邻居，边上权重随距离按高斯核衰减；颜色来自谱嵌入上的 K-means。
              </>
            ) : (
              <>
                把前两个特征向量按行归一化后得到的{" "}
                <span className="font-mono">(u₁, u₂)</span>。所有点落在单位圆上，两个簇收缩成彼此分开的两团点，
                再用 K-means 切开就很容易。
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={reset}
              className="shrink-0 whitespace-nowrap rounded-md border border-zinc-300 px-3 py-1.5 text-xs text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              重置
            </button>
            <p className="text-xs leading-relaxed text-zinc-400 dark:text-zinc-500">
              调大 n_neighbors 会让内外圈之间出现多余边；调到 15 左右可以观察谱方法如何被「桥」破坏。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
