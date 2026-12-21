import type { Tutorial } from "@/lib/tutorials";
const tutorial = {
  slug: "spectral-clustering",
  title: "谱聚类",
  desc: "把数据建成相似度图，用拉普拉斯矩阵的特征向量切图；在特征空间里做 K-means，能发现非凸簇。",
  category: "无监督学习",
  topic: "聚类",
  icon: "🕸️",
} satisfies Tutorial;
export default tutorial;
