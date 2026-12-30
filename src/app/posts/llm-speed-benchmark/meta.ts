import type { Report } from "@/lib/posts";

const report = {
  slug: "llm-speed-benchmark",
  title: "LLM 推理速度 benchmark：卡、模型与优化策略",
  navTitle: "LLM 推理速度",
  desc: "同样 8B，H100 与 H200 能差多少？70B、405B 要几张卡？用 TensorRT-LLM 官方数据和 vLLM / SGLang / 量化 / 投机解码论文，拆解 tokens/s 的口径、硬件匹配与优化提速。",
  tags: ["技术趋势", "评测与分析"],
  icon: "⚡",
  date: "2026-12",
  scope: "H100/H200/B200 · 8B–405B · 推理优化策略",
} satisfies Report;

export default report;
