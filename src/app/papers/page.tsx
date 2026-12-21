"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  getAllTags,
  getFirstPaper,
  getPapersByDate,
  getPapersByTag,
  papers,
  type Paper,
} from "@/lib/papers";
import PaperTagIcon from "@/components/PaperTagIcon";
import {
  getAllKeywords,
  getTagDescription,
  getTagEnglish,
  getTagHint,
  getTagReference,
  getTagTitle,
} from "@/lib/paper-tags";

const SERIES_TAGS = [
  "DeepSeek 系列",
  "GLM 系列",
  "Kimi 系列",
  "MiniMax 系列",
  "Qwen 系列",
  "Llama 系列",
  "GPT 系列",
  "NVIDIA 系列",
];

function PaperIcon({ p, className }: { p: Paper; className: string }) {
  const seriesTag = SERIES_TAGS.find((tag) => p.tags.includes(tag));
  if (seriesTag) {
    return <PaperTagIcon tag={seriesTag} className={className} />;
  }
  return <span className={className}>{p.icon}</span>;
}

function TagChips({ p }: { p: Paper }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-1.5">
      {p.tags.map((t) => (
        <span
          key={t}
          title={getTagTitle(t)}
          className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
        >
          {t}
        </span>
      ))}
    </div>
  );
}

function PaperCard({ p }: { p: Paper }) {
  return (
    <Link
      href={`/papers/${p.slug}`}
      className="group flex h-full flex-col rounded-xl border border-zinc-200 p-5 transition hover:border-emerald-400 hover:shadow-md dark:border-zinc-800 dark:hover:border-emerald-500"
    >
      <div className="flex items-center gap-2">
        <PaperIcon p={p} className="h-6 w-6 shrink-0 text-2xl" />
        <span className="font-medium text-zinc-900 group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">
          {p.title}
        </span>
      </div>
      <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">{p.desc}</p>
      <TagChips p={p} />
      {(p.venue || p.year) && (
        <div className="mt-3 text-xs text-zinc-400 dark:text-zinc-500">
          {[p.venue, p.year].filter(Boolean).join(" · ")}
        </div>
      )}
    </Link>
  );
}

/** 紧凑列表行:图标 + 标题 + 描述单行截断 + 关键词 + 年份。 */
function PaperRow({ p }: { p: Paper }) {
  return (
    <Link
      href={`/papers/${p.slug}`}
      className="group flex items-center gap-3 rounded-lg border border-zinc-200 px-4 py-3 transition hover:border-emerald-400 hover:shadow-sm dark:border-zinc-800 dark:hover:border-emerald-500"
    >
      <PaperIcon p={p} className="h-5 w-5 shrink-0 text-xl" />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="font-medium text-zinc-900 group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">
            {p.title}
          </span>
          <span className="shrink-0 text-xs text-zinc-400 dark:text-zinc-500">
            {[p.venue, p.year].filter(Boolean).join(" · ")}
          </span>
        </div>
        <p className="mt-0.5 truncate text-sm text-zinc-500 dark:text-zinc-400">
          {p.desc}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1">
          {p.tags.map((t) => (
            <span
              key={t}
              title={getTagTitle(t)}
              className="rounded-full bg-zinc-100 px-1.5 py-0.5 text-[11px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}

// 客户端组件读 URL query(静态导出不支持服务端 searchParams)。
// Suspense 包一层满足 useSearchParams 的 CSR bailout 约束(见 page.tsx 尾部)。
function PapersHomeInner() {
  const sp = useSearchParams();
  const selected = sp.get("tag") ?? undefined;
  const view = sp.get("view") === "list" ? "list" : "cards";
  const tags = getAllTags();
  const valid = selected !== undefined && tags.includes(selected);
  const first = getFirstPaper();
  // 默认按发表时间正序展示，避免依赖注册表数组顺序。
  const base = getPapersByDate();
  const shown = valid ? base.filter((p) => p.tags.includes(selected)) : base;
  const qs = (patch: { tag?: string | null; view?: string }) => {
    const params = new URLSearchParams();
    const tag = patch.tag === undefined ? selected : patch.tag;
    const v = patch.view === undefined ? view : patch.view;
    if (tag) params.set("tag", tag);
    if (v === "list") params.set("view", "list");
    return `/papers${params.size ? `?${params}` : ""}`;
  };

  return (
    <div>
      <div className="text-center">
        <div className="text-4xl">📚</div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">论文阅读</h1>
        <p className="mx-auto mt-3 max-w-2xl text-zinc-600 dark:text-zinc-400">
          按关键词追踪论文、技术报告与官方博客——一份前沿资料往往横跨架构、数据、训练、RL
          等多个维度,点击关键词即可查看同主题的论文。
        </p>
        <div className="mt-4 flex items-center justify-center gap-6 text-sm text-zinc-500 dark:text-zinc-400">
          <span className="flex items-center gap-1.5">
            <span className="text-base">📄</span>
            {papers.length} 篇论文
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-base">🏷️</span>
            {tags.length} 个关键词
          </span>
        </div>
        {!valid && first && (
          <Link
            href={`/papers/${first.slug}`}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-medium text-white shadow-sm transition hover:bg-emerald-700 hover:shadow-md dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            🚀 开始阅读
            <span className="text-emerald-200">·</span>
            <span className="font-normal text-emerald-100">{first.title}</span>
          </Link>
        )}
      </div>

      {/* 关键词筛选条 */}
      <nav className="mt-10 flex flex-wrap items-center justify-center gap-2">
        <Link
          href={qs({ tag: null })}
          aria-current={!valid ? "page" : undefined}
          className={`rounded-full px-3 py-1.5 text-sm transition ${
            !valid
              ? "bg-emerald-600 font-medium !text-white"
              : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
          }`}
        >
          全部 {papers.length}
        </Link>
        {tags.map((t) => {
          const n = getPapersByTag(t).length;
          const active = valid && selected === t;
          return (
            <Link
              key={t}
              href={qs({ tag: t })}
              title={getTagTitle(t)}
              aria-current={active ? "page" : undefined}
              className={`inline-flex items-center rounded-full px-3 py-1.5 text-sm transition ${
                active
                  ? "bg-emerald-600 font-medium !text-white"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              }`}
            >
              <span className="inline-flex items-center gap-1">
                <PaperTagIcon tag={t} />
                <span>{t}</span>
                <span>{n}</span>
              </span>
            </Link>
          );
        })}
      </nav>

      {/* 当前筛选说明 + 视图切换 */}
      <div className="mt-8">
        <div className="mb-4 flex items-center justify-center gap-3">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            {valid ? (
              <>
                <PaperTagIcon tag={selected} />
                <span>{selected}</span>
                <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">
                  {getTagEnglish(selected)}
                </span>
                <span className="text-sm font-normal text-zinc-400">
                  · {shown.length} 篇
                </span>
              </>
            ) : (
              <>
                <span>📖</span>
                <span>全部论文</span>
                <span className="text-sm font-normal text-zinc-400">
                  · 按发表时间
                </span>
              </>
            )}
          </h2>
          {valid && (
            <Link
              href={qs({ tag: null })}
              className="text-sm text-emerald-600 underline dark:text-emerald-400"
            >
              清除筛选 ✕
            </Link>
          )}
          <span className="ml-2 flex items-center rounded-lg border border-zinc-200 p-0.5 text-xs dark:border-zinc-700">
            <Link
              href={qs({ view: "cards" })}
              aria-current={view === "cards" ? "true" : undefined}
              className={`rounded-md px-2.5 py-1 transition ${
                view === "cards"
                  ? "bg-zinc-200 font-medium text-zinc-900 dark:bg-zinc-700 dark:text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              ▦ 卡片
            </Link>
            <Link
              href={qs({ view: "list" })}
              aria-current={view === "list" ? "true" : undefined}
              className={`rounded-md px-2.5 py-1 transition ${
                view === "list"
                  ? "bg-zinc-200 font-medium text-zinc-900 dark:bg-zinc-700 dark:text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              ☰ 列表
            </Link>
          </span>
        </div>

        {view === "list" ? (
          <ul className="space-y-2">
            {shown.map((p) => (
              <li key={p.slug}>
                <PaperRow p={p} />
              </li>
            ))}
          </ul>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {shown.map((p) => (
              <li key={p.slug}>
                <PaperCard p={p} />
              </li>
            ))}
          </ul>
        )}

        {/* 关键词说明：中文名、标准英文、释义与解释页面 */}
        <section className="mt-16 border-t border-zinc-200 pt-8 dark:border-zinc-800">
          <h2 className="text-xl font-semibold">关键词说明</h2>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            每个关键词都给出标准英文表述与一个高认可度的解释页面，便于跨语言检索与进一步阅读。
          </p>
          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            {getAllKeywords().map((t) => {
              const reference = getTagReference(t);
              return (
                <div
                  key={t}
                  className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <dt className="flex flex-wrap items-center gap-2 font-medium">
                    <PaperTagIcon tag={t} className="block h-4 w-4 shrink-0" />
                    <span>{t}</span>
                    <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">
                      {getTagEnglish(t)}
                    </span>
                  </dt>
                  <dd className="mt-1.5 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                    {getTagDescription(t)}
                  </dd>
                  {reference && (
                    <dd className="mt-2 text-xs">
                      <a
                        href={reference.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-600 underline decoration-emerald-300 underline-offset-2 hover:text-emerald-700 dark:text-emerald-400 dark:decoration-emerald-800 dark:hover:text-emerald-300"
                      >
                        {reference.label} ↗
                      </a>
                    </dd>
                  )}
                </div>
              );
            })}
          </dl>
        </section>
      </div>
    </div>
  );
}

export default function PapersHome() {
  return (
    <Suspense fallback={null}>
      <PapersHomeInner />
    </Suspense>
  );
}
