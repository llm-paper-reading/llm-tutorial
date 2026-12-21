import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "fuzzy-c-means",
  title: "Fuzzy C-means",
  desc: "每个点以隶属度属于多个簇：用模糊划分和加权中心迭代，是 GMM 之前的软聚类经典。",
  category: "无监督学习",
  topic: "聚类",
  icon: "🌫️",
} satisfies Tutorial;

export default tutorial;
