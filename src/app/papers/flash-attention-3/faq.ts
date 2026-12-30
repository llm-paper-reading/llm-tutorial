import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "why-35-percent",
    question: "FlashAttention-2 在 H100 上为什么只有约 35% 利用率？",
    answer: [
      "FA2 的算法核心仍是同步执行模型，没有显式利用 Hopper 的异步能力。",
      "实现主要使用 Ampere 时代指令，没有充分使用 TMA、WGMMA 和 FP8 Tensor Core；同时 softmax 的指数运算吞吐远低于矩阵乘，若不能与 GEMM 重叠就会拖慢整体。"
    ],
    takeaway: "硬件变了，算法和执行调度也要一起变。"
  },
  {
    id: "warp-specialization",
    question: "Warp specialization 在 FA3 里具体怎么分工？",
    answer: [
      "一个 CTA 内的 warp 被分为 producer 和 consumer：producer 只发 TMA 加载，把 Q/K/V tile 搬进 shared memory；consumer 只做 WGMMA 和 softmax 更新。",
      "两者通过环形 shared memory buffer 和 barrier 同步；Hopper 的 setmaxnreg 还可以在 warpgroup 间重新分配寄存器，让计算 warp 获得更多寄存器。"
    ],
    takeaway: "把数据搬运和计算拆给不同 warp，才能让 TMA 延迟被计算隐藏。"
  },
  {
    id: "pingpong",
    question: "Pingpong 调度解决了什么问题？",
    answer: [
      "只做 producer/consumer 分工，consumer 内部仍是 GEMM → softmax → GEMM 的串行链。",
      "Pingpong 让两个 warpgroup 交替执行，使一个 warpgroup 的 softmax 与另一个 warpgroup 的 GEMM 在时间上重叠，隐藏指数运算等非矩阵乘操作的低吞吐。"
    ],
    takeaway: "GEMM 和 softmax 不是简单排队，而是可以交错填满不同硬件单元。"
  },
  {
    id: "fp8-accuracy",
    question: "FA3 怎么降低 FP8 attention 的数值误差？",
    answer: [
      "块量化：每个 Br×d 或 Bc×d 的块用一个 scaling scalar，而不是整个 tensor 共用一个，能更好地适应局部数值范围。",
      "非相干处理：量化前把 Q、K 乘以随机正交矩阵（随机 ±1 对角矩阵与 Hadamard 矩阵的乘积），把离群值摊平；因为 (QM)(KM)^T = QK^T，不改变 attention 数学结果。"
    ],
    takeaway: "块量化 + Hadamard 变换把 FP8 RMSE 从 2.4e-2 降到 9.1e-3。"
  },
  {
    id: "layout",
    question: "为什么 FP8 WGMMA 需要额外的布局转换？",
    answer: [
      "FP8 WGMMA 只接受 k-major 操作数，而 V 在内存中通常按 head 维连续；FA3 在 kernel 内用 ldmatrix/stmatrix 做 V tile 的转置。",
      "FP8 WGMMA 的 FP32 accumulator 寄存器布局与下一段 GEMM 的 FP8 操作数布局也不一致，需要 byte permute 调整寄存器顺序。"
    ],
    takeaway: "低精度 kernel 的难点不只在数学，还在硬件指令的布局约束。"
  },
  {
    id: "limitations",
    question: "FA3 的主要局限是什么？",
    answer: [
      "论文主要面向 H100 的训练/前向 attention，LLM 推理场景和 persistent FP8 kernel 仍有优化空间。",
      "许多优化依赖 Hopper 的 TMA、WGMMA 和 FP8 特性，不同架构需要重新设计；低精度 attention 对大规模训练的影响也需进一步验证。"
    ],
    takeaway: "FA3 是 Hopper 时代的范式，不是跨所有硬件的通用 attention 实现。"
  }
];

export default faq;
