import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "umap",
  title: "UMAP：用模糊拓扑图学流形",
  navTitle: "UMAP",
  desc: "从加权 kNN 图到模糊集合，再到低维布局：理解 UMAP 如何同时保留局部邻域与部分全局结构。",
  category: "无监督学习",
  topic: "降维与流形学习",
  icon: "🧵",
} satisfies Tutorial;

export default tutorial;
