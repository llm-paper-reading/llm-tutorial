import type { Report } from "@/lib/posts";

const report = {
  slug: "ai-cuda-compiler-optimization",
  title: "AI CUDA 算子优化与编译器优化：从 Kernel 到 Graph 的领域地图",
  navTitle: "CUDA 与编译器",
  desc: "从 FlashAttention、FlashAttention-3、FlashInfer、TVM、TileLang 等关键论文出发，梳理 AI CUDA 算子优化与编译器优化的完整版图：IO-aware kernel、GEMM/低精度、DSL、图优化、自动调优、推理引擎、自动 kernel 生成与必读工程报告。",
  tags: ["技术趋势", "基础结构"],
  icon: "⚙️",
  date: "2026-12",
  scope: "CUDA kernel · DL compiler · 40 篇论文与报告",
} satisfies Report;

export default report;
