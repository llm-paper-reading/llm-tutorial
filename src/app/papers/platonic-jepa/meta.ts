import type { Paper } from "@/lib/papers";
const paper = {
  slug: "platonic-jepa",
  title: "Platonic-JEPA：把柏拉图表征假说变成定理",
  navTitle: "Platonic-JEPA",
  paperTitle: "Proving and Improving the Platonic Representation Hypothesis with JEPAs",
  desc: "把「不同模态最终学到同一个世界表征」从经验观察变成 JEPA 上的定理：正样本对是同一场景的两次观测时，各模态表征只差一个旋转。实验从 14.5 万条描述扩展到 9.4 亿张网图文本，good views 达到同等对齐所需样本比下一词预测少 42 倍，109M 文本 JEPA 在 PRH 基准上超过 72B 语言模型。",
  motivation: "Platonic Representation Hypothesis 一直只是规模扩大后的经验观察，既没有证明，也给不出主动改善跨模态对齐的配方。本文把「同一场景的两次观测」定义为 good views，在此条件下证明分别训练的 JEPA 只差一个旋转，并用正样本对设计把对齐从「堆规模」变成可检验的训练变量。",
  tags: ["表示学习", "自监督学习", "基础架构", "视觉", "语言模型", "评测与基准"],
  icon: "🏛️",
  authors: ["Randall Balestriero", "Yann LeCun"],
  venue: "arXiv",
  year: 2026,
  publishedAt: "2026-10-29",
  updatedAt: "2026-10-29",
  arxivUrl: "https://arxiv.org/abs/2610.39302",
  sourceUrl: "https://arxiv.org/pdf/2610.39302",
} satisfies Paper;
export default paper;
