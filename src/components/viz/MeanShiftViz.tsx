"use client";

import { useEffect, useMemo, useState } from "react";

type Kernel = "flat" | "gaussian";

// 一维固定样本：左侧两个靠得较近的簇、中间一个簇、右侧一个簇，外加几个离群点。
// 这样既能看出「带宽小 → 峰多」，也能看出「带宽大 → 相邻峰合并」。
const DATA: number[] = [
  0.42,
  1.05, 1.12, 1.18, 1.21, 1.28, 1.33, 1.39, 1.45, 1.52, 1.6,
  2.05, 2.1, 2.16, 2.22, 2.3, 2.36, 2.44, 2.5,
  3.55,
  4.85, 4.95, 5.02, 5.1, 5.18, 5.24, 5.31, 5.4, 5.48, 5.55, 5.63, 5.7,
  6.55,
  7.85, 7.92, 8.0, 8.06, 8.12, 8.2, 8.26, 8.34, 8.4, 8.47, 8.55, 8.62, 8.7, 8.78,
  9.42,
];

// 种子均匀铺在数轴上，观察它们各自漂向哪个峰。
const SEEDS = [0.5, 1.2, 2.2, 3.2, 4.2, 5.2, 6.2, 7.2, 8.2, 9.2];

const W = 720;
const H = 330;
const PAD_X = 36;
const PLOT_TOP = 30;
const PLOT_BOTTOM = 200;
const BASELINE = 266;
const X_MIN = 0;
const X_MAX = 10;
const GRID_N = 320;
const COLORS = ["#059669", "#2563eb", "#d97706", "#7c3aed", "#dc2626", "#0891b2"];

const DEFAULT_H = 0.35;
const MIN_H = 0.2;
const MAX_H = 1.6;

const sx = (x: number) => PAD_X + ((x - X_MIN) / (X_MAX - X_MIN)) * (W - 2 * PAD_X);

/** 一维核密度估计：p(x) = 1/(n h) Σ K((x - x_i)/h)。 */
function kdeAt(x: number, h: number, kernel: Kernel): number {
  let sum = 0;
  for (const xi of DATA) {
    const u = (x - xi) / h;
    if (kernel === "flat") {
      if (Math.abs(u) <= 1) sum += 0.5;
    } else {
      sum += Math.exp(-0.5 * u * u) / Math.sqrt(2 * Math.PI);
    }
  }
  return sum / (DATA.length * h);
}

function shiftOnce(x: number, h: number, kernel: Kernel): number {
  let num = 0;
  let den = 0;
  for (const xi of DATA) {
    const u = (x - xi) / h;
    if (kernel === "flat") {
      if (Math.abs(u) <= 1) {
        num += xi;
        den += 1;
      }
    } else {
      const w = Math.exp(-0.5 * u * u);
      num += w * xi;
      den += w;
    }
  }
  return den > 0 ? num / den : x;
}

/** 从一个种子出发反复执行 x ← x + m(x)，返回完整轨迹。 */
function meanShiftPath(start: number, h: number, kernel: Kernel): number[] {
  const path = [start];
  let x = start;
  for (let i = 0; i < 80; i += 1) {
    const next = shiftOnce(x, h, kernel);
    path.push(next);
    if (Math.abs(next - x) < 1e-4) break;
    x = next;
  }
  return path;
}

/** 把收敛到几乎同一点的结果合并成一个峰。 */
function uniqueModes(paths: number[][]): number[] {
  const ends = paths.map((p) => p[p.length - 1]).sort((a, b) => a - b);
  const modes: number[] = [];
  for (const end of ends) {
    if (modes.length === 0 || Math.abs(end - modes[modes.length - 1]) > 0.12) {
      modes.push(end);
    }
  }
  return modes;
}

/** Mean Shift 交互演示：拖动带宽，看核密度曲线、峰的数量和种子轨迹如何变化。 */
export default function MeanShiftViz() {
  const [h, setH] = useState(DEFAULT_H);
  const [kernel, setKernel] = useState<Kernel>("gaussian");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const paths = useMemo(
    () => SEEDS.map((seed) => meanShiftPath(seed, h, kernel)),
    [h, kernel],
  );
  const maxStep = useMemo(
    () => Math.max(...paths.map((p) => p.length - 1), 0),
    [paths],
  );

  useEffect(() => {
    setStep(0);
    setPlaying(false);
  }, [h, kernel]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setStep((current) => {
        if (current >= maxStep) {
          setPlaying(false);
          return current;
        }
        return current + 1;
      });
    }, 360);
    return () => clearInterval(timer);
  }, [playing, maxStep]);

  const curve = useMemo(() => {
    const samples: { x: number; d: number }[] = [];
    for (let i = 0; i <= GRID_N; i += 1) {
      const x = X_MIN + ((X_MAX - X_MIN) * i) / GRID_N;
      samples.push({ x, d: kdeAt(x, h, kernel) });
    }
    return samples;
  }, [h, kernel]);

  const maxDensity = useMemo(
    () => Math.max(...curve.map((p) => p.d), 1e-9),
    [curve],
  );

  const modeList = useMemo(() => uniqueModes(paths), [paths]);
  const majorModes = useMemo(
    () => modeList.filter((m) => kdeAt(m, h, kernel) >= 0.12 * maxDensity),
    [modeList, h, kernel, maxDensity],
  );

  const colorOfMode = (x: number) => {
    if (majorModes.length === 0) return COLORS[0];
    let best = 0;
    let bestD = Infinity;
    majorModes.forEach((m, i) => {
      const d = Math.abs(m - x);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    return COLORS[best % COLORS.length];
  };

  const dToY = (d: number) =>
    PLOT_BOTTOM - (d / maxDensity) * (PLOT_BOTTOM - PLOT_TOP);

  const curvePath = curve
    .map((p, i) => `${i === 0 ? "M" : "L"}${sx(p.x).toFixed(2)},${dToY(p.d).toFixed(2)}`)
    .join(" ");

  const reset = () => {
    setH(DEFAULT_H);
    setKernel("gaussian");
    setStep(0);
    setPlaying(false);
  };

  const runToEnd = () => {
    setPlaying(false);
    setStep(maxStep);
  };

  return (
    <div className="my-6 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_210px]">
        <div>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            width={W}
            height={H}
            className="mx-auto h-auto max-w-full rounded-lg bg-chart-surface shadow-sm"
            role="img"
            aria-label="一维 Mean Shift 演示：核密度曲线、密度峰与种子点的漂移轨迹"
          >
            {[0, 2, 4, 6, 8, 10].map((v) => (
              <g key={`gx-${v}`}>
                <line
                  x1={sx(v)}
                  y1={PLOT_TOP}
                  x2={sx(v)}
                  y2={BASELINE + 14}
                  stroke="var(--chart-grid)"
                />
                <text x={sx(v)} y={H - 10} textAnchor="middle" fontSize={10} fill="#71717a">
                  {v}
                </text>
              </g>
            ))}

            <line
              x1={sx(X_MIN)}
              y1={BASELINE}
              x2={sx(X_MAX)}
              y2={BASELINE}
              stroke="#a1a1aa"
              strokeWidth={1}
            />
            <text x={PAD_X} y={PLOT_TOP - 10} fontSize={10} fill="#71717a">
              密度 p(x)
            </text>

            <path d={curvePath} fill="none" stroke="#0f766e" strokeWidth={2} opacity={0.9} />

            {/* 样本点：在基线上画短刻线 */}
            {DATA.map((x, i) => (
              <line
                key={`d-${i}`}
                x1={sx(x)}
                y1={BASELINE - 5}
                x2={sx(x)}
                y2={BASELINE + 5}
                stroke="#a1a1aa"
                strokeWidth={1.4}
              />
            ))}
            <text x={sx(X_MAX)} y={BASELINE + 22} textAnchor="end" fontSize={9} fill="#a1a1aa">
              样本点
            </text>

            {/* 轨迹：完整路径淡色，已走过的步数加深 */}
            {paths.map((path, i) => {
              const color = colorOfMode(path[path.length - 1]);
              const visible = path.slice(0, Math.min(step + 1, path.length));
              const full = path
                .map((x, j) => `${j === 0 ? "M" : "L"}${sx(x).toFixed(2)},${BASELINE}`)
                .join(" ");
              const walked = visible
                .map((x, j) => `${j === 0 ? "M" : "L"}${sx(x).toFixed(2)},${BASELINE}`)
                .join(" ");
              return (
                <g key={`path-${i}`}>
                  <path d={full} fill="none" stroke={color} strokeWidth={1} opacity={0.16} />
                  <path d={walked} fill="none" stroke={color} strokeWidth={1.6} opacity={0.55} />
                  {visible.slice(0, -1).map((x, j) => (
                    <circle
                      key={`dot-${i}-${j}`}
                      cx={sx(x)}
                      cy={BASELINE}
                      r={1.6}
                      fill={color}
                      opacity={0.45}
                    />
                  ))}
                  <circle
                    cx={sx(visible[visible.length - 1])}
                    cy={BASELINE}
                    r={4.6}
                    fill={color}
                    stroke="var(--chart-surface)"
                    strokeWidth={1.5}
                  />
                </g>
              );
            })}

            {/* 密度峰 */}
            {majorModes.map((m, i) => (
              <g key={`mode-${i}`}>
                <line
                  x1={sx(m)}
                  y1={dToY(kdeAt(m, h, kernel))}
                  x2={sx(m)}
                  y2={BASELINE - 8}
                  stroke={COLORS[i % COLORS.length]}
                  strokeWidth={1.2}
                  strokeDasharray="3 3"
                  opacity={0.6}
                />
                <path
                  d={`M${sx(m) - 5},${BASELINE - 9} L${sx(m) + 5},${BASELINE - 9} L${sx(m)},${BASELINE - 18} Z`}
                  fill={COLORS[i % COLORS.length]}
                />
              </g>
            ))}
          </svg>

          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> 种子当前位置
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-emerald-600/50" /> 漂移轨迹
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="text-emerald-600">▲</span> 密度峰（收敛点）
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="text-zinc-400">│</span> 样本
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-lg bg-chart-surface p-3 text-sm shadow-sm">
            <div className="mb-1 text-zinc-600 dark:text-zinc-300">核函数</div>
            <div className="flex gap-2">
              <button
                onClick={() => setKernel("gaussian")}
                className={`rounded-md px-3 py-1.5 text-xs transition ${
                  kernel === "gaussian"
                    ? "bg-emerald-600 text-white"
                    : "border border-zinc-300 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
              >
                高斯核
              </button>
              <button
                onClick={() => setKernel("flat")}
                className={`rounded-md px-3 py-1.5 text-xs transition ${
                  kernel === "flat"
                    ? "bg-emerald-600 text-white"
                    : "border border-zinc-300 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
              >
                扁平核
              </button>
            </div>

            <label className="mt-3 flex items-center justify-between">
              <span className="text-zinc-600 dark:text-zinc-300">带宽 h</span>
              <span className="font-mono text-xs">{h.toFixed(2)}</span>
            </label>
            <input
              type="range"
              min={MIN_H}
              max={MAX_H}
              step={0.05}
              value={h}
              onChange={(event) => setH(Number(event.target.value))}
              className="mt-1 w-full accent-emerald-600"
              aria-label="带宽 h"
            />
            <div className="mt-1 flex justify-between text-[10px] text-zinc-400">
              <span>小：峰多、碎片化</span>
              <span>大：峰少、易合并</span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-zinc-200 pt-3 text-center dark:border-zinc-700">
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">
                  {majorModes.length}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">密度峰</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">
                  {step}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">已迭代步数</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-zinc-800 dark:text-zinc-100">
                  {SEEDS.length}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">种子点</div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                if (step >= maxStep) setStep(0);
                setPlaying((p) => !p);
              }}
              className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs text-white transition hover:bg-emerald-700"
            >
              {playing ? "暂停" : "自动漂移"}
            </button>
            <button
              onClick={() => {
                setPlaying(false);
                setStep((s) => Math.min(s + 1, maxStep));
              }}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              下一步
            </button>
            <button
              onClick={runToEnd}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              跑到收敛
            </button>
            <button
              onClick={reset}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              重置
            </button>
          </div>

          <div className="min-h-16 rounded-lg border border-zinc-200 bg-chart-surface p-3 text-xs leading-relaxed text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
            {majorModes.length <= 1 ? (
              <span>
                当前带宽把大部分样本看成一整团，只有一个峰；继续调小 h 才能分辨更细的结构。
              </span>
            ) : (
              <span>
                当前 h = <span className="font-mono">{h.toFixed(2)}</span> 找到{" "}
                <span className="font-mono">{majorModes.length}</span> 个峰。每个种子沿密度梯度上坡，最终停在离它最近的峰；调大 h 会把相邻峰「抹平」成一个。
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
