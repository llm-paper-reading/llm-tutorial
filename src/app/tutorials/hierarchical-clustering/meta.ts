import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "hierarchical-clustering",
  title: "层次聚类",
  desc: "从距离矩阵出发，用不同链接准则把点逐步合并；切 dendrogram 看层次结构如何变成簇。",
  category: "无监督学习",
  topic: "聚类",
  icon: "🌳",
} satisfies Tutorial;

export default tutorial;
