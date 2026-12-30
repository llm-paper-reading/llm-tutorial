import type { Paper } from "@/lib/papers";

const paper = {
  slug: "deepgemm",
  title: "DeepGEMM：DeepSeek 的统一 Tensor Core Kernel 库",
  navTitle: "DeepGEMM",
  paperTitle: "DeepGEMM: Clean and Efficient BLAS Kernel Library on GPU",
  desc: "DeepGEMM 工程报告精读（非论文）：面向 Hopper/Blackwell 的 tensor core kernel 库，覆盖 FP8/FP4/BF16 dense GEMM、MoE grouped/masked GEMM、Mega MoE 融合通信、DeepSeek-V3.2 lightning indexer 的 MQA logits，以及 DeepJIT 运行时编译与 SM90/SM100 scaling factor 布局。官方报告 H800 上最高 1550 TFLOPS。",
  motivation: "大模型训练和推理里的 GEMM 形态高度碎片化：dense 与 MoE grouped GEMM、不同精度、不同布局、动态 token 数，传统模板库难以同时兼顾简洁与性能。DeepGEMM 用少量核心 kernel、运行时 DeepJIT 与统一的 scaling factor / TMA 布局，把 dense、MoE、indexer 与 Mega MoE 等场景收敛到一套轻量 CUDA 实现。",
  tags: ["DeepSeek 系列", "GPU 算子", "推理优化", "量化", "基础架构"],
  searchKeywords: ["DeepSeek", "DeepJIT", "FP8", "FP4", "UE8M0", "grouped GEMM", "Mega MoE", "MQA logits", "scaling factor"],
  icon: "🧮",
  authors: ["DeepSeek-AI"],
  venue: "DeepSeek 开源项目 / 技术报告",
  year: 2025,
  date: "2025-02",
  sourceType: "report",
  sourceUrl: "https://github.com/deepseek-ai/DeepGEMM",
  codeUrl: "https://github.com/deepseek-ai/DeepGEMM",
} satisfies Paper;

export default paper;
