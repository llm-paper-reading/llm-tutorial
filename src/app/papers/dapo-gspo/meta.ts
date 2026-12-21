import type { Paper } from "@/lib/papers";
const paper = {
  slug: "dapo-gspo",
  title: "DAPO 与 GSPO：GRPO 的两个修正",
  navTitle: "DAPO 与 GSPO",
  paperTitle: "DAPO: An Open-Source LLM Reinforcement Learning System at Scale",
  desc: "DAPO 用 decoupled clip、dynamic sampling、token-level PG loss 与 overlong reward shaping，在 Qwen2.5-32B 上把 AIME 2024 做到 50 分；GSPO 把重要性比从 token 级改成序列级，稳定 MoE RL，并用于 Qwen3。",
  motivation: "GRPO 在长 CoT RL 里会遇到熵塌缩、无效样本、长度偏置与 MoE 不稳定。DAPO 与 GSPO 分别从「采样/裁剪/损失粒度」和「序列级重要性比」两个方向修正 GRPO，让大规模 RL 更稳定、更可复现。",
  tags: ["强化学习", "推理优化", "策略优化", "语言模型", "评测与基准"],
  icon: "🎯",
  authors: ["ByteDance Seed", "Tsinghua AIR", "Qwen Team"],
  venue: "arXiv",
  year: 2025,
  arxivUrl: "https://arxiv.org/abs/2503.14476",
  sourceUrl: "https://arxiv.org/pdf/2503.14476",
} satisfies Paper;
export default paper;
