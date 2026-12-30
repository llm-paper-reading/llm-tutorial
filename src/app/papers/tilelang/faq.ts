import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "what-is-tilelang",
    question: "TileLang 的定位是什么？",
    answer: [
      "TileLang 是一个 Python-like 的 tile 级 DSL，面向 AI kernel 编写：用户描述 tile 在 global / shared / register 之间的数据流和调度注解。",
      "它复用 TVM IR 做 lowering，目标是在 Triton 的易用性和手写 CUDA 的细粒度控制之间取得平衡。"
    ],
    takeaway: "TileLang 让用户写数据流，让编译器处理大部分布局与流水细节。"
  },
  {
    id: "decouple",
    question: "TileLang 怎么理解「dataflow 与调度解耦」？",
    answer: [
      "`T.copy`、`T.gemm`、`T.reduce` 等 tile 操作描述数据如何流动；`T.Parallel`、`T.Pipelined`、`T.annotate_layout`、`T.use_swizzle` 描述并行、流水和布局。",
      "这种解耦让用户先写清楚的算法数据流，再按需叠加调度提示；编译器则可以自动推断线程绑定和 layout。"
    ],
    takeaway: "数据流和调度空间分离，同时调度仍可组合。"
  },
  {
    id: "layout-inference",
    question: "Layout inference 做了什么？",
    answer: [
      "根据 tile 操作和 buffer 分配，自动推断 fragment/tile 如何映射到线程、warp 和寄存器布局。",
      "用户不需要手写每个线程的索引；专家仍可以通过 `T.annotate_layout` 指定布局，避免 bank conflict 或匹配 Tensor Core 指令。"
    ],
    takeaway: "自动推断降低门槛，显式注解保留专家控制。"
  },
  {
    id: "hopper",
    question: "TileLang 如何利用 Hopper 的硬件特性？",
    answer: [
      "它可以通过 `T.Pipelined` 自动生成多级流水，并在 Hopper 上使用 TMA（`cp.async.bulk`）和 WGMMA（`wgmma.mma_async`）。",
      "在 FlashAttention 实验中，TileLang 能表达与 FlashAttention-3 类似复杂的流水和 warp specialization，同时代码长度更短。"
    ],
    takeaway: "TileLang 不是简单封装，而是能生成 Hopper 级别的高性能调度。"
  },
  {
    id: "results",
    question: "TileLang 的实验成绩怎么读？",
    answer: [
      "FlashAttention 相对 FA3 / Triton / PyTorch 分别报告 1.36× / 1.41× / 1.70×；MLA 用约 70 行 Python 达到 FlashMLA 约 98% 性能。",
      "这些是特定模型、序列长度、GPU（H100 / MI300X 等）和实现版本的测量，不能直接当作所有 kernel 的通用倍数。"
    ],
    takeaway: "TileLang 的强项是复杂 attention kernel 的可编程性与性能平衡。"
  },
  {
    id: "limitations",
    question: "TileLang 还有哪些未解决的问题？",
    answer: [
      "用户仍需理解 tile、shared memory、fragment 等硬件概念；当前主要覆盖 NVIDIA / AMD GPU。",
      "动态 shape 调优、自举 kernel 库、分布式通信原语、代价模型等仍是未来工作。"
    ],
    takeaway: "TileLang 是中间层，不是完全自动的 kernel 生成器。"
  }
];

export default faq;
