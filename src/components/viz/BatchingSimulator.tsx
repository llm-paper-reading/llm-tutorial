"use client";

import { useEffect, useState } from "react";

type Strategy = "static" | "dynamic" | "continuous";

type Block = {
  id: string;
  color: string;
  arrive: number;
  start: number;
  end: number;
  complete: number;
};

type StrategyData = {
  label: string;
  badge: string;
  description: string;
  batchStarts: number[];
  batchNotes?: string[];
  blocks: Block[];
};

const REQUEST_COLORS: Record<string, string> = {
  R1: "#4ade80",
  R2: "#60a5fa",
  R3: "#f472b6",
  R4: "#fb923c",
  R5: "#a78bfa",
  R6: "#fbbf24",
  R7: "#34d399",
  R8: "#818cf8",
};

const STRATEGIES: Record<Strategy, StrategyData> = {
  static: {
    label: "Static",
    badge: "batch size = 3",
    description:
      "先收集满 3 个请求再开始处理；同一批中的所有请求都必须等最慢的那个完成。",
    batchStarts: [7, 15],
    batchNotes: [
      "Batch 1（t=7）：R1、R2、R3——等待第 3 个请求到达；整批等到 R2 在 t=15 结束。",
      "Batch 2（t=15）：R4、R5、R6——整批等到 R4 在 t=20 结束。",
    ],
    blocks: [
      { id: "R1", color: REQUEST_COLORS.R1, arrive: 0, start: 7, end: 10, complete: 15 },
      { id: "R2", color: REQUEST_COLORS.R2, arrive: 1, start: 7, end: 15, complete: 15 },
      { id: "R3", color: REQUEST_COLORS.R3, arrive: 7, start: 7, end: 9, complete: 15 },
      { id: "R4", color: REQUEST_COLORS.R4, arrive: 8, start: 15, end: 20, complete: 20 },
      { id: "R5", color: REQUEST_COLORS.R5, arrive: 9, start: 15, end: 17, complete: 20 },
      { id: "R6", color: REQUEST_COLORS.R6, arrive: 10, start: 15, end: 19, complete: 20 },
    ],
  },
  dynamic: {
    label: "Dynamic",
    badge: "time window = 4 units, max size = 3",
    description:
      "当一批达到 3 个请求，或者经过 4 个时间单位的等待窗口时发车，以先发生者为准。",
    batchStarts: [4, 12, 17],
    batchNotes: [
      "Batch 1（t=4）：R1、R2——等待窗口先到期，批未满即发车；整批等到 R2 在 t=12 结束。",
      "Batch 2（t=12）：R3、R4、R5——批满 3 个请求；整批等到 R4 在 t=17 结束。",
      "Batch 3（t=17）：R6——下一个窗口到期；R6 在 t=21 完成。",
    ],
    blocks: [
      { id: "R1", color: REQUEST_COLORS.R1, arrive: 0, start: 4, end: 7, complete: 12 },
      { id: "R2", color: REQUEST_COLORS.R2, arrive: 1, start: 4, end: 12, complete: 12 },
      { id: "R3", color: REQUEST_COLORS.R3, arrive: 7, start: 12, end: 14, complete: 17 },
      { id: "R4", color: REQUEST_COLORS.R4, arrive: 8, start: 12, end: 17, complete: 17 },
      { id: "R5", color: REQUEST_COLORS.R5, arrive: 9, start: 12, end: 14, complete: 17 },
      { id: "R6", color: REQUEST_COLORS.R6, arrive: 10, start: 17, end: 21, complete: 21 },
    ],
  },
  continuous: {
    label: "Continuous",
    badge: "token-level scheduling",
    description:
      "系统把所有活跃序列放在一起，为每个序列各生成下一个 token；某个序列输出最后一个 token（END）后，队列中的下一个请求立即填补该位置。",
    batchStarts: [],
    blocks: [],
  },
};

const CONTINUOUS_SLOTS: { label: string; cells: { requestId: string; color: string; isEnd: boolean }[] }[] = [
  {
    label: "Slot 1",
    cells: [
      { requestId: "R1", color: REQUEST_COLORS.R1, isEnd: false },
      { requestId: "R1", color: REQUEST_COLORS.R1, isEnd: false },
      { requestId: "R1", color: REQUEST_COLORS.R1, isEnd: true },
      { requestId: "R4", color: REQUEST_COLORS.R4, isEnd: false },
      { requestId: "R4", color: REQUEST_COLORS.R4, isEnd: false },
      { requestId: "R4", color: REQUEST_COLORS.R4, isEnd: false },
      { requestId: "R4", color: REQUEST_COLORS.R4, isEnd: false },
      { requestId: "R4", color: REQUEST_COLORS.R4, isEnd: true },
      { requestId: "R7", color: REQUEST_COLORS.R7, isEnd: false },
      { requestId: "R7", color: REQUEST_COLORS.R7, isEnd: true },
    ],
  },
  {
    label: "Slot 2",
    cells: [
      { requestId: "R2", color: REQUEST_COLORS.R2, isEnd: false },
      { requestId: "R2", color: REQUEST_COLORS.R2, isEnd: false },
      { requestId: "R2", color: REQUEST_COLORS.R2, isEnd: false },
      { requestId: "R2", color: REQUEST_COLORS.R2, isEnd: false },
      { requestId: "R2", color: REQUEST_COLORS.R2, isEnd: false },
      { requestId: "R2", color: REQUEST_COLORS.R2, isEnd: true },
      { requestId: "R5", color: REQUEST_COLORS.R5, isEnd: false },
      { requestId: "R5", color: REQUEST_COLORS.R5, isEnd: false },
      { requestId: "R5", color: REQUEST_COLORS.R5, isEnd: false },
      { requestId: "R5", color: REQUEST_COLORS.R5, isEnd: true },
    ],
  },
  {
    label: "Slot 3",
    cells: [
      { requestId: "R3", color: REQUEST_COLORS.R3, isEnd: false },
      { requestId: "R3", color: REQUEST_COLORS.R3, isEnd: true },
      { requestId: "R6", color: REQUEST_COLORS.R6, isEnd: false },
      { requestId: "R6", color: REQUEST_COLORS.R6, isEnd: false },
      { requestId: "R6", color: REQUEST_COLORS.R6, isEnd: false },
      { requestId: "R6", color: REQUEST_COLORS.R6, isEnd: true },
      { requestId: "R8", color: REQUEST_COLORS.R8, isEnd: false },
      { requestId: "R8", color: REQUEST_COLORS.R8, isEnd: false },
      { requestId: "R8", color: REQUEST_COLORS.R8, isEnd: false },
      { requestId: "R8", color: REQUEST_COLORS.R8, isEnd: true },
    ],
  },
];

const COMPARISON_ROWS = [
  { feature: "什么时候开始处理", static: "攒满固定 batch size", dynamic: "攒满 batch 或等待窗口到期", continuous: "有请求到达且 GPU 槽位可用" },
  { feature: "短请求会被同批最慢请求拖住吗", static: "会，等最慢结束", dynamic: "会，等最慢结束", continuous: "不会，完成即释放槽位" },
  { feature: "batch 之间 GPU 会空闲吗", static: "常常会", dynamic: "可能会", continuous: "尽量不空闲" },
  { feature: "延迟", static: "高", dynamic: "中", continuous: "低" },
  { feature: "吞吐", static: "低–中", dynamic: "中", continuous: "高" },
];

function pct(value: number) {
  return `${(value / 22) * 100}%`;
}

function widthPct(start: number, end: number) {
  return `${(Math.max(0, end - start) / 22) * 100}%`;
}

export default function BatchingSimulator() {
  const [strategy, setStrategy] = useState<Strategy>("static");
  const [time, setTime] = useState(0);
  const [tokenStep, setTokenStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const isContinuous = strategy === "continuous";
  const data = STRATEGIES[strategy];
  const finished = isContinuous ? tokenStep >= 10 : time >= 22;

  useEffect(() => {
    if (!playing) return;
    let id: number;
    if (isContinuous) {
      id = window.setInterval(() => {
        setTokenStep((step) => {
          if (step >= 10) {
            setPlaying(false);
            return 10;
          }
          return step + 1;
        });
      }, 580);
    } else {
      id = window.setInterval(() => {
        setTime((current) => {
          const next = current + 0.15;
          if (next >= 22) {
            setPlaying(false);
            return 22;
          }
          return next;
        });
      }, 80);
    }
    return () => window.clearInterval(id);
  }, [isContinuous, playing]);

  const selectStrategy = (next: Strategy) => {
    setPlaying(false);
    setStrategy(next);
    setTime(0);
    setTokenStep(0);
  };

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (isContinuous) {
      if (tokenStep >= 10) setTokenStep(0);
    } else if (time >= 22) {
      setTime(0);
    }
    setPlaying(true);
  };

  const reset = () => {
    setPlaying(false);
    setTime(0);
    setTokenStep(0);
  };

  const q = data.blocks.length;
  const L = q > 0 ? 32 * q + (q - 1) * 6 : 0;
  const I = L + 32;

  return (
    <div className="my-6 rounded-[4px] border border-[#e5e9ef] bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="rounded-t-[6px] bg-[#f2f3f3] px-6 py-6 dark:bg-zinc-900">
        <div className="text-[20px] font-normal leading-[28px] text-[#020c13] dark:text-zinc-100">
          Batching 策略模拟器
        </div>
        <div className="mt-[6px] text-[14px] leading-[20px] text-[#353d42] dark:text-zinc-400">
          观察每种策略如何调度请求并利用 GPU 容量
        </div>
      </div>

      <div className="p-6">
        <div className="mb-4 flex overflow-hidden rounded-[4px] border border-[#e5e9ef] dark:border-zinc-700">
          {(Object.keys(STRATEGIES) as Strategy[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => selectStrategy(key)}
              className={`flex-1 cursor-pointer border-r border-[#e5e9ef] px-3 py-2 text-[14px] font-medium transition last:border-r-0 ${
                strategy === key
                  ? "bg-[#637bff] text-white"
                  : "bg-[#f8f8f8] text-[#676d71] hover:bg-[#f1f5f9] hover:text-[#353d42]"
              }`}
            >
              {STRATEGIES[key].label}
            </button>
          ))}
        </div>

        <div className="mb-5 flex flex-wrap items-start gap-2 text-[14px] leading-[1.6] text-[#353d42] dark:text-zinc-300">
          <span className="mt-0.5 inline-block shrink-0 whitespace-nowrap rounded-[4px] border border-[#e1e6fb] bg-[#f0f2fd] px-2 py-0.5 text-xs font-normal text-[#637bff]">
            {data.badge}
          </span>
          <span>{data.description}</span>
        </div>

        {isContinuous ? (
          <div className="mb-4 flex select-none flex-col gap-1 overflow-x-auto">
            <div className="flex min-w-[400px] gap-1">
              <div className="w-11 shrink-0" />
              {Array.from({ length: 10 }, (_, i) => (
                <div
                  key={i}
                  className={`flex-1 pb-1 pt-0.5 text-center font-mono text-[10px] font-normal transition-colors ${
                    i < tokenStep ? "text-[#353d42]" : "text-[#676d71]"
                  }`}
                >
                  T{i + 1}
                </div>
              ))}
            </div>
            {CONTINUOUS_SLOTS.map((slot) => (
              <div key={slot.label} className="flex min-w-[400px] gap-1">
                <div className="flex w-11 shrink-0 items-center font-mono text-[11px] font-normal text-[#676d71]">
                  {slot.label}
                </div>
                {slot.cells.map((cell, i) => {
                  const revealed = i < tokenStep;
                  if (!revealed) {
                    return (
                      <div
                        key={i}
                        className="flex h-11 min-w-0 flex-1 items-center justify-center overflow-hidden rounded-[4px] border border-[#e5e9ef] bg-[#f8f8f8] font-mono text-[10px] opacity-40 dark:border-zinc-700 dark:bg-zinc-800"
                      />
                    );
                  }
                  if (cell.isEnd) {
                    return (
                      <div
                        key={i}
                        className="flex h-11 min-w-0 flex-1 items-center justify-center overflow-hidden rounded-[4px] bg-[#ef4444] font-mono text-[9px] tracking-[0.03em] text-white"
                      >
                        END
                      </div>
                    );
                  }
                  return (
                    <div
                      key={i}
                      className="flex h-11 min-w-0 flex-1 items-center justify-center overflow-hidden rounded-[4px] font-mono text-[10px] font-normal text-black/50 opacity-[0.88]"
                      style={{ background: cell.color }}
                    >
                      {cell.requestId}
                    </div>
                  );
                })}
              </div>
            ))}
            <div className="mb-3.5 mt-4 rounded-[4px] border border-[#d4dae4] bg-[#fffbeb] px-3 py-2 text-[13px] leading-[1.55] text-[#353d42] dark:border-zinc-700 dark:bg-amber-950/30 dark:text-zinc-300">
              说明：本演示聚焦 decode 调度；在真实系统中，prefill 与 decode 的处理方式不同，新请求可能需要先完成 prefill 才能加入活跃的 decode batch。
            </div>
          </div>
        ) : (
          <div className="mb-4 select-none overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="relative min-w-[540px]" style={{ height: I }}>
              <div className="absolute left-0 top-0 w-11">
                {data.blocks.map((block, index) => (
                  <div
                    key={block.id}
                    className="absolute flex w-11 items-center font-mono text-[11px] font-normal"
                    style={{ top: 38 * index, height: 32, color: block.color }}
                  >
                    {block.id}
                  </div>
                ))}
              </div>

              <div className="absolute bottom-0 right-0" style={{ left: 44, height: I }}>
                {data.batchStarts.map((start, index) => {
                  const next = data.batchStarts[index + 1] ?? 22;
                  if (time < start) return null;
                  return (
                    <div
                      key={`band-${start}`}
                      className="pointer-events-none absolute top-0 rounded-[2px]"
                      style={{
                        left: pct(start),
                        width: widthPct(start, Math.min(time, next)),
                        height: L,
                        background:
                          index % 2 === 0
                            ? "rgba(239, 246, 255, 0.55)"
                            : "rgba(240, 253, 244, 0.55)",
                      }}
                    />
                  );
                })}

                {data.blocks.map((block, index) => {
                  const rowTop = 38 * index + 6;
                  const arrived = time >= block.arrive;
                  const waitEnd = Math.min(time, block.start);
                  const runEnd = Math.min(time, block.end);
                  const completeEnd = Math.min(time, block.complete);
                  const complete = time >= block.complete;
                  return (
                    <div key={block.id}>
                      {arrived ? (
                        <div
                          className="absolute z-[3] h-2 w-2 -translate-x-1/2 rounded-full"
                          style={{ left: pct(block.arrive), top: rowTop + 6, background: block.color }}
                        />
                      ) : null}
                      {arrived && waitEnd > block.arrive ? (
                        <div
                          className="absolute z-[1] h-5 rounded-[2px] bg-[#e5e9ef]"
                          style={{
                            left: pct(block.arrive),
                            width: widthPct(block.arrive, waitEnd),
                            top: rowTop,
                          }}
                        />
                      ) : null}
                      {time >= block.start && runEnd > block.start ? (
                        <div
                          className="absolute z-[2] h-5 overflow-hidden rounded-[2px] opacity-85"
                          style={{
                            left: pct(block.start),
                            width: widthPct(block.start, runEnd),
                            top: rowTop,
                            background: block.color,
                          }}
                        />
                      ) : null}
                      {block.end < block.complete && completeEnd > block.end ? (
                        <div
                          className="absolute z-[1] h-5 rounded-[2px] border-2 border-dashed border-[#676d71] opacity-55"
                          style={{
                            left: pct(block.end),
                            width: widthPct(block.end, completeEnd),
                            top: rowTop,
                          }}
                        />
                      ) : null}
                      {complete ? (
                        <div
                          className="absolute z-[5] -translate-x-1/2 text-[11px] font-normal leading-none"
                          style={{ left: pct(block.complete), top: rowTop + 2, color: block.color }}
                        >
                          ✓
                        </div>
                      ) : null}
                    </div>
                  );
                })}

                {data.batchStarts.map((start) =>
                  time >= start ? (
                    <div
                      key={`marker-${start}`}
                      className="pointer-events-none absolute top-0 z-[1] w-px bg-[#637bff] opacity-70"
                      style={{ left: pct(start), height: L }}
                    />
                  ) : null,
                )}

                {time > 0 ? (
                  <div
                    className="pointer-events-none absolute top-0 z-[6] w-[2px] rounded-[1px] bg-[#ef4444] opacity-75"
                    style={{ left: pct(time), height: L + 4 }}
                  />
                ) : null}

                <div className="absolute left-0 right-0 h-5" style={{ top: L + 8 }}>
                  <div className="absolute left-0 right-0 top-0 h-px bg-[#e5e9ef]" />
                  {Array.from({ length: 12 }, (_, i) => i * 2).map((tick) => (
                    <div
                      key={tick}
                      className="absolute top-0"
                      style={{
                        left: pct(tick),
                        transform:
                          tick === 0
                            ? "translateX(0)"
                            : tick === 22
                              ? "translateX(-100%)"
                              : "translateX(-50%)",
                      }}
                    >
                      <div className="mx-auto h-1 w-px bg-[#676d71]" />
                      <div className="mt-0.5 text-center font-mono text-[9px] tabular-nums text-[#676d71]">
                        {tick}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {!isContinuous && data.batchNotes ? (
          <div className="mb-[0.875rem] flex flex-col gap-1">
            {data.batchNotes.map((note, index) => (
              <div key={index} className="flex items-baseline gap-2 text-[13px] leading-[1.5] text-[#353d42] dark:text-zinc-300">
                <span className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#e5e9ef] font-mono text-[11px] font-normal text-[#353d42]">
                  {index + 1}
                </span>
                <span>{note}</span>
              </div>
            ))}
          </div>
        ) : null}

        <div className="mb-[0.875rem] flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={togglePlay}
              className="cursor-pointer rounded-[4px] border border-[#637bff] bg-[#637bff] px-[14px] py-[6px] text-[13px] font-medium text-white transition hover:bg-[#1d4ed8]"
            >
              {playing ? "⏸ 暂停" : finished ? "↺ 重播" : "▶ 播放"}
            </button>
            <button
              type="button"
              onClick={reset}
              className="cursor-pointer rounded-[4px] border border-[#d4dae4] bg-[#f8f8f8] px-[14px] py-[6px] text-[13px] font-medium text-[#353d42] transition hover:bg-[#f1f5f9]"
            >
              重置
            </button>
          </div>
          <div className="min-w-20 font-mono text-[13px] text-[#676d71]">
            {isContinuous ? `T${tokenStep} / T10` : `t = ${time.toFixed(1)}`}
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-x-4 gap-y-1.5">
          {isContinuous ? (
            <>
              <div className="flex items-center gap-[0.35rem] text-xs text-[#676d71]">
                <div className="flex shrink-0 gap-[2px]">
                  {["R1", "R2", "R3", "R4", "R5", "R6", "R7", "R8"].map((id) => (
                    <div
                      key={id}
                      className="h-3 w-[18px] shrink-0 rounded-[2px]"
                      style={{ background: REQUEST_COLORS[id] }}
                    />
                  ))}
                </div>
                <span>已生成 token</span>
              </div>
              <div className="flex items-center gap-[0.35rem] text-xs text-[#676d71]">
                <div className="h-3 w-[18px] shrink-0 rounded-[2px] bg-[#ef4444]" />
                <span>END：最后一个 token，下一拍由下一个请求立即补位</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-[0.35rem] text-xs text-[#676d71]">
                <div className="h-3 w-[18px] shrink-0 rounded-[2px] bg-[#e5e7eb]" />
                <span>等待组批</span>
              </div>
              <div className="flex items-center gap-[0.35rem] text-xs text-[#676d71]">
                <div className="flex shrink-0 gap-[2px]">
                  {["R1", "R2", "R3", "R4", "R5", "R6"].map((id) => (
                    <div
                      key={id}
                      className="h-3 w-[18px] shrink-0 rounded-[2px]"
                      style={{ background: REQUEST_COLORS[id] }}
                    />
                  ))}
                </div>
                <span>处理中</span>
              </div>
              <div className="flex items-center gap-[0.35rem] text-xs text-[#676d71]">
                <div className="h-3 w-[18px] shrink-0 rounded-[2px] border-2 border-dashed border-[#676d71] opacity-55" />
                <span>已完成，但被同批慢请求拖住</span>
              </div>
              <div className="flex items-center gap-[0.35rem] text-xs text-[#676d71]">
                <span className="text-xs leading-none text-[#16a34a]">✓</span>
                <span>结果已返回</span>
              </div>
            </>
          )}
        </div>

        <div className="overflow-hidden rounded-[4px] border border-[#e5e9ef] text-[13px] dark:border-zinc-700">
          <div className="grid grid-cols-[1.6fr_1fr_1fr_1fr] border-b border-[#f1f5f9] bg-[#f8f8f8] dark:border-zinc-800 dark:bg-zinc-900">
            <div className="border-r border-[#f1f5f9] px-3.5 py-2 text-[11px] uppercase tracking-[0.04em] text-[#676d71] dark:border-zinc-800 dark:text-zinc-400" />
            {["Static", "Dynamic", "Continuous"].map((label) => (
              <div
                key={label}
                className="border-r border-[#f1f5f9] px-3 py-2 text-center text-[11px] uppercase tracking-[0.04em] text-[#676d71] last:border-r-0 dark:border-zinc-800 dark:text-zinc-400"
              >
                {label}
              </div>
            ))}
          </div>
          {COMPARISON_ROWS.map((row) => (
            <div
              key={row.feature}
              className="grid grid-cols-[1.6fr_1fr_1fr_1fr] border-b border-[#f1f5f9] last:border-b-0 dark:border-zinc-800"
            >
              <div className="border-r border-[#f1f5f9] px-3.5 py-2 text-xs font-normal text-[#353d42] dark:border-zinc-800 dark:text-zinc-300">
                {row.feature}
              </div>
              <div className="border-r border-[#f1f5f9] px-3 py-2 text-[13px] text-[#676d71] dark:border-zinc-800 dark:text-zinc-400">
                {row.static}
              </div>
              <div className="border-r border-[#f1f5f9] px-3 py-2 text-[13px] text-[#676d71] dark:border-zinc-800 dark:text-zinc-400">
                {row.dynamic}
              </div>
              <div className="px-3 py-2 text-[13px] text-[#676d71] dark:text-zinc-400">
                {row.continuous}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
