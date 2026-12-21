import type { Paper } from "@/lib/papers";

const paper = {
  slug: "chinchilla",
  title: "Chinchilla：计算最优的缩放定律",
  navTitle: "Chinchilla",
  paperTitle: "Training Compute-Optimal Large Language Models",
  desc: "在固定算力下同时缩放参数量与训练 token 数，发现最优比例约为每个参数 20 个 token；70B 的 Chinchilla 用 1.4T token 训练，全面超过 280B 的 Gopher，MMLU 提升 7% 以上。",
  motivation: "Kaplan 等人的缩放定律让业界倾向于把模型越做越大，却低估了训练数据量。Chinchilla 的动机是重新估计「给定算力，参数和数据各该多大」，把同样的预算花在更多 token 上。",
  tags: ["高效训练", "基础架构", "语言模型", "预训练", "缩放定律"],
  icon: "🐭",
  authors: ["Jordan Hoffmann", "Sebastian Borgeaud", "Arthur Mensch", "et al."],
  venue: "NeurIPS 2022",
  year: 2022,
  arxivUrl: "https://arxiv.org/abs/2203.15556",
  sourceUrl: "https://arxiv.org/pdf/2203.15556",
} satisfies Paper;

export default paper;
