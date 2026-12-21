import type { Paper } from "@/lib/papers";

const paper = {
  slug: "cwm-jepa",
  title: "CWM-JEPA：让世界模型回答「如果当时……」",
  navTitle: "CWM-JEPA",
  paperTitle:
    'Counterfactual World Models: JEPAs That Reason About "What If"',
  desc: "只用一条事实转移和两次事实预测，就把世界模型的输出改写成同一隐藏扰动下另一动作的反事实结果；四个模拟环境把反事实 R² 从 38–46% 提到 86–96%，并用 O(h²) 误差界与极小极大下界说明为什么物理让残差可以跨动作迁移。",
  motivation:
    "世界模型只在事实数据上训练，只能给出对隐藏扰动的平均预测，无法回答「同一个扰动下，换一个动作会怎样」；即使生成模型有精确似然，反事实耦合仍然不可识别。论文利用「自然不跳跃」的短时物理结构，把观测残差视为本次扰动的记录、把世界模型视为动作差异的预测器，用两次预测加一次残差修正得到反事实，并证明误差随步长以 O(h²) 消失且达到极小极大最优速率。",
  tags: ["世界模型", "基础架构", "自监督学习", "视觉", "机器人", "评测与基准"],
  icon: "🌊",
  authors: ["Randall Balestriero", "Yann LeCun", "Kerda Varaku"],
  venue: "arXiv",
  year: 2026,
  publishedAt: "2026-11-18",
  updatedAt: "2026-11-18",
  arxivUrl: "https://arxiv.org/abs/2611.24778",
  sourceUrl: "https://arxiv.org/pdf/2611.24778",
  codeUrl: "https://github.com/galilai-group/counterfactual-WM",
} satisfies Paper;

export default paper;
