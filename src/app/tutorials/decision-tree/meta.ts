import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "decision-tree",
  title: "决策树",
  desc: "像玩「20 个问题」一样分类:用信息增益挑选最佳切分。拖动阈值看熵如何下降。",
  category: "监督学习",
  topic: "树与集成",
  icon: "🌳",
} satisfies Tutorial;

export default tutorial;
