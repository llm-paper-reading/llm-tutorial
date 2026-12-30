import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "what-is-flashinfer",
    question: "FlashInfer 与 FlashAttention 是什么关系？",
    answer: [
      "FlashAttention 主要解决单次 attention 的 IO-aware 融合和硬件利用率；FlashInfer 是一个面向 LLM serving 的 attention engine。",
      "FlashInfer 处理的是大量异构请求：不同 KV cache 布局、不同 attention 变体、动态 query/KV 长度和 CUDA Graph 约束。它更像 kernel + compiler + runtime 的系统方案。"
    ],
    takeaway: "FA 优化「一个 kernel」，FlashInfer 优化「一套服务的 attention 供给」。"
  },
  {
    id: "bsr",
    question: "为什么用 block-sparse 格式来统一 KV cache？",
    answer: [
      "paged KV、radix tree 共享前缀、稀疏 mask 都可以表示成块稀疏矩阵：连续页是普通块，共享前缀是共享块，树解码/稀疏注意力是带 mask 的块。",
      "BSR 的块大小可以按应用调整，既支持细粒度稀疏，也能对齐 Tensor Core / WGMMA 指令，避免为每种 KV 布局单独写 kernel。"
    ],
    takeaway: "统一的数据表示是支持多种 serving 场景的前提。"
  },
  {
    id: "jit",
    question: "FlashInfer 的 JIT compiler 怎么支持 attention 变体？",
    answer: [
      "它把 attention 模板化，用户提供 Query/Key/ValueTransform、OutputTransform、LogitsTransform、LogitsMask 等 functor。",
      "JIT 编译器把这些 functor 插入 CUDA 模板并编译成 custom op；RoPE、归一化、投影等也可以融合进 attention kernel。"
    ],
    takeaway: "变体只写差异部分，公共的 kernel 骨架复用。"
  },
  {
    id: "scheduler",
    question: "负载均衡调度器如何兼容 CUDA Graph？",
    answer: [
      "调度器按 lq、lkv 估算每个工作块的成本，把 KV 分块分配给最空闲的 CTA，产生确定的 work queue 和 reduction map。",
      "长 KV 拆出的 partial attention 用 contraction kernel 聚合；调度计划每步在 CPU 计算后复制到 GPU workspace，persistent kernel 使用固定 grid size，因此可以被 CUDA Graph 捕获。"
    ],
    takeaway: "动态调度和静态 CUDA Graph 可以通过预计算计划与固定 grid 共存。"
  },
  {
    id: "results",
    question: "FlashInfer 的主要实测收益是什么？",
    answer: [
      "相对 compiler backends，ITL 降低 29–69%；长上下文推理延迟降低 28–30%；并行生成场景提速 13–17%。",
      "它已被 vLLM、SGLang、MLC-Engine 等 serving 框架集成，说明其收益不只停留在单 kernel benchmark。"
    ],
    takeaway: "评价 attention engine 要看端到端 ITL/TTFT，而不只是 kernel FLOPs。"
  },
  {
    id: "cost",
    question: "FlashInfer 的调度和 JIT 有什么代价？",
    answer: [
      "每类 attention 变体都需要 JIT 编译和缓存，变体组合多时编译时间和维护复杂度会增加。",
      "动态调度每个生成步要在 CPU 计算计划并拷贝到 GPU，虽然可复用于所有层，但仍有一定开销；需要 workspace buffer 和自定义内存布局约束。"
    ],
    takeaway: "灵活性和性能来自更多系统组件，也带来编译、内存与集成复杂度。"
  }
];

export default faq;
