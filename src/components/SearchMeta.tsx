import { getPaper } from "@/lib/papers";
import { getTutorial } from "@/lib/tutorials";
import { getReport } from "@/lib/posts";

type Section = "papers" | "tutorials" | "posts";

/**
 * Pagefind 的检索语料块。
 *
 * 站点正文使用 `data-pagefind-body` 后，Pagefind 只会索引这个块里的文本；
 * 这里只放标题、摘要、标签三类高信息密度字段，正文段落不进入索引。
 *
 * 用 `sr-only` 而不是 `hidden`：内容仍在 HTML 里（构建期可被 Pagefind 读到），
 * 但对读者不可见，不影响页面布局。
 *
 * `data-pagefind-filter="section"` 把页面归入「论文 / 教程 / 博客」三类，
 * 搜索弹层据此提供范围筛选；取值与 section 参数一致（papers / tutorials / posts）。
 */
export default function SearchMeta({ section, slug }: { section: Section; slug: string }) {
  let title: string | undefined;
  let desc: string | undefined;
  let tags: string[] = [];
  let searchKeywords: string[] = [];

  if (section === "papers") {
    const paper = getPaper(slug);
    if (!paper) return null;
    // 英文原标题也放进 title 字段，方便按英文名检索。
    title = paper.paperTitle ? `${paper.title} ${paper.paperTitle}` : paper.title;
    desc = paper.desc;
    tags = paper.tags;
    searchKeywords = paper.searchKeywords ?? [];
  } else if (section === "tutorials") {
    const tutorial = getTutorial(slug);
    if (!tutorial) return null;
    title = tutorial.title;
    desc = tutorial.desc;
    tags = [tutorial.category, tutorial.topic].filter(
      (tag): tag is string => Boolean(tag),
    );
    searchKeywords = tutorial.searchKeywords ?? [];
  } else {
    const report = getReport(slug);
    if (!report) return null;
    title = report.title;
    desc = report.desc;
    tags = report.tags;
    searchKeywords = report.searchKeywords ?? [];
  }

  return (
    <div className="sr-only" data-pagefind-body>
      {/* 显式取值（filter:value）避免 "papers/tutorials/posts" 这些词进入全文索引；
          空元素不产生可索引文本，筛选仍生效。 */}
      <span data-pagefind-filter={`section:${section}`} />
      <span data-pagefind-meta="title">{title}</span>
      <span data-pagefind-meta="desc">{desc}</span>
      {tags.length > 0 ? <span data-pagefind-meta="tags">{tags.join(" ")}</span> : null}
      {searchKeywords.length > 0 ? <span>{searchKeywords.join(" ")}</span> : null}
    </div>
  );
}
