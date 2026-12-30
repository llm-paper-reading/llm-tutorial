import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "why-tvm",
    question: "已经有 cuDNN / cuBLAS 等算子库，为什么还需要 TVM？",
    answer: [
      "厂商库只覆盖少数主流硬件和预定义算子；新硬件、新算子或融合模式往往没有高效实现。",
      "TVM 通过图重写 + 算子调度 + 自动调优，为多种硬件自动生成接近手写库性能的代码，而不是依赖每个厂商维护一套算子库。"
    ],
    takeaway: "TVM 追求的是跨硬件的性能可移植性。"
  },
  {
    id: "te-schedule",
    question: "什么是「算法与调度分离」？",
    answer: [
      "Tensor Expression 描述算子算什么，schedule primitives 描述怎么算：tile、split、reorder、fuse、绑定线程、缓存到 shared memory 等。",
      "同一个算子定义可以生成大量 low-level loop program，编译器可以搜索，也能把调度策略迁移到不同硬件。"
    ],
    takeaway: "把计算定义和硬件调度解耦，是 TVM 自动调优的关键。"
  },
  {
    id: "cost-model",
    question: "TVM 的机器学习代价模型怎么工作？",
    answer: [
      "模型根据低层程序的调度配置预测性能，从少量真实硬件测量中学习，再指导搜索更大的配置空间。",
      "相比纯黑盒 auto-tuning，learned cost model 能用更少测量找到好配置，并随着测量数据增加继续改进。"
    ],
    takeaway: "用学习模型减少硬件测量次数，是自动调优效率的关键。"
  },
  {
    id: "graph-rewrite",
    question: "TVM 的图级优化包括哪些？",
    answer: [
      "包括 operator fusion、代数化简、常量折叠和静态内存规划等。",
      "图优化和算子级代码生成联动：例如先融合多个算子，再由调度决定融合后的循环如何分块、如何用 shared memory。"
    ],
    takeaway: "高层图优化和低层算子优化不能割裂。"
  },
  {
    id: "results",
    question: "TVM 的 1.2–3.8× 加速是什么口径？",
    answer: [
      "论文在 server GPU、嵌入式 GPU、ARM A53 CPU 和 FPGA 后端上评测，相对现有框架及其手写算子库比较。",
      "不同模型、算子与后端加速比不同，1.2–3.8× 是跨评测集合的范围，不代表每个负载都固定提升这么多。"
    ],
    takeaway: "看编译器性能要同时看后端、模型、算子类型和 baseline。"
  },
  {
    id: "limitations",
    question: "TVM 在 LLM 时代有哪些局限？",
    answer: [
      "原始 TVM 更偏向静态或较规则的模型，对 LLM 的变长 batch、KV cache、动态 shape 支持需要额外扩展。",
      "自动调优的搜索和测量成本仍高；attention、paged KV、MoE 通信等 LLM 专用算子也需要更贴近 tile/硬件的抽象，后来的 TileLang 等工作对此做了补充。"
    ],
    takeaway: "TVM 奠定范式，但 LLM 的动态性和专用算子需要下一代编译器继续解决。"
  }
];

export default faq;
