import type { Paper } from "@/lib/papers";

const paper = {
  slug: "flashinfer",
  title: "FlashInfer：面向 LLM Serving 的可定制 Attention Engine",
  navTitle: "FlashInfer",
  paperTitle: "FlashInfer: Efficient and Customizable Attention Engine for LLM Inference Serving",
  desc: "FlashInfer 论文精读：用统一 block-sparse 格式表示 paged KV、radix tree、sparse mask 与共享前缀，用可组合视图减少 KV 读取，再通过 JIT attention 模板生成不同变体 kernel，并用兼容 CUDA Graph 的负载均衡调度处理动态请求。集成 SGLang、vLLM、MLC-Engine；相比 compiler backends 降低 29–69% ITL，长上下文延迟降 28–30%，并行生成提速 13–17%。",
  motivation: "LLM serving 的 attention 同时面对异构 KV cache（paged、radix tree、共享前缀）、不同 attention 变体和动态请求长度，单一静态 kernel 很难覆盖，服务框架往往为每种场景手写特化实现。FlashInfer 把统一 KV 表示、可组合格式、JIT kernel 模板和动态负载均衡调度组合成一个可定制的 attention engine，让不同 serving 场景复用同一套高性能基础设施。",
  tags: ["注意力机制", "GPU 算子", "推理优化", "基础架构", "长上下文"],
  icon: "🧩",
  authors: ["Zihao Ye", "Lequn Chen", "Ruihang Lai", "et al."],
  venue: "MLSys 2025",
  year: 2025,
  arxivUrl: "https://arxiv.org/abs/2501.01005",
  sourceUrl: "https://arxiv.org/pdf/2501.01005",
  codeUrl: "https://github.com/flashinfer-ai/flashinfer",
} satisfies Paper;

export default paper;
