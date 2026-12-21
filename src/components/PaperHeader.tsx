import Link from "next/link";
import KimiPaperButton from "@/components/KimiPaperButton";
import PaperFAQSection from "@/components/PaperFAQSection";
import { getPaper } from "@/lib/papers";
import PaperTagIcon from "@/components/PaperTagIcon";
import SearchMeta from "@/components/SearchMeta";
import { getTagTitle } from "@/lib/paper-tags";

export default function PaperHeader({ slug }: { slug: string }) {
  const p = getPaper(slug);
  if (!p) return null;

  const venueYear = [p.venue, p.year].filter(Boolean).join(" · ");
  const motivation = splitMotivation(p.motivation);

  const arxivId = getArxivId(p.arxivUrl);
  const sourceType = p.sourceType ?? (p.arxivUrl ? "paper" : "report");
  const sourceLinks: { label: string; href: string; emoji: string }[] = [];
  const readingLinks: { label: string; href: string; emoji: string }[] = [];

  if (p.arxivUrl) {
    sourceLinks.push({ label: "arXiv", href: p.arxivUrl, emoji: "📄" });
    sourceLinks.push({ label: "PDF", href: p.sourceUrl, emoji: "📑" });
  } else if (sourceType === "paper") {
    sourceLinks.push({ label: "PDF", href: p.sourceUrl, emoji: "📑" });
  } else if (sourceType === "blog") {
    sourceLinks.push({ label: "博客原文", href: p.sourceUrl, emoji: "📝" });
  } else {
    sourceLinks.push({ label: "报告原文", href: p.sourceUrl, emoji: "🔗" });
  }
  if (p.codeUrl) sourceLinks.push({ label: "代码", href: p.codeUrl, emoji: "💻" });
  if (arxivId) {
    readingLinks.push({
      label: "Cool Papers",
      href: `https://papers.cool/arxiv/${arxivId}`,
      emoji: "🧊",
    });
  }

  return (
    <>
      <SearchMeta section="papers" slug={p.slug} />
      <div className="mb-8 rounded-xl border border-zinc-200 bg-zinc-50 p-5 text-sm leading-6 dark:border-zinc-800 dark:bg-zinc-900/50">
      {/* 论文原标题(英文) */}
      {p.paperTitle && (
        <p className="mb-2 text-sm italic text-zinc-500 dark:text-zinc-400">
          {p.paperTitle}
        </p>
      )}

      {/* 作者 + 会议·年份 */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-600 dark:text-zinc-400">
        {p.authors.length > 0 && <span>✍️ {p.authors.join(", ")}</span>}
        {venueYear && (
          <>
            <span className="text-zinc-300 dark:text-zinc-600">·</span>
            <span>{venueYear}</span>
          </>
        )}
      </div>

      {/* 关键词标签 + 发布日期:同一行,标签可点击跳转筛选 */}
      {(p.tags.length > 0 || p.publishedAt || p.updatedAt) && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {p.tags.map((t) => (
            <Link
              key={t}
              href={`/papers?tag=${encodeURIComponent(t)}`}
              title={getTagTitle(t)}
              className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs text-zinc-600 transition hover:bg-emerald-100 hover:text-emerald-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-emerald-950 dark:hover:text-emerald-400"
            >
              <PaperTagIcon tag={t} className="block h-3.5 w-3.5 shrink-0" />
              <span>{t}</span>
            </Link>
          ))}
          {p.publishedAt && (
            <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-xs text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300">
              <span className="text-zinc-400 dark:text-zinc-500">首发</span>
              <time dateTime={p.publishedAt} className="tabular-nums">
                {p.publishedAt}
              </time>
            </span>
          )}
          {p.updatedAt && p.updatedAt !== p.publishedAt && (
            <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-xs text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300">
              <span className="text-zinc-400 dark:text-zinc-500">修订</span>
              <time dateTime={p.updatedAt} className="tabular-nums">
                {p.updatedAt}
              </time>
            </span>
          )}
        </div>
      )}

      {/* 原始资料与辅助阅读 */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {sourceLinks.map((l) => (
          <ExternalLink key={l.label} link={l} />
        ))}
        <span className="mx-1 h-4 w-px bg-zinc-200 dark:bg-zinc-700" aria-hidden="true" />
        {readingLinks.map((l) => (
          <ExternalLink key={l.label} link={l} />
        ))}
        <KimiPaperButton sourceUrl={p.sourceUrl} sourceType={sourceType} />
      </div>

      {motivation && (
        <section className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2.5 text-sm dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="space-y-1.5">
            <p className="leading-6 text-zinc-700 dark:text-zinc-300">
              <span className="mr-2 font-semibold text-red-600 dark:text-red-300">痛点</span>
              {motivation.problem}
            </p>
            <p className="leading-6 text-zinc-700 dark:text-zinc-300">
              <span className="mr-2 font-semibold text-emerald-600 dark:text-emerald-300">突破</span>
              {motivation.solution}
            </p>
          </div>
        </section>
      )}
      </div>
      <PaperFAQSection slug={p.slug} />
    </>
  );
}

type HeaderLink = { label: string; href: string; emoji: string };

function ExternalLink({ link }: { link: HeaderLink }) {
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-emerald-500 dark:hover:text-emerald-400"
    >
      <span>{link.emoji}</span>
      {link.label}
    </a>
  );
}

function getArxivId(arxivUrl?: string) {
  if (!arxivUrl) return null;
  const match = arxivUrl.match(/arxiv\.org\/(?:abs|pdf)\/([^/?#]+)/i);
  return match?.[1]?.replace(/\.pdf$/i, "") ?? null;
}

function splitMotivation(motivation?: string) {
  if (!motivation) return null;
  const match = /^(.*?。)(.*)$/.exec(motivation);
  if (!match) {
    return {
      problem: motivation,
      solution: "继续往下看这篇论文如何拆解并解决这个问题。",
    };
  }
  return {
    problem: match[1],
    solution:
      match[2].trim() || "继续往下看这篇论文如何拆解并解决这个问题。",
  };
}
