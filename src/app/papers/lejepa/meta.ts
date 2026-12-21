import type { Paper } from "@/lib/papers";
const paper = {
  slug: "lejepa",
  title: "LeJEPA：给 JEPA 一个可证明的目标",
  navTitle: "LeJEPA",
  paperTitle: "LeJEPA: Provable and Scalable Self-Supervised Learning Without the Heuristics",
  desc: "用 SIGReg 把 JEPA 表征约束到各向同性高斯，给出单超参、线性时间/内存、无 stop-gradient 的目标；覆盖 10+ 数据集、60+ 架构，ViT-H/14 在 ImageNet-1K 线性探针达到 79%。",
  motivation: "JEPA 长期靠启发式防崩塌（stop-gradient、EMA、额外 predictor），缺少理论指导。LeJEPA 的动机是证明各向同性高斯是最优表征分布，并用 SIGReg 直接约束它，从而去掉大部分启发式。",
  tags: ["基础架构", "自监督学习", "视觉", "表示学习", "评测与基准"],
  icon: "🧠",
  authors: ["Randall Balestriero", "Yann LeCun"],
  venue: "arXiv",
  year: 2025,
  arxivUrl: "https://arxiv.org/abs/2511.08544",
  sourceUrl: "https://arxiv.org/pdf/2511.08544",
} satisfies Paper;
export default paper;
