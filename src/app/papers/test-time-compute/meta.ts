import type { Paper } from "@/lib/papers";

const paper = {
  slug: "test-time-compute",
  title: "测试时计算扩展：让模型多想一会儿",
  navTitle: "Test-Time Compute",
  paperTitle: "Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters",
  desc: "在推理阶段分配更多计算：best-of-N、PRM 搜索、迭代修订，并按 prompt 难度选择最优策略；在简单/中等题上，测试时计算可以超过 14 倍大的模型，但难题仍然更依赖预训练参数。",
  motivation: "继续放大预训练参数越来越贵，而很多任务允许模型在推理时多采样、多验证、多修订。论文的动机是把「多想一会儿」变成一个可计算的缩放轴，并回答它什么时候比「换个更大的模型」更划算。",
  tags: ["推理优化", "基础架构", "语言模型", "评测与基准", "缩放定律"],
  icon: "⏳",
  authors: ["Charlie Snell", "Jaehoon Lee", "Kelvin Xu", "Aviral Kumar"],
  venue: "arXiv",
  year: 2024,
  arxivUrl: "https://arxiv.org/abs/2408.03314",
  sourceUrl: "https://arxiv.org/pdf/2408.03314",
} satisfies Paper;

export default paper;
