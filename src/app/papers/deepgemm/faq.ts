import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "is-paper",
    question: "DeepGEMM 是论文吗？",
    answer: [
      "不是学术论文，而是 DeepSeek 开源的 CUDA tensor core kernel 库；主要材料是 GitHub README、docs 和 DeepSeek 开源周发布说明。",
      "arXiv 上也有一篇叫 DeepGEMM 的论文，但讨论的是 CPU 低精度推理，与 DeepSeek 的 GPU DeepGEMM 不是同一个项目。"
    ],
    takeaway: "本站按「工程报告」把 DeepGEMM 放进精读区，而不是按论文。"
  },
  {
    id: "deepjit",
    question: "DeepJIT 在里面做什么？",
    answer: [
      "DeepGEMM 的 kernel 都在运行时由 DeepJIT 编译，安装时不需要 CUDA 编译，源码只保留少量核心 kernel 函数。",
      "DeepJIT 根据输入形状、精度、架构、layout 等参数生成并缓存 kernel；同时提供 JIT 缓存、PTX/SASS dump、寄存器 spill 检查等调试手段。"
    ],
    takeaway: "用运行时编译换取小源码和多架构适配，代价是首次编译和缓存管理成本。"
  },
  {
    id: "scaling-factor",
    question: "DeepGEMM 的 scaling factor 为什么这么复杂？",
    answer: [
      "低精度 GEMM 需要为 A/B 的每个块提供量化 scale；SM90 的 SF 是 FP32，SM100 要打包成 UE8M0（4 个指数塞进一个 int32），而且必须是 MN-major、TMA 16-byte 对齐。",
      "库提供 untransformed（每次调用时转换）和 pre-transformed（权重预先转换并缓存、激活由 cast kernel 直接产出）两条路径；生产上通常用后者避免额外 transform kernel。"
    ],
    takeaway: "低精度 GEMM 的性能很大程度取决于 scale 布局与转换路径。"
  },
  {
    id: "moe-grouped",
    question: "DeepGEMM 的 grouped GEMM 为什么只沿 M 轴分组？",
    answer: [
      "MoE 中不同 expert 共享相同的权重形状（N、K 固定），只是每个 expert 收到的 token 数不同，因此只需要沿 M 轴把 token 段拼接起来。",
      "DeepGEMM 提供 contiguous layout（训练前向/prefill）和 masked grouped GEMM（CUDA Graph 下的 decode，CPU 不知道各 expert token 数）等接口。"
    ],
    takeaway: "只分组 M 轴让实现更简单，也贴合 MoE 专家形状一致的特点。"
  },
  {
    id: "mqa-indexer",
    question: "DeepGEMM 为什么会有 MQA scoring kernel？",
    answer: [
      "DeepSeek-V3.2 的稀疏注意力使用 lightning indexer，需要为每个 query 对一段 KV 计算 weighted ReLU MQA logits。",
      "DeepGEMM 提供 non-paged（prefill）和 paged（decode）两类 MQA logits kernel，把 indexer 的 scoring 计算也纳入统一 GEMM kernel 库。"
    ],
    takeaway: "稀疏注意力的 indexer 评分也是一个独立的 kernel 优化对象。"
  },
  {
    id: "performance",
    question: "DeepGEMM 的 1550 TFLOPS 应该怎么读？",
    answer: [
      "这是官方在 2025-04-18 报告的 H800 上 GEMM 性能；初始开源周数据是 Hopper 上 1350+ FP8 TFLOPS。",
      "它是 kernel 级、特定硬件和形状的峰值，不是端到端模型吞吐，也不能直接外推到推理服务；不同 GPU、精度、布局和矩阵形状差异很大。"
    ],
    takeaway: "看 kernel 数字要同时看 GPU、精度、形状和测试条件。"
  }
];

export default faq;
