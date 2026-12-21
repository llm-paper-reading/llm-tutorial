import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "dpc-clustering",
  title: "密度峰值聚类",
  desc: "用局部密度 ρ 和到更高密度点的距离 δ 画决策图，选出簇中心，再让其余点沿密度梯度归队。",
  category: "无监督学习",
  topic: "聚类",
  icon: "⛰️",
} satisfies Tutorial;

export default tutorial;
