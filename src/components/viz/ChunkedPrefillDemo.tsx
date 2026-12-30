"use client";

import { useMemo, useState } from "react";

type Mode = "whole" | "chunked";
type RowId = "A" | "B" | "C";

type Column =
  | { phase: "prefillAB"; width: number }
  | { phase: "decodeAB"; width: number }
  | { phase: "wholePrefill"; size: number; width: number }
  | { phase: "prefill"; size: number; width: number }
  | { phase: "morePrefill"; width: number }
  | { phase: "decode"; width: number }
  | { phase: "moreDecode"; width: number };

const PROMPT_OPTIONS = [8000, 20000, 32000];
const CHUNK_OPTIONS = [2000, 4000, 8000];
const ROWS: RowId[] = ["A", "B", "C"];

function formatTokens(tokens: number): string {
  if (tokens >= 1000) {
    const n = tokens / 1000;
    return `${Number.isInteger(n) ? n : n.toFixed(1)}K`;
  }
  return String(tokens);
}

function cellClass(kind: "prefill" | "decode" | "stall" | "ellipsis") {
  const base =
    "flex min-h-[50px] flex-col items-center justify-center rounded-[0.4rem] border px-[0.4rem] py-[0.3rem] text-center leading-[1.2]";
  if (kind === "prefill")
    return `${base} border-[#c4b5fd] bg-[#ede9fe] text-[#5b21b6]`;
  if (kind === "decode")
    return `${base} border-[#86efac] bg-[#dcfce7] text-[#166534]`;
  if (kind === "stall")
    return `${base} border-dashed border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]`;
  return `${base} border-[#86efac] bg-white text-[#166534] text-base font-bold tracking-[0.05em] opacity-65`;
}

function EmptyCell() {
  return <div className="min-h-[50px] rounded-[0.4rem]" />;
}

function ContentCell({
  kind,
  title,
  sub,
}: {
  kind: "prefill" | "decode" | "stall";
  title: string;
  sub?: string;
}) {
  return (
    <div className={cellClass(kind)}>
      <strong className="text-[0.72rem] font-bold">{title}</strong>
      {sub ? <span className="mt-[0.1rem] text-[0.62rem] font-normal">{sub}</span> : null}
    </div>
  );
}

function EllipsisCell({ kind }: { kind: "prefill" | "decode" }) {
  const border =
    kind === "prefill" ? "border-[#c4b5fd]" : "border-[#86efac]";
  const color = kind === "prefill" ? "text-[#5b21b6]" : "text-[#166534]";
  return (
    <div
      className={`flex min-h-[50px] items-center justify-center rounded-[0.4rem] border bg-white text-base font-bold tracking-[0.05em] opacity-65 ${border} ${color}`}
    >
      …
    </div>
  );
}

export default function ChunkedPrefillDemo() {
  const [mode, setMode] = useState<Mode>("whole");
  const [promptLen, setPromptLen] = useState(32000);
  const [chunkSize, setChunkSize] = useState(2000);

  const chunks = useMemo(() => {
    const result: number[] = [];
    let remaining = promptLen;
    while (remaining > 0) {
      const take = Math.min(chunkSize, remaining);
      result.push(take);
      remaining -= take;
    }
    return result;
  }, [chunkSize, promptLen]);

  const columns = useMemo<Column[]>(() => {
    const result: Column[] = [
      { phase: "prefillAB", width: 96 },
      { phase: "decodeAB", width: 78 },
    ];

    if (mode === "whole") {
      result.push({ phase: "wholePrefill", size: promptLen, width: 172 });
    } else {
      const hasMore = chunks.length > 5;
      const visible = hasMore ? chunks.slice(0, 4) : chunks;
      visible.forEach((size) => result.push({ phase: "prefill", size, width: 96 }));
      if (hasMore) result.push({ phase: "morePrefill", width: 46 });
    }

    for (let i = 0; i < 3; i++) result.push({ phase: "decode", width: 78 });
    result.push({ phase: "moreDecode", width: 46 });
    return result;
  }, [chunks, mode, promptLen]);

  const gridTemplateColumns = `92px ${columns.map((c) => `${c.width}px`).join(" ")}`;

  const renderCell = (row: RowId, col: Column, key: number) => {
    const isC = row === "C";
    const title = (kind: "prefill" | "decode" | "stall", text: string, sub?: string) => (
      <ContentCell key={key} kind={kind} title={text} sub={sub} />
    );

    switch (col.phase) {
      case "prefillAB":
        return isC ? <EmptyCell key={key} /> : title("prefill", "Prefill");
      case "decodeAB":
        return isC ? <EmptyCell key={key} /> : title("decode", "Decode");
      case "wholePrefill":
        return isC ? (
          title("prefill", "Prefill", `${formatTokens(col.size)} tokens`)
        ) : (
          title("stall", "Stalled", "decode 暂停")
        );
      case "prefill":
        return isC ? (
          title("prefill", "Prefill", formatTokens(col.size))
        ) : (
          title("decode", "Decode")
        );
      case "morePrefill":
        return isC ? <EllipsisCell kind="prefill" key={key} /> : <EllipsisCell kind="decode" key={key} />;
      case "decode":
        return title("decode", "Decode");
      case "moreDecode":
        return <EllipsisCell kind="decode" key={key} />;
    }
  };

  return (
    <div className="my-6 overflow-hidden rounded-lg border border-[#bbf7d0] bg-white dark:border-zinc-700 dark:bg-zinc-950">
      <div className="bg-[linear-gradient(90deg,#eef2ff,#eff6ff)] px-6 py-5 dark:bg-zinc-900">
        <div className="text-[1.125rem] font-semibold tracking-[-0.025em] text-[#111827] dark:text-zinc-100">
          Chunked Prefill 调度模拟器
        </div>
        <div className="mt-1 text-[0.8125rem] leading-[1.5] text-[#4b5563] dark:text-zinc-400">
          A、B 正在 decode 时，C 带着长 prompt 到达；观察调度器如何把 C 的 prefill 放进同一条 GPU 时间线。
        </div>
      </div>

      <div className="px-6 pb-6 pt-5">
        <div className="mb-[0.85rem] flex flex-wrap items-end gap-x-4 gap-y-3">
          <div className="mr-auto flex gap-2">
            {(["whole", "chunked"] as Mode[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setMode(key)}
                className={`cursor-pointer rounded-full border px-[0.9rem] py-[0.4rem] text-[0.8125rem] transition ${
                  mode === key
                    ? "border-[#1e40af] bg-[#eff6ff] font-semibold text-[#1e40af]"
                    : "border-[#e5e7eb] bg-white text-[#374151]"
                }`}
              >
                {key === "whole" ? "Whole prefill" : "Chunked prefill"}
              </button>
            ))}
          </div>

          <label className="flex min-w-[130px] flex-col gap-[0.3rem] text-xs font-semibold text-[#4b5563] dark:text-zinc-300">
            <span>C 的 prompt</span>
            <select
              value={promptLen}
              onChange={(e) => {
                const next = Number(e.target.value);
                setPromptLen(next);
                if (chunkSize > next) setChunkSize(next);
              }}
              className="min-h-9 rounded-[0.4rem] border border-[#d1d5db] bg-white px-[0.65rem] py-[0.4rem] pr-8 text-[0.8125rem] text-[#111827] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#bfdbfe] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            >
              {PROMPT_OPTIONS.map((value) => (
                <option key={value} value={value}>
                  {formatTokens(value)} tokens
                </option>
              ))}
            </select>
          </label>

          <label
            className={`flex min-w-[130px] flex-col gap-[0.3rem] text-xs font-semibold text-[#4b5563] dark:text-zinc-300 ${
              mode === "whole" ? "opacity-45" : ""
            }`}
          >
            <span>Chunk 大小</span>
            <select
              value={chunkSize}
              disabled={mode === "whole"}
              onChange={(e) => setChunkSize(Number(e.target.value))}
              className="min-h-9 rounded-[0.4rem] border border-[#d1d5db] bg-white px-[0.65rem] py-[0.4rem] pr-8 text-[0.8125rem] text-[#111827] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#bfdbfe] disabled:cursor-not-allowed dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            >
              {CHUNK_OPTIONS.filter((value) => value <= promptLen).map((value) => (
                <option key={value} value={value}>
                  {formatTokens(value)} tokens
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mb-[0.65rem] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#6b7280] dark:text-zinc-400">
          <span className="inline-flex items-center gap-[0.35rem]">
            <i className="inline-block h-3 w-3 rounded-[0.2rem] border border-[#c4b5fd] bg-[#ede9fe]" />
            Prefill
          </span>
          <span className="inline-flex items-center gap-[0.35rem]">
            <i className="inline-block h-3 w-3 rounded-[0.2rem] border border-[#86efac] bg-[#dcfce7]" />
            Decode
          </span>
          <span className="inline-flex items-center gap-[0.35rem]">
            <i className="inline-block h-3 w-3 rounded-[0.2rem] border border-dashed border-[#fecaca] bg-[#fef2f2]" />
            Stalled
          </span>
        </div>

        <div className="overflow-x-auto pb-[0.35rem] [scrollbar-color:#cbd5e1_transparent] [scrollbar-width:thin]">
          <div
            className="grid w-max items-stretch gap-[0.35rem]"
            style={{ gridTemplateColumns }}
          >
            {ROWS.map((row) => (
              <div key={row} className="contents">
                <div className="sticky left-0 z-[1] flex items-center bg-white pr-2 text-xs font-bold text-[#374151] dark:bg-zinc-950 dark:text-zinc-200">
                  Request {row}
                </div>
                {columns.map((col, index) => renderCell(row, col, index))}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-[0.4rem] grid" style={{ gridTemplateColumns: "92px 1fr" }}>
          <span />
          <span className="flex items-center border-t-2 border-[#9ca3af] pt-[0.3rem] text-[0.7rem] italic text-[#6b7280]">
            时间 →
          </span>
        </div>

        <div className="mt-3 text-[0.8125rem] leading-[1.5] text-[#4b5563] dark:text-zinc-300">
          {mode === "whole"
            ? "C 的整段 prompt 在一个迭代内完成；A 和 B 在这期间无法输出下一个 token。"
            : "C 的 prompt 被切成多个小块，因此 A 和 B 在每个 chunk 执行时仍可继续 decode。"}
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <div className="rounded-[0.4rem] border border-[#e5e7eb] bg-[#f9fafb] px-[0.6rem] py-2 dark:border-zinc-700 dark:bg-zinc-900/60">
            <span className="block text-[0.625rem] text-[#6b7280]">A &amp; B 的 decode 停顿</span>
            <strong
              className={`mt-[0.15rem] block text-[0.85rem] font-bold ${
                mode === "whole" ? "text-[#b91c1c]" : "text-[#15803d]"
              }`}
            >
              {mode === "whole" ? "1 个长迭代" : "无纯 prefill 停顿"}
            </strong>
          </div>
          <div className="rounded-[0.4rem] border border-[#e5e7eb] bg-[#f9fafb] px-[0.6rem] py-2 dark:border-zinc-700 dark:bg-zinc-900/60">
            <span className="block text-[0.625rem] text-[#6b7280]">C 的 prefill 轮数</span>
            <strong className="mt-[0.15rem] block text-[0.85rem] font-bold text-[#111827] dark:text-zinc-100">
              {mode === "whole" ? 1 : chunks.length}
            </strong>
          </div>
          <div className="rounded-[0.4rem] border border-[#e5e7eb] bg-[#f9fafb] px-[0.6rem] py-2 dark:border-zinc-700 dark:bg-zinc-900/60">
            <span className="block text-[0.625rem] text-[#6b7280]">最大 prefill block</span>
            <strong className="mt-[0.15rem] block text-[0.85rem] font-bold text-[#111827] dark:text-zinc-100">
              {formatTokens(mode === "whole" ? promptLen : Math.min(chunkSize, promptLen))} tokens
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}
