import type { Paper } from "@/lib/papers";

const paper = {
  slug: "flash-attention-3",
  title: "FlashAttention-3：Hopper 上的异步与低精度注意力",
  navTitle: "FlashAttention-3",
  paperTitle: "FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision",
  desc: "FlashAttention-3 论文精读：针对 H100 的 TMA、WGMMA 与 FP8，使用 warp specialization、pingpong 调度、GEMM-softmax 两级流水，以及块量化与非相干处理降低 FP8 误差。FP16 最高 740 TFLOPs/s（约 75% 利用率）、较 FlashAttention-2 提速 1.5–2.0×；FP8 接近 1.2 PFLOPs/s，数值误差比 per-tensor FP8 基线低 2.6×。",
  motivation: "FlashAttention-2 在 H100 上只有约 35% 利用率，既没有充分使用 Hopper 的 TMA、WGMMA 等异步原语，也没有利用 FP8 的低精度吞吐。FlashAttention-3 通过 warp specialization、GEMM-softmax 流水与 FP8 块量化/非相干处理，把异步和低精度真正纳入 attention 算法设计，在保持精度的同时逼近 Hopper 的理论性能。",
  tags: ["注意力机制", "GPU 算子", "推理优化", "高效训练", "长上下文"],
  icon: "🔥",
  authors: ["Jay Shah", "Ganesh Bikshandi", "Ying Zhang", "et al."],
  venue: "arXiv 2024",
  year: 2024,
  arxivUrl: "https://arxiv.org/abs/2407.08608",
  sourceUrl: "https://arxiv.org/pdf/2407.08608",
  codeUrl: "https://github.com/Dao-AILab/flash-attention",
} satisfies Paper;

export default paper;
