import type { Paper } from "@/lib/papers";

const paper = {
  slug: "llm-jepa",
  title: "LLM-JEPA：把 JEPA 目标搬进语言模型",
  navTitle: "LLM-JEPA",
  paperTitle:
    "LLM-JEPA: Large Language Models Meet Joint Embedding Predictive Architectures",
  desc: "在标准 next-token 交叉熵之外加一项联合嵌入预测损失：把同一知识的文本与代码当作两个视图，用共享权重的预测器在 embedding 空间做余弦对齐。四个模型家族、四个数据集上微调普遍提升，Llama-3.2-1B 在 NL-RX-SYNTH 上从 57.3% 提升到 71.5%，并显著抵抗过拟合。",
  motivation:
    "LLM 的训练与评测长期以 token 空间的下一词重建为中心，生成能力虽强，却缺少视觉 JEPA 那样在表征空间预测的抽象目标；已有的句子嵌入方法又多以放弃生成能力为代价。LLM-JEPA 在保留 next-token 损失的同时，把同一知识的文本与代码视为两个视图，用共享权重的预测器在 embedding 空间做余弦对齐，在不牺牲生成的前提下改善语言模型的表示与推理。",
  tags: [
    "语言模型",
    "自监督学习",
    "表示学习",
    "预训练",
    "基础架构",
    "高效训练",
    "评测与基准",
  ],
  icon: "🔗",
  authors: ["Hai Huang", "Yann LeCun", "Randall Balestriero"],
  venue: "arXiv",
  year: 2025,
  publishedAt: "2025-09-11",
  updatedAt: "2025-10-07",
  arxivUrl: "https://arxiv.org/abs/2509.14252",
  sourceUrl: "https://arxiv.org/pdf/2509.14252",
  codeUrl: "https://github.com/rbalestr-lab/llm-jepa",
} satisfies Paper;

export default paper;
