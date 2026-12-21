import type { Paper } from "@/lib/papers";

const paper = {
  slug: "minimax-code",
  title: "MiniMax Code：harness 工程与 agent 效率",
  navTitle: "MiniMax Code",
  paperTitle: "MiniMax Code: Harness Engineering for Agent Efficiency",
  desc: "同一个 M4 checkpoint 跑 8 种 coding harness、230 个任务：头部分数收敛到 1.31 个百分点内，但每任务 token 成本最多差 2.8 倍。MiniMax Code 用 Token / Attention / Leverage 三层效率框架，把每任务 token 从 48.2M 降到 20.7M。",
  motivation: "harness 常被视为模型的薄包装，但同样的模型换一个 harness，token 账单可能差三倍，人工盯盘成本也会被转嫁。MiniMax Code 的动机是把 harness 当成一等工程对象，用「被接受的工作 / 稀缺资源」定义全系统效率。",
  tags: ["MiniMax 系列", "Agentic 训练", "推理优化", "代码生成", "工具使用", "评测与基准"],
  icon: "🛠️",
  authors: ["MiniMax Code Team"],
  venue: "arXiv",
  year: 2026,
  arxivUrl: "https://arxiv.org/abs/2612.13801",
  sourceUrl: "https://arxiv.org/pdf/2612.13801",
  codeUrl: "https://github.com/MiniMax-AI/minimax-code",
} satisfies Paper;

export default paper;
