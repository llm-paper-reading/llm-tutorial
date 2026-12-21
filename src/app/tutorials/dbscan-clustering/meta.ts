import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "dbscan-clustering",
  title: "DBSCAN 密度聚类",
  desc: "按密度把点连成簇：不用预设 K，能发现任意形状的簇，也能把稀疏点标成噪声。",
  category: "无监督学习",
  topic: "聚类",
  icon: "🌌",
} satisfies Tutorial;

export default tutorial;
