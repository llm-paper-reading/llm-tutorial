// 博客注册表 —— 单一数据源。
// 与 tutorials.ts / papers.ts 同构:导航栏、侧边栏、落地页、上一篇/下一篇都从这里读取,
// 避免多处维护不一致。
// 这里登记博客文章:技术路线梳理、结构对比、模型分析、调研方法与工程笔记。
// 注册表顺序即展示顺序,新文章插在最上面(新→旧),与论文区的旧→新相反——
// 博客更关心「最近写了什么」。

import { SITE_URL } from "@/lib/site";
import ecommerceOverview from "@/app/posts/ecommerce-overview/meta";
import attentionEvolution from "@/app/posts/attention-evolution/meta";
import researchWorkflow from "@/app/posts/research-workflow/meta";
import modelReasoningPlanning from "@/app/posts/model-reasoning-planning/meta";
import agentCluster from "@/app/posts/agent-cluster/meta";
import jepaDebate from "@/app/posts/jepa-debate/meta";
import textVectorRepresentations from "@/app/posts/text-vector-representations/meta";
import llmEnsemble from "@/app/posts/llm-ensemble/meta";
import llmSpeedBenchmark from "@/app/posts/llm-speed-benchmark/meta";
import speculativeDecodingSurvey from "@/app/posts/speculative-decoding-survey/meta";
import aiCudaCompilerOptimization from "@/app/posts/ai-cuda-compiler-optimization/meta";

export interface Report {
  slug: string;
  /** 报告标题(通常为中文概括) */
  title: string;
  /** 导航栏(侧边栏/移动端抽屉)展示的短标题;不填则导航与正文共用 title */
  navTitle?: string;
  /** 一句话总结(用于卡片 / metadata) */
  desc: string;
  /** 关键词标签(多选),引用本文件 TAGS 的 name */
  tags: string[];
  /** 额外搜索关键词(不展示,只进入 Pagefind 索引,用于缩写、别名等正文术语) */
  searchKeywords?: string[];
  /** 图标(emoji),用于列表与侧边栏视觉区分 */
  icon: string;
  /** 发布年月(YYYY-MM),决定排序与导航 hint */
  date: string;
  /** 覆盖范围(如「2026 Q3 模型发布」「长上下文注意力路线」),用于卡片展示 */
  scope?: string;
}

// 报告关键词注册表 —— 名称、图标、说明集中在这里维护;
// 上方 Report.tags 引用 name,漏配条目只会丢失图标/说明,不会报错。
export const TAGS: { name: string; icon: string; hint?: string }[] = [
  {
    name: "调研方法",
    icon: "🧭",
    hint: "做技术调研的工作流:信源分层、核查原则与写作结构",
  },
  {
    name: "模型发布",
    icon: "🚀",
    hint: "新模型 / 新版本发布的技术分析与横向对比",
  },
  {
    name: "技术趋势",
    icon: "📈",
    hint: "某个技术方向(注意力、蒸馏、RL、Agent 等)的路线梳理",
  },
  {
    name: "评测与分析",
    icon: "🏆",
    hint: "benchmark 口径、榜单变化与能力评估分析",
  },
  {
    name: "基础结构",
    icon: "🧱",
    hint: "Transformer、注意力、位置编码等基础结构的横向梳理",
  },
  {
    name: "电商",
    icon: "🛒",
    hint: "电商全链路：用户、流量、交易、供给、履约与核心指标",
  },
];

export const reports: Report[] = [
  aiCudaCompilerOptimization,
  speculativeDecodingSurvey,
  llmSpeedBenchmark,
  llmEnsemble,
  textVectorRepresentations,
  jepaDebate,
  ecommerceOverview,
  attentionEvolution,
  researchWorkflow,
  modelReasoningPlanning,
  agentCluster,
];

/** 所有出现过的关键词(保持注册表中的出现顺序)。 */
export function getAllTags(): string[] {
  const seen: string[] = [];
  for (const r of reports) {
    for (const t of r.tags) {
      if (!seen.includes(t)) seen.push(t);
    }
  }
  return seen;
}

/** 按发布时间倒序的文章列表(注册表本身已按新→旧排列,这里做稳定防御)。 */
export function getReportsByDate(): Report[] {
  return [...reports].sort((a, b) => b.date.localeCompare(a.date));
}

/** 某关键词下的文章(注册表顺序)。tag 不存在时返回空数组。 */
export function getReportsByTag(tag: string): Report[] {
  return reports.filter((r) => r.tags.includes(tag));
}

export function getTagIcon(tag: string): string {
  return TAGS.find((t) => t.name === tag)?.icon ?? "🏷️";
}

export function getTagHint(tag: string): string | undefined {
  return TAGS.find((t) => t.name === tag)?.hint;
}

/**
 * 侧边栏导航树之一(默认):不分组,按时间倒序(新→旧)的平铺列表。
 * 博客以「最新」为先,与论文区的正序相反。
 */
export function getFrontierNavFlat() {
  return [
    {
      name: "全部文章",
      icon: "📝",
      topics: [
        {
          name: null,
          leaves: getReportsByDate().map(withHint),
        },
      ],
    },
  ];
}

/** 侧边栏导航树之二:按关键词分组,每个 tag 是一个可折叠主题。 */
export function getFrontierNav() {
  return [
    {
      name: "按关键词",
      icon: "🏷️",
      topics: getAllTags().map((tag) => ({
        name: tag,
        leaves: getReportsByTag(tag).map(withHint),
      })),
    },
  ];
}

/** 给叶子补上导航栏展示的发布年月(YYYY-MM)。 */
function withHint(r: Report): Report & { hint: string } {
  return { ...r, hint: r.date };
}

export function getReport(slug: string): Report | undefined {
  return reports.find((r) => r.slug === slug);
}

/** 最新一篇,用于「开始追踪」入口 */
export function getFirstReport(): Report {
  return reports[0];
}

/** 返回上一篇(更旧)/ 下一篇(更新),用于文章底部导航 */
export function getReportNeighbors(slug: string): {
  prev: Report | null;
  next: Report | null;
} {
  const i = reports.findIndex((r) => r.slug === slug);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i < reports.length - 1 ? reports[i + 1] : null,
    next: i > 0 ? reports[i - 1] : null,
  };
}

/**
 * 由注册表生成单篇文章的页面 metadata(title/description/openGraph)。
 * 在各文章 page.mdx 里 `export const metadata = frontierMetadata("<slug>")` 即可。
 */
export function frontierMetadata(slug: string) {
  const r = getReport(slug);
  if (!r) return {};
  const url = `${SITE_URL}/posts/${slug}`;
  return {
    title: r.title,
    description: r.desc,
    alternates: { canonical: url },
    openGraph: {
      title: r.title,
      description: r.desc,
      url,
      type: "article" as const,
    },
  };
}
