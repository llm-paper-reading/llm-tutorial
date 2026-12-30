import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "gemm-tiling",
  title: "GEMM 与 Tiling：从矩阵乘到高性能 GPU Kernel",
  navTitle: "GEMM 与 Tiling",
  desc: "从矩阵乘 FLOPs 与访存出发，讲清为什么 GEMM 需要 tiling、A/B tile 如何在 SMEM 与寄存器中复用、Tensor Core / WGMMA / 低精度 GEMM、split-K / Stream-K，以及 tiling 在 FlashAttention 与 DeepGEMM 中的体现。",
  category: "推理与系统",
  icon: "🧮",
} satisfies Tutorial;

export default tutorial;
