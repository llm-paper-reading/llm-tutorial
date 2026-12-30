import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "decision-tree-regression",
  title: "决策树回归",
  navTitle: "决策树回归",
  desc: "回归树不画平滑曲线：它用一串 if-else 把输入切成区间，每个叶子输出训练样本的均值。用深度 2 与 5 的阶梯对比，理解方差下降、过拟合与多输出回归。",
  category: "监督学习",
  topic: "树与集成",
  icon: "📉",
} satisfies Tutorial;

export default tutorial;
