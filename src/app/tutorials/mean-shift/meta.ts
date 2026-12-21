import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "mean-shift",
  title: "Mean Shift",
  desc: "沿核密度梯度找密度峰：带宽决定尺度，不需要预设 K，点会一步步漂向最近的峰。",
  category: "无监督学习",
  topic: "聚类",
  icon: "🎯",
} satisfies Tutorial;

export default tutorial;
