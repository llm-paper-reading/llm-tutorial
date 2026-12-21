"use client";

import { useMemo, useState } from "react";

interface Pt {
  x: number;
  y: number;
}

// A 组（左下）、C 组（上方）、B 组（右下），外加三个“桥点”，用来展示 single linkage 的链式效应
const POINTS: Pt[] = [
  { x: 0.6, y: 0.8 }, { x: 0.8, y: 1.2 }, { x: 1.0, y: 0.7 }, { x: 1.2, y: 1.1 }, { x: 1.4, y: 0.9 },
  { x: 1.9, y: 1.0 }, { x: 2.4, y: 1.1 }, { x: 2.9, y: 1.0 },
  { x: 2.2, y: 2.8 }, { x: 2.4, y: 3.2 }, { x: 2.6, y: 2.9 }, { x: 2.8, y: 3.3 }, { x: 2.5, y: 2.6 },
  { x: 3.8, y: 0.8 }, { x: 4.0, y: 1.2 }, { x: 4.2, y: 0.9 }, { x: 4.4, y: 1.3 }, { x: 4.1, y: 0.6 },
];

type Linkage = "single" | "complete" | "average" | "ward";

const LINKAGES: { key: Linkage; label: string }[] = [
  { key: "single", label: "single" },
  { key: "complete", label: "complete" },
  { key: "average", label: "average" },
  { key: "ward", label: "Ward" },
];

const COLORS = ["#2563eb", "#d97706", "#059669", "#7c3aed", "#e11d48", "#0891b2"];
const W = 440;
const H = 340;
const PAD = 32;
const X_MIN = 0;
const X_MAX = 5;
const Y_MIN = 0;
const Y_MAX = 4;

const sx = (x: number) => PAD + ((x - X_MIN) / (X_MAX - X_MIN)) * (W - 2 * PAD);
const sy = (y: number) => H - PAD - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * (H - 2 * PAD);

const DIST: number[][] = POINTS.map((p) => POINTS.map((q) => Math.hypot(p.x - q.x, p.y - q.y)));

interface Merge {
  height: number;
  leftRep: number;
  rightRep: number;
}

function centroid(members: number[]): Pt {
  let x = 0;
  let y = 0;
  for (const i of members) {
    x += POINTS[i].x;
    y += POINTS[i].y;
  }
  return { x: x / members.length, y: y / members.length };
}

function linkageDistance(a: number[], b: number[], linkage: Linkage): number {
  if (linkage === "ward") {
    const ma = centroid(a);
    const mb = centroid(b);
    const d2 = (ma.x - mb.x) ** 2 + (ma.y - mb.y) ** 2;
    return Math.sqrt((a.length * b.length) / (a.length + b.length) * d2);
  }

  let min = Infinity;
  let max = -Infinity;
  let sum = 0;
  for (const i of a) {
    for (const j of b) {
      const d = DIST[i][j];
      if (d < min) min = d;
      if (d > max) max = d;
      sum += d;
    }
  }
  if (linkage === "single") return min;
  if (linkage === "complete") return max;
  return sum / (a.length * b.length);
}

function buildMerges(linkage: Linkage): Merge[] {
  let clusters = POINTS.map((_, i) => ({ members: [i], rep: i }));
  const merges: Merge[] = [];

  while (clusters.length > 1) {
    let bestI = 0;
    let bestJ = 1;
    let best = Infinity;
    for (let i = 0; i < clusters.length; i += 1) {
      for (let j = i + 1; j < clusters.length; j += 1) {
        const d = linkageDistance(clusters[i].members, clusters[j].members, linkage);
        if (d < best) {
          best = d;
          bestI = i;
          bestJ = j;
        }
      }
    }
    const left = clusters[bestI];
    const right = clusters[bestJ];
    merges.push({ height: best, leftRep: left.rep, rightRep: right.rep });
    const merged = { members: [...left.members, ...right.members], rep: left.rep };
    clusters = clusters.filter((_, idx) => idx !== bestI && idx !== bestJ);
    clusters.push(merged);
  }

  return merges;
}

function labelsAtCut(merges: Merge[], cut: number): number[] {
  const parent = POINTS.map((_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  const union = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[ra] = rb;
  };

  for (const m of merges) {
    if (m.height <= cut) union(m.leftRep, m.rightRep);
  }

  const idMap = new Map<number, number>();
  return POINTS.map((_, i) => {
    const root = find(i);
    if (!idMap.has(root)) idMap.set(root, idMap.size);
    return idMap.get(root)!;
  });
}

/** 层次聚类演示：切换 linkage，滑动切树高度，观察二维点如何被分成不同的簇。 */
export default function HierarchyViz() {
  const [linkage, setLinkage] = useState<Linkage>("average");
  const [cut, setCut] = useState(1.5);

  const merges = useMemo(() => buildMerges(linkage), [linkage]);
  const maxHeight = merges.length ? merges[merges.length - 1].height : 0;
  const effectiveCut = Math.min(cut, maxHeight);
  const labels = useMemo(() => labelsAtCut(merges, effectiveCut), [merges, effectiveCut]);
  const clusterCount = new Set(labels).size;

  return (
    <div className="my-6 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,440px)_1fr]">
        <div>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            width={W}
            height={H}
            className="mx-auto h-auto max-w-full rounded-lg bg-chart-surface shadow-sm"
          >
            {[1, 2, 3, 4].map((v) => (
              <g key={`gx-${v}`}>
                <line x1={sx(v)} y1={sy(Y_MIN)} x2={sx(v)} y2={sy(Y_MAX)} stroke="var(--chart-grid)" />
                <text x={sx(v)} y={H - 14} textAnchor="middle" fontSize={9} fill="#71717a">
                  {v}
                </text>
              </g>
            ))}
            {[1, 2, 3].map((v) => (
              <g key={`gy-${v}`}>
                <line x1={sx(X_MIN)} y1={sy(v)} x2={sx(X_MAX)} y2={sy(v)} stroke="var(--chart-grid)" />
                <text x={8} y={sy(v) + 3} fontSize={9} fill="#71717a">
                  {v}
                </text>
              </g>
            ))}

            {POINTS.map((p, i) => (
              <circle
                key={`p-${i}`}
                cx={sx(p.x)}
                cy={sy(p.y)}
                r={5.5}
                fill={COLORS[labels[i] % COLORS.length]}
              />
            ))}
          </svg>

          <div className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
            点的颜色 = 当前切树高度下的簇；桥点会被 single linkage 串起来。
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-lg bg-chart-surface p-3 text-sm shadow-sm">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">linkage</div>
            <div className="mt-1 grid grid-cols-4 gap-1">
              {LINKAGES.map((item) => (
                <button
                  key={item.key}
                  onClick={() => setLinkage(item.key)}
                  className={`rounded-md px-2 py-1.5 text-xs font-medium transition ${
                    linkage === item.key
                      ? "bg-emerald-600 text-white"
                      : "border border-zinc-300 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <label className="mt-4 flex items-center justify-between">
              <span className="text-zinc-600 dark:text-zinc-300">切树高度 h</span>
              <span className="font-mono text-xs">{effectiveCut.toFixed(2)}</span>
            </label>
            <input
              type="range"
              min={0}
              max={maxHeight}
              step={0.01}
              value={effectiveCut}
              onChange={(event) => setCut(Number(event.target.value))}
              className="mt-1 w-full accent-emerald-600"
              aria-label="切树高度"
            />

            <div className="mt-1 flex items-center gap-2 text-[10px] text-zinc-400">
              <span>0</span>
              <div className="relative h-2 flex-1 rounded bg-zinc-200 dark:bg-zinc-700">
                {merges.map((m, idx) => (
                  <span
                    key={`tick-${idx}`}
                    className="absolute top-0 h-2 w-px bg-zinc-400 dark:bg-zinc-500"
                    style={{ left: `${(m.height / maxHeight) * 100}%` }}
                  />
                ))}
                <span
                  className="absolute -top-1 h-4 w-0.5 bg-emerald-600"
                  style={{ left: `${(effectiveCut / maxHeight) * 100}%` }}
                />
              </div>
              <span>{maxHeight.toFixed(1)}</span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-zinc-200 pt-3 text-center dark:border-zinc-700">
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">{clusterCount}</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">簇数</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">{merges.length}</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">合并次数</div>
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            调低 h 会切出更多小簇，调高 h 会把相邻的簇合并。single 只看最近的一对点，容易被桥点「链」在一起；complete、average 和 Ward 更偏好紧凑的簇。
          </p>
        </div>
      </div>
    </div>
  );
}
