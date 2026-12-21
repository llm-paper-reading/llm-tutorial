import type { Paper } from "@/lib/papers";
const paper = {
  slug: "gpt-4",
  title: "GPT-4 技术报告：能力、评测与可预测缩放",
  navTitle: "GPT-4",
  paperTitle: "GPT-4 Technical Report",
  desc: "多模态输入、文本输出的 GPT-4 技术报告：模拟律师考试约前 10%，MMLU 86.4%；报告刻意不披露架构与参数，但给出了可预测缩放、污染检查与 RLHF 对齐的工程方法。",
  motivation: "GPT-4 的能力跃迁来自规模、数据与对齐，但技术报告没有公开架构细节。它真正可复用的方法是：用可预测缩放提前估计大模型表现，用 contamination 检查保证评测可信，用 RLHF 把能力变成可用行为。",
  tags: ["GPT 系列", "基础架构", "对齐与偏好优化", "多模态", "评测与基准", "语言模型"],
  icon: "🤖",
  authors: ["OpenAI"],
  venue: "arXiv",
  year: 2023,
  arxivUrl: "https://arxiv.org/abs/2303.08774",
  sourceUrl: "https://arxiv.org/pdf/2303.08774",
} satisfies Paper;
export default paper;
