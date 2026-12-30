"use client";

import { useState, useMemo } from "react";
import Slider from "./Slider";

const W = 440;
const H = 300;
const PAD = 36;

const X_MIN = 0;
const X_MAX = 1;

// 真实规律:一条平滑曲线
const trueFn = (x: number) => 0.5 + 0.35 * Math.sin(2 * Math.PI * x);

// 确定性伪随机(按 学习器索引 + 点索引 生成),避免渲染期调用 Math.random 导致水合不一致。
// 返回 [-1, 1] 附近的可复现「噪声」。
function noise(seed: number) {
  const s = Math.sin(seed * 12.9898) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
}

const sx = (x: number) => PAD + ((x - X_MIN) / (X_MAX - X_MIN)) * (W - 2 * PAD);
const sy = (y: number) => H - PAD - y * (H - 2 * PAD); // y ∈ [0,1]

const NPTS = 200; // 平均曲线的采样点数
const SPLITS = 6; // 每棵「树」的切分次数；7 个叶子，画出来是粗阶梯

type Tree = {
  splits: number[];
  values: number[];
};

const clamp01 = (y: number) => Math.max(0.02, Math.min(0.98, y));

// 生成一棵「回归树」：随机阈值把 [0,1] 切成若干段，每段输出一个常数。
// 这正是回归树的预测形态——分段常数，而不是平滑曲线。
function makeTree(seed: number): Tree {
  const splits = Array.from({ length: SPLITS }, (_, j) =>
    0.1 + 0.8 * (0.5 + 0.5 * noise(seed * 997 + j * 31 + 5))
  ).sort((a, b) => a - b);

  const values = Array.from({ length: SPLITS + 1 }, (_, j) => {
    const left = j === 0 ? 0 : splits[j - 1];
    const right = j === SPLITS ? 1 : splits[j];
    const eps = noise(seed * 2003 + j * 19 + 11) * 0.26;
    return clamp01(trueFn((left + right) / 2) + eps);
  });

  return { splits, values };
}

function predict(tree: Tree, x: number) {
  const leaf = tree.splits.findIndex((threshold) => x < threshold);
  return tree.values[leaf === -1 ? tree.values.length - 1 : leaf];
}

// 回归树的折线：区间内水平，跨过阈值时竖直跳变。
function stepPath(tree: Tree) {
  let d = `M ${sx(0)},${sy(tree.values[0])}`;
  tree.splits.forEach((threshold, i) => {
    d += ` H ${sx(threshold)} V ${sy(tree.values[i + 1])}`;
  });
  return `${d} H ${sx(1)}`;
}

// 多棵树平均后也是一条阶梯；用密集采样近似它的跳变位置。
function sampledStepPath(xs: number[], ys: number[]) {
  let d = `M ${sx(xs[0])},${sy(ys[0])}`;
  for (let i = 1; i < xs.length; i++) {
    d += ` H ${sx(xs[i])} V ${sy(ys[i])}`;
  }
  return d;
}

/**
 * 集成学习浏览器:每棵「树」是对真实曲线的一个带噪声的粗糙估计(高方差)。
 * 把 N 棵树的预测平均,方差被抵消,平均曲线越来越贴近真实 —— 这就是 bagging/随机森林的核心。
 */
export default function EnsembleExplorer() {
  const [n, setN] = useState(1);

  const { treePaths, avgPath, avgErr } = useMemo(() => {
    const xs = Array.from({ length: NPTS }, (_, i) => X_MIN + (i / (NPTS - 1)) * (X_MAX - X_MIN));

    // 每棵树都有自己的随机阈值与叶子常数：都是分段常数预测（回归树）。
    const trees = Array.from({ length: n }, (_, t) => makeTree(t));

    // 平均预测
    const avg = xs.map(
      (x) => trees.reduce((sum, tree) => sum + predict(tree, x), 0) / n
    );

    // 平均曲线与真实曲线的均方根误差
    const err = Math.sqrt(
      xs.reduce((sum, x, i) => sum + (avg[i] - trueFn(x)) ** 2, 0) / NPTS
    );

    // 最多画 12 条细灰线,避免太乱
    const shown = trees.slice(0, 12);
    const treePaths = shown.map((tree) => stepPath(tree));
    return {
      treePaths,
      // N=1 时平均线就是第一棵树本身；N>1 用密集采样画出平均后的阶梯
      avgPath: n === 1 ? treePaths[0] : sampledStepPath(xs, avg),
      avgErr: err,
    };
  }, [n]);

  const truePath =
    "M" +
    Array.from({ length: NPTS }, (_, i) => {
      const x = X_MIN + (i / (NPTS - 1)) * (X_MAX - X_MIN);
      return `${sx(x)},${sy(trueFn(x))}`;
    }).join(" L");

  return (
    <div className="my-6 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="grid gap-4 sm:grid-cols-[440px_1fr]">
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mx-auto h-auto max-w-full rounded-lg bg-chart-surface shadow-sm">
          {/* 单棵树:细灰线(高方差) */}
          {treePaths.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="var(--chart-muted)" strokeWidth={1} opacity={0.35} />
          ))}
          {/* 真实曲线:橙虚线 */}
          <path d={truePath} fill="none" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 3" />
          {/* 集成平均:粗绿线 */}
          <path d={avgPath} fill="none" stroke="#059669" strokeWidth={2.75} />
        </svg>

        <div className="flex flex-col justify-center gap-3">
          <Slider label="树的数量 N" value={n} min={1} max={100} step={1} onChange={setN} decimals={0} />
          <div className="rounded-lg bg-chart-surface p-3 text-sm shadow-sm">
            <div className="mb-2 flex flex-col gap-1 text-xs">
              <span className="flex items-center gap-1"><span className="inline-block h-0.5 w-4 bg-zinc-400" />单棵树(高方差)</span>
              <span className="flex items-center gap-1"><span className="inline-block h-0.5 w-4" style={{ background: "#f59e0b" }} />真实规律</span>
              <span className="flex items-center gap-1"><span className="inline-block h-1 w-4" style={{ background: "#059669" }} />集成平均</span>
            </div>
            <div className="text-center">
              <div className="text-xs text-zinc-500 dark:text-zinc-400">平均曲线 vs 真实的误差</div>
              <div className="font-mono text-2xl font-bold text-emerald-700">{avgErr.toFixed(4)}</div>
              <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {n === 1 ? "只有 1 棵树:抖动剧烈" : avgErr < 0.03 ? "误差很小 —— 众树成林,方差被抹平!" : "增大 N,平均曲线更平滑"}
              </div>
            </div>
          </div>
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            每棵树都是粗糙、带噪声的估计(高方差),但它们的<span className="font-semibold text-emerald-600">平均</span>会抵消随机误差,逼近真实规律。这就是随机森林「众树成林」的威力。
          </p>
        </div>
      </div>
    </div>
  );
}
