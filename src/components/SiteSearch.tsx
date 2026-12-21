"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type SearchResult = {
  url: string;
  title: string;
  desc?: string;
  excerpt?: string;
  section?: string;
};

type PagefindSearchData = {
  url: string;
  excerpt?: string;
  meta?: Record<string, string>;
};

/** 搜索范围：all 时不过滤；其余对应 SearchMeta 里的 data-pagefind-filter 值。 */
const SCOPES = [
  { value: "all", label: "全部" },
  { value: "papers", label: "论文" },
  { value: "tutorials", label: "教程" },
  { value: "posts", label: "博客" },
] as const;

type Scope = (typeof SCOPES)[number]["value"];

type PagefindModule = {
  options: (options: Record<string, unknown>) => Promise<void>;
  init: () => Promise<void>;
  search: (
    query: string,
    options?: { filters?: Record<string, string> },
  ) => Promise<{ results: { data: () => Promise<PagefindSearchData> }[] }>;
};

let pagefindPromise: Promise<PagefindModule> | null = null;

function sectionLabel(url: string): string | undefined {
  if (url.includes("/papers/")) return "论文";
  if (url.includes("/tutorials/")) return "教程";
  if (url.includes("/posts/")) return "博客";
  return undefined;
}

// Pagefind 的索引是构建期生成的静态文件；这里只在第一次打开搜索时加载。
// basePath 用于 GitHub Pages 的 /llm-tutorial 子路径。
async function loadPagefind(): Promise<PagefindModule> {
  if (!pagefindPromise) {
    const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    const entry = `${base}/pagefind/pagefind.js`;
    pagefindPromise = import(/* webpackIgnore: true */ entry)
      .then(async (mod: PagefindModule) => {
        await mod.options({
          baseUrl: base || "/",
          basePath: `${base}/pagefind/`,
        });
        await mod.init();
        return mod;
      })
      .catch((error) => {
        pagefindPromise = null;
        throw error;
      });
  }
  return pagefindPromise;
}

/**
 * 站内搜索（Pagefind）。
 *
 * 索引只包含 SearchMeta 里的标题、摘要、标签，因此查询不需要扫描正文。
 * 索引在 `npm run build` 之后由 `pagefind --site out` 生成；dev 下没有索引时
 * 会显示提示，而不是白屏。
 */
export default function SiteSearch() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<Scope>("all");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);
  const requestId = useRef(0);

  useEffect(() => setMounted(true), []);

  const close = useCallback(() => setOpen(false), []);

  // 全局快捷键：⌘K / Ctrl+K 或 / 打开搜索。
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      } else if (event.key === "/") {
        event.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  // 打开时锁定滚动、聚焦输入框，关闭后恢复焦点。
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    lastFocused.current = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 0);

    return () => {
      window.clearTimeout(timer);
      html.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
      lastFocused.current?.focus?.();
    };
  }, [open]);

  // 关闭后重置查询，下次打开从干净状态开始。
  useEffect(() => {
    if (open) return;
    setQuery("");
    setResults([]);
    setStatus("idle");
    setActive(0);
    setScope("all");
  }, [open]);

  // 输入防抖后查找；用递增 id 丢弃过期结果。
  useEffect(() => {
    if (!open) return;
    const keyword = query.trim();
    if (!keyword) {
      setResults([]);
      setStatus("idle");
      return;
    }

    const id = ++requestId.current;
    setStatus("loading");
    const timer = window.setTimeout(async () => {
      try {
        const pagefind = await loadPagefind();
        const search = await pagefind.search(
          keyword,
          scope === "all" ? undefined : { filters: { section: scope } },
        );
        const data = await Promise.all(
          search.results.slice(0, 12).map((result) => result.data()),
        );
        if (id !== requestId.current) return;
        setResults(
          data.map((item) => ({
            url: item.url as string,
            title: (item.meta?.title as string | undefined) ?? (item.url as string),
            desc: item.meta?.desc as string | undefined,
            excerpt: item.excerpt as string | undefined,
            section: sectionLabel(item.url as string),
          })),
        );
        setActive(0);
        setStatus("ready");
      } catch {
        if (id !== requestId.current) return;
        setResults([]);
        setStatus("error");
      }
    }, 160);

    return () => window.clearTimeout(timer);
  }, [query, open, scope]);

  // Esc 关闭、方向键选择、Tab 在弹层内循环。
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive((index) => Math.min(index + 1, results.length - 1));
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive((index) => Math.max(index - 1, 0));
        return;
      }
      if (event.key === "Enter" && results[active]) {
        event.preventDefault();
        window.location.href = results[active].url;
        return;
      }
      if (event.key === "Tab") {
        const focusables = Array.from(
          dialogRef.current?.querySelectorAll<HTMLElement>(
            "input, button, a[href]",
          ) ?? [],
        );
        if (focusables.length === 0) return;
        event.preventDefault();
        const index = focusables.indexOf(document.activeElement as HTMLElement);
        const delta = event.shiftKey ? -1 : 1;
        focusables[(index + delta + focusables.length) % focusables.length]?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, results, active, close]);

  const trigger = (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label="搜索站内内容"
      title="搜索（⌘K 或 /）"
      className="flex h-9 items-center gap-1.5 rounded-md px-2.5 text-sm text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      <span className="hidden sm:inline">搜索</span>
      <kbd className="hidden rounded border border-zinc-200 px-1 text-[10px] text-zinc-400 dark:border-zinc-700 dark:text-zinc-500 md:inline">
        ⌘K
      </kbd>
    </button>
  );

  return (
    <>
      {trigger}
      {mounted && open
        ? createPortal(
            <div
              className="fixed inset-0 z-[110] flex items-start justify-center bg-black/50 p-4 pt-[12vh] backdrop-blur-sm"
              role="dialog"
              aria-modal="true"
              aria-label="站内搜索"
              onClick={close}
            >
              <div
                ref={dialogRef}
                onClick={(event) => event.stopPropagation()}
                className="w-full max-w-2xl overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-900"
              >
                <div className="flex items-center gap-2 border-b border-zinc-200 px-4 py-3 dark:border-zinc-700">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="shrink-0 text-zinc-400" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="搜索标题、摘要或标签…"
                    aria-label="搜索关键词"
                    className="min-w-0 flex-1 bg-transparent text-base text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                  />
                  <button
                    type="button"
                    onClick={close}
                    aria-label="关闭搜索"
                    className="shrink-0 rounded border border-zinc-200 px-2 py-1 text-[11px] text-zinc-500 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
                  >
                    Esc
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 border-b border-zinc-200 px-4 py-2 dark:border-zinc-700">
                  <span className="mr-1 text-[11px] text-zinc-400 dark:text-zinc-500">
                    范围
                  </span>
                  {SCOPES.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setScope(item.value)}
                      aria-pressed={scope === item.value}
                      className={`rounded-full px-2.5 py-1 text-xs transition ${
                        scope === item.value
                          ? "bg-emerald-600 font-medium !text-white"
                          : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="max-h-[60vh] overflow-y-auto">
                  {status === "idle" && (
                    <p className="px-4 py-6 text-sm text-zinc-500 dark:text-zinc-400">
                      输入关键词，搜索教程、论文和博客的标题、摘要与标签。
                    </p>
                  )}
                  {status === "loading" && (
                    <p className="px-4 py-6 text-sm text-zinc-500 dark:text-zinc-400">
                      搜索中…
                    </p>
                  )}
                  {status === "error" && (
                    <p className="px-4 py-6 text-sm text-zinc-500 dark:text-zinc-400">
                      搜索索引尚未生成。请先运行 <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs dark:bg-zinc-800">npm run build</code>，或在构建产物上使用搜索。
                    </p>
                  )}
                  {status === "ready" && results.length === 0 && (
                    <p className="px-4 py-6 text-sm text-zinc-500 dark:text-zinc-400">
                      没有找到与「{query.trim()}」相关的内容。
                    </p>
                  )}
                  {results.map((result, index) => (
                    <a
                      key={result.url}
                      href={result.url}
                      onClick={close}
                      onMouseEnter={() => setActive(index)}
                      className={`block border-b border-zinc-100 px-4 py-3 transition last:border-b-0 dark:border-zinc-800 ${
                        active === index
                          ? "bg-emerald-50 dark:bg-emerald-950/40"
                          : "hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {result.section ? (
                          <span className="shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                            {result.section}
                          </span>
                        ) : null}
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">
                          {result.title}
                        </span>
                      </div>
                      {result.desc ? (
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                          {result.desc}
                        </p>
                      ) : result.excerpt ? (
                        <p
                          className="mt-1 line-clamp-2 text-xs leading-5 text-zinc-500 [&_mark]:bg-emerald-100 [&_mark]:text-emerald-800 dark:text-zinc-400 dark:[&_mark]:bg-emerald-900/60 dark:[&_mark]:text-emerald-200"
                          dangerouslySetInnerHTML={{ __html: result.excerpt }}
                        />
                      ) : null}
                    </a>
                  ))}
                </div>

                <div className="flex items-center gap-3 border-t border-zinc-200 px-4 py-2 text-[11px] text-zinc-400 dark:border-zinc-700 dark:text-zinc-500">
                  <span>↑↓ 选择</span>
                  <span>Enter 打开</span>
                  <span>Esc 关闭</span>
                  <span className="ml-auto">Pagefind · 标题 / 摘要 / 标签</span>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
