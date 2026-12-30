import type { Paper } from "@/lib/papers";

const paper = {
  slug: "flashmla",
  title: "FlashMLA：DeepSeek 的 MLA Attention Kernel 与 Sparse Attention",
  navTitle: "FlashMLA",
  paperTitle: "FlashMLA: Efficient MLA Decoding Kernels",
  desc: "FlashMLA 工程报告精读（非论文）：DeepSeek 的 MLA / Sparse Attention kernel 库。从 Hopper dense MLA 的 seesaw 调度，到 DeepSeek-V3.2 的 FP8 sparse decode（crossover + 分布式 shared memory），再到 DeepSeek-V4.1 的 FP8/FP4 KV cache、norm+RoPE+attention+RoPE+cast 融合 kernel 与 Ascend NPU 支持。",
  motivation: "MLA decoding 在 128 个 query head、无张量并行时算术强度很高，瓶颈在计算而不在访存；FlashAttention-3 的 pingpong 又因 64×512 输出独占 32768 个寄存器而放不下两份输出矩阵。FlashMLA 用 seesaw 调度把输出拆成 O_L/O_R 交给两个 warpgroup 交错执行，后来又用 FP8 KV cache、crossover + 分布式 shared memory 与融合小 kernel 支撑稀疏 attention 和 V4.1 推理。",
  tags: ["DeepSeek 系列", "注意力机制", "GPU 算子", "推理优化", "基础架构", "长上下文"],
  searchKeywords: ["DeepSeek", "MLA", "MTP", "DSA", "FP8 KV cache", "FP4", "seesaw", "DSM", "Ascend"],
  icon: "🐋",
  authors: ["DeepSeek-AI"],
  venue: "DeepSeek 开源项目 / 技术报告",
  year: 2025,
  date: "2025-02",
  sourceType: "report",
  sourceUrl: "https://github.com/deepseek-ai/FlashMLA",
  codeUrl: "https://github.com/deepseek-ai/FlashMLA",
} satisfies Paper;

export default paper;
