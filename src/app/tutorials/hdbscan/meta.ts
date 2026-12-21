import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "hdbscan",
  title: "HDBSCAN",
  desc: "DBSCAN 的层次化升级：在不同密度层级上建树，用稳定性选簇，只需 min_cluster_size。",
  category: "无监督学习",
  topic: "聚类",
  icon: "🌲",
} satisfies Tutorial;

export default tutorial;
