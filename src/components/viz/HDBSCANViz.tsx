"use client";

import { useMemo, useState } from "react";

interface Pt {
  x: number;
  y: number;
  /** 0 = 密集簇，1 = 稀疏簇，2 = 均匀噪声；仅用于图例说明，不参与算法 */
  kind: number;
}

interface Edge {
  a: number;
  b: number;
  w: number;
}

interface TreeNode {
  id: number;
  left: number;
  right: number;
  size: number;
  /** 该节点由两个子节点合并时的距离；叶节点为 0 */
  height: number;
  leaves: number[];
}

interface CondensedCluster {
  id: number;
  /** 当前仍留在簇内的点，随低密度点“掉落”而收缩，用于计算稳定性 */
  activeLeaves: number[];
  /** 簇诞生时的全部后代点；被选中时整簇都归入该标签 */
  allLeaves: number[];
  birth: number;
  death: number;
  stability: number;
  children: number[];
  isRoot: boolean;
}

interface Result {
  labels: number[];
  stabilities: number[];
  sizes: number[];
}

// 固定数据：一个密集小簇 + 一个稀疏大簇 + 均匀噪声。
// 用确定性 PRNG 生成，保证服务端与客户端得到同一组点。
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20240517);

/** 六个均匀分布之和的近似正态，再按目标标准差缩放。 */
function gaussian(sd: number) {
  const u = rand() + rand() + rand() + rand() + rand() + rand() - 3;
  return (u / Math.sqrt(0.5)) * sd;
}

const POINTS: Pt[] = (() => {
  const points: Pt[] = [];
  for (let i = 0; i < 48; i += 1) {
    points.push({ x: -1.7 + gaussian(0.3), y: gaussian(0.3), kind: 0 });
  }
  for (let i = 0; i < 30; i += 1) {
    points.push({ x: 1.55 + gaussian(0.72), y: 0.15 + gaussian(0.72), kind: 1 });
  }
  for (let i = 0; i < 12; i += 1) {
    points.push({ x: -3.2 + rand() * 6.6, y: -2.0 + rand() * 4.4, kind: 2 });
  }
  return points;
})();

const N = POINTS.length;

const DIST: number[][] = POINTS.map((p) =>
  POINTS.map((q) => Math.hypot(p.x - q.x, p.y - q.y)),
);

const W = 460;
const H = 300;
const PAD = 30;
const X_MIN = -3.4;
const X_MAX = 3.6;
const Y_MIN = -2.2;
const Y_MAX = 2.6;
const X_SCALE = (W - 2 * PAD) / (X_MAX - X_MIN);
const Y_SCALE = (H - 2 * PAD) / (Y_MAX - Y_MIN);

const COLORS = ["#2563eb", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444", "#06b6d4", "#84cc16", "#f97316"];
const DEFAULT_MIN_CLUSTER_SIZE = 8;
const DEFAULT_MIN_SAMPLES = 5;
const NOISE = -1;

const sx = (x: number) => PAD + (x - X_MIN) * X_SCALE;
const sy = (y: number) => H - PAD - (y - Y_MIN) * Y_SCALE;

/**
 * 本站用于交互演示的简化 HDBSCAN：
 * 核心距离 → 互达距离图 → MST → single-linkage 层次 → 压缩（condensed）树 → EOM 选簇。
 * 它保留了 HDBSCAN 的主要机制，但不追求与 scikit-learn 的数值结果逐点一致。
 */
function runHDBSCAN(minClusterSize: number, minSamples: number): Result {
  const k = Math.min(Math.max(minSamples, 1), N);

  // 1. 核心距离：到第 k 个近邻的距离（含自身）
  const core = DIST.map((row) => {
    const sorted = [...row].sort((a, b) => a - b);
    return sorted[k - 1];
  });

  // 2. 互达距离
  const mr = DIST.map((row, i) => row.map((d, j) => Math.max(core[i], core[j], d)));

  // 3. Prim 算法求互达距离图的最小生成树
  const inTree = new Array<boolean>(N).fill(false);
  const best = new Array<number>(N).fill(Infinity);
  const parent = new Array<number>(N).fill(0);
  inTree[0] = true;
  for (let j = 1; j < N; j += 1) {
    best[j] = mr[0][j];
    parent[j] = 0;
  }
  const edges: Edge[] = [];
  for (let step = 1; step < N; step += 1) {
    let u = -1;
    let bw = Infinity;
    for (let j = 0; j < N; j += 1) {
      if (!inTree[j] && best[j] < bw) {
        bw = best[j];
        u = j;
      }
    }
    if (u === -1) break;
    inTree[u] = true;
    edges.push({ a: parent[u], b: u, w: bw });
    for (let j = 0; j < N; j += 1) {
      if (!inTree[j] && mr[u][j] < best[j]) {
        best[j] = mr[u][j];
        parent[j] = u;
      }
    }
  }
  edges.sort((e1, e2) => e1.w - e2.w);

  // 4. single-linkage 层次树：按边权从小到大合并
  const nodes: TreeNode[] = [];
  for (let i = 0; i < N; i += 1) {
    nodes.push({ id: i, left: -1, right: -1, size: 1, height: 0, leaves: [i] });
  }
  const uf = Array.from({ length: 2 * N }, (_, i) => i);
  const find = (x: number): number => {
    let r = x;
    while (uf[r] !== r) r = uf[r];
    let c = x;
    while (uf[c] !== c) {
      const next = uf[c];
      uf[c] = r;
      c = next;
    }
    return r;
  };

  let root = 0;
  for (const edge of edges) {
    const ra = find(edge.a);
    const rb = find(edge.b);
    if (ra === rb) continue;
    const id = nodes.length;
    nodes.push({
      id,
      left: ra,
      right: rb,
      size: nodes[ra].size + nodes[rb].size,
      height: edge.w,
      leaves: nodes[ra].leaves.concat(nodes[rb].leaves),
    });
    uf[ra] = id;
    uf[rb] = id;
    uf[id] = id;
    root = id;
  }

  // 5. 压缩树：小于 min_cluster_size 的分支作为噪声“掉落”
  const condensed: CondensedCluster[] = [];
  const newCluster = (leaves: number[], birth: number, isRoot = false): number => {
    const id = condensed.length;
    condensed.push({
      id,
      activeLeaves: leaves.slice(),
      allLeaves: leaves.slice(),
      birth,
      death: Infinity,
      stability: 0,
      children: [],
      isRoot,
    });
    return id;
  };

  const rootCluster = newCluster(nodes[root].leaves, 0, true);

  const processNode = (nodeId: number, clusterId: number, lambdaPrev: number): void => {
    const node = nodes[nodeId];
    if (node.left === -1) return;

    const lambda = 1 / Math.max(node.height, 1e-9);
    const cluster = condensed[clusterId];
    // λ = 1 / 距离；簇的稳定性是“大小 × λ 区间”的面积
    cluster.stability += (lambda - lambdaPrev) * cluster.activeLeaves.length;

    const left = nodes[node.left];
    const right = nodes[node.right];
    const leftBig = left.size >= minClusterSize;
    const rightBig = right.size >= minClusterSize;

    if (leftBig && rightBig) {
      cluster.death = lambda;
      const c1 = newCluster(left.leaves, lambda);
      const c2 = newCluster(right.leaves, lambda);
      cluster.children = [c1, c2];
      processNode(left.id, c1, lambda);
      processNode(right.id, c2, lambda);
    } else if (leftBig || rightBig) {
      const big = leftBig ? left : right;
      cluster.activeLeaves = big.leaves.slice();
      processNode(big.id, clusterId, lambda);
    } else {
      cluster.death = lambda;
    }
  };

  processNode(root, rootCluster, 0);

  // 6. EOM：自底向上比较父簇与子簇的稳定性
  const select = (clusterId: number): { stability: number; selected: number[] } => {
    const cluster = condensed[clusterId];
    let childStability = 0;
    let childSelected: number[] = [];
    for (const child of cluster.children) {
      const r = select(child);
      childStability += r.stability;
      childSelected = childSelected.concat(r.selected);
    }
    if (
      !cluster.isRoot &&
      cluster.allLeaves.length >= minClusterSize &&
      cluster.stability > childStability
    ) {
      return { stability: cluster.stability, selected: [clusterId] };
    }
    return { stability: childStability, selected: childSelected };
  };

  const chosen = select(rootCluster).selected;
  const ordered = chosen
    .map((id) => ({ id, stability: condensed[id].stability }))
    .sort((a, b) => b.stability - a.stability);

  // 7. 被选中簇的全部后代点都归入该簇；其余为噪声
  const labels = new Array<number>(N).fill(NOISE);
  const stabilities: number[] = [];
  const sizes: number[] = [];
  ordered.forEach((item, index) => {
    for (const p of condensed[item.id].allLeaves) labels[p] = index;
    stabilities.push(item.stability);
    sizes.push(condensed[item.id].allLeaves.length);
  });

  return { labels, stabilities, sizes };
}

/** HDBSCAN 交互演示：拖动 min_cluster_size / min_samples，观察簇、噪声与稳定性。 */
export default function HDBSCANViz() {
  const [minClusterSize, setMinClusterSize] = useState(DEFAULT_MIN_CLUSTER_SIZE);
  const [minSamples, setMinSamples] = useState(DEFAULT_MIN_SAMPLES);

  const { labels, stabilities, sizes } = useMemo(
    () => runHDBSCAN(minClusterSize, minSamples),
    [minClusterSize, minSamples],
  );

  const clusterCount = stabilities.length;
  const noiseCount = labels.filter((l) => l === NOISE).length;
  const maxStability = Math.max(...stabilities, 1);
  const largestCluster = sizes.length > 0 ? Math.max(...sizes) : 0;

  const reset = () => {
    setMinClusterSize(DEFAULT_MIN_CLUSTER_SIZE);
    setMinSamples(DEFAULT_MIN_SAMPLES);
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
          >
            {[-3, -2, -1, 0, 1, 2, 3].map((v) => (
              <g key={`gx-${v}`}>
                <line x1={sx(v)} y1={sy(Y_MIN)} x2={sx(v)} y2={sy(Y_MAX)} stroke="var(--chart-grid)" />
                <text x={sx(v)} y={H - 12} textAnchor="middle" fontSize={9} fill="#71717a">
                  {v}
                </text>
              </g>
            ))}
            {[-2, -1, 0, 1, 2].map((v) => (
              <g key={`gy-${v}`}>
                <line x1={sx(X_MIN)} y1={sy(v)} x2={sx(X_MAX)} y2={sy(v)} stroke="var(--chart-grid)" />
                <text x={8} y={sy(v) + 3} textAnchor="start" fontSize={9} fill="#71717a">
                  {v}
                </text>
              </g>
            ))}

            {POINTS.map((p, i) => {
              const label = labels[i];
              if (label === NOISE) {
                return (
                  <g key={`p-${i}`} stroke="#9ca3af" strokeWidth={1.6}>
                    <line x1={sx(p.x) - 3.2} y1={sy(p.y) - 3.2} x2={sx(p.x) + 3.2} y2={sy(p.y) + 3.2} />
                    <line x1={sx(p.x) - 3.2} y1={sy(p.y) + 3.2} x2={sx(p.x) + 3.2} y2={sy(p.y) - 3.2} />
                  </g>
                );
              }
              const color = COLORS[label % COLORS.length];
              return <circle key={`p-${i}`} cx={sx(p.x)} cy={sy(p.y)} r={4} fill={color} opacity={0.9} />;
            })}
          </svg>

          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
            {Array.from({ length: clusterCount }, (_, i) => (
              <span key={`legend-${i}`} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: COLORS[i % COLORS.length] }}
                />
                C{i + 1}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5">
              <span className="text-zinc-400">×</span> 噪声
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-lg bg-chart-surface p-3 text-sm shadow-sm">
            <label className="flex items-center justify-between">
              <span className="text-zinc-600 dark:text-zinc-300">min_cluster_size</span>
              <span className="font-mono text-xs">{minClusterSize}</span>
            </label>
            <input
              type="range"
              min={2}
              max={40}
              step={1}
              value={minClusterSize}
              onChange={(event) => setMinClusterSize(Number(event.target.value))}
              className="mt-1 w-full accent-emerald-600"
              aria-label="min_cluster_size"
            />

            <label className="mt-3 flex items-center justify-between">
              <span className="text-zinc-600 dark:text-zinc-300">min_samples</span>
              <span className="font-mono text-xs">{minSamples}</span>
            </label>
            <input
              type="range"
              min={2}
              max={12}
              step={1}
              value={minSamples}
              onChange={(event) => setMinSamples(Number(event.target.value))}
              className="mt-1 w-full accent-emerald-600"
              aria-label="min_samples"
            />
            <p className="mt-1 text-[11px] leading-4 text-zinc-400 dark:text-zinc-500">
              这里把两者分开调节；scikit-learn 中 `min_samples` 含自身，默认等于 `min_cluster_size`。
            </p>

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
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">{largestCluster}</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">最大簇</div>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-chart-surface p-3 text-xs dark:border-zinc-700">
            <div className="mb-2 font-medium text-zinc-600 dark:text-zinc-300">簇稳定性（相对值）</div>
            {clusterCount === 0 ? (
              <p className="text-zinc-400 dark:text-zinc-500">当前参数下没有簇，所有点都是噪声。</p>
            ) : (
              <div className="space-y-2">
                {stabilities.map((stability, i) => {
                  const ratio = stability / maxStability;
                  return (
                    <div key={`stab-${i}`}>
                      <div className="mb-0.5 flex items-center justify-between text-zinc-500 dark:text-zinc-400">
                        <span>
                          C{i + 1} · {sizes[i]} 点
                        </span>
                        <span className="font-mono">{ratio.toFixed(2)}</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(ratio * 100, 2)}%`,
                            backgroundColor: COLORS[i % COLORS.length],
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-start gap-2">
            <button
              onClick={reset}
              className="shrink-0 whitespace-nowrap rounded-md border border-emerald-300 px-3 py-1.5 text-xs text-emerald-700 transition hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-400 dark:hover:bg-emerald-950"
            >
              重置参数
            </button>
            <p className="text-xs leading-relaxed text-zinc-400 dark:text-zinc-500">
              调大 min_cluster_size 会把小簇并入噪声；调大 min_samples 会让核心距离变大，稀疏区域更容易被判为噪声。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
