import type { Paper } from "@/lib/papers";

const paper = {
  slug: "tilelang",
  title: "TileLang：面向 AI 系统的可组合分块编程模型",
  navTitle: "TileLang",
  paperTitle: "TileLang: A Composable Tiled Programming Model for AI Systems",
  desc: "TileLang 论文精读：把 dataflow 与调度空间（thread binding、layout、tensorize、pipeline）解耦，用 Python-like tile DSL 和可组合原语描述 kernel，再经 TVM IR 降低到 CUDA / HIP。FlashAttention 上相对 FlashAttention-3 / Triton / PyTorch 分别报告 1.36× / 1.41× / 1.70×；MLA 用约 70 行 Python 达到手写 FlashMLA 约 98% 的性能；GEMM 与厂商库持平。",
  motivation: "高性能 AI kernel 需要同时处理线程绑定、内存布局、张量化与流水线等低层调度，传统编译器把调度和计算混在一起，Triton 等 tile DSL 又缺少显式内存层级和布局控制。TileLang 将数据流与调度解耦，用可组合注解保留专家控制，同时把布局推断、流水线与硬件指令选择交给编译器。",
  tags: ["编译器优化", "GPU 算子", "推理优化", "基础架构", "高效训练"],
  icon: "🧱",
  authors: ["Lei Wang", "Yu Cheng", "Yining Shi", "et al."],
  venue: "arXiv 2025",
  year: 2025,
  arxivUrl: "https://arxiv.org/abs/2504.17577",
  sourceUrl: "https://arxiv.org/pdf/2504.17577",
  codeUrl: "https://github.com/tile-ai/tilelang",
} satisfies Paper;

export default paper;
