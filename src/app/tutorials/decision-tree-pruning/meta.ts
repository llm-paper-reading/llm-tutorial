import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "decision-tree-pruning",
  title: "决策树剪枝",
  navTitle: "决策树剪枝",
  desc: "预剪枝还是后剪枝？代价复杂度用 Rα(T)=R(T)+α|T| 给每个叶子标价，按 weakest link 逐步剪枝；用乳腺癌数据复现 ccp_alpha 的节点、深度与准确率曲线，并用交叉验证选 alpha。",
  category: "监督学习",
  topic: "树与集成",
  icon: "✂️",
} satisfies Tutorial;

export default tutorial;
