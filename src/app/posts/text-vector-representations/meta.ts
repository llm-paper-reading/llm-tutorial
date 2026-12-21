import type { Report } from "@/lib/posts";

const report = {
  slug: "text-vector-representations",
  title: "文本的向量表示：稀疏、稠密与上下文嵌入",
  navTitle: "文本向量表示",
  desc: "把文本映射成向量，本质是在「稀疏 vs 稠密」「词 vs 句子」「静态 vs 上下文」之间做取舍。这篇先回答是什么、分哪两类、怎么算相似、怎么选模型，再补时间线与工程坑。",
  tags: ["技术趋势", "基础结构"],
  icon: "🔤",
  date: "2026-12",
  scope: "文本表示 · 从稀疏计数到上下文嵌入",
} satisfies Report;

export default report;
