import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "is-paper",
    question: "FlashMLA 是论文吗？为什么收录在论文精读？",
    answer: [
      "不是学术论文，而是 DeepSeek 开源的 MLA / Sparse Attention kernel 库，以及配套的技术 deep-dive 报告。",
      "本站的论文精读也收录技术报告、官方博客和开源项目；FlashMLA 的核心材料是 README、docs 下的 deep-dive 与性能报告，所以按「工程报告」归入精读区。"
    ],
    takeaway: "读 FlashMLA 要看版本、硬件和 KV 格式，而不是找固定论文 PDF。"
  },
  {
    id: "compute-bound",
    question: "为什么 MLA decoding 在 DeepSeek 的场景里是 compute-bound？",
    answer: [
      "MLA decode 类似 MQA：128 个 query head 共享 1 个 key head，每个 KV token 会被多个 query head 复用。",
      "在 h_q=128、s_q=1、无张量并行时，算术强度约为 2 h_q s_q = 256 FLOPs/byte；H800 的实际算力/带宽比约为 865 TFLOPS / 3.35 TB/s ≈ 258，因此 kernel 进入 compute-bound。"
    ],
    takeaway: "当 query head 足够多时，decode 也可能不是 memory-bound。"
  },
  {
    id: "seesaw",
    question: "seesaw 调度和 FlashAttention-3 的 pingpong 有什么不同？",
    answer: [
      "FA3 的 pingpong 需要两个 warpgroup 各自持有完整输出矩阵；但 MLA 的 64×512 输出需要 32,768 个寄存器，SM 总共只有 65,536 个，放不下两份。",
      "FlashMLA 把输出竖直拆成 O_L 和 O_R，每个 warpgroup 各持一半；再交错执行 K0/K1 的 qK、softmax、缩放和半块 V 的更新，达到类似 pingpong 的 CUDA Core / Tensor Core 重叠。"
    ],
    takeaway: "seesaw 是在寄存器约束下实现 pingpong 效果的一种变体。"
  },
  {
    id: "fp8-kv",
    question: "DeepSeek-V3.2 的 FP8 KV cache 怎么存？为什么会出现 dequantization-bound？",
    answer: [
      "每个 token 的前 512 个元素用 1×128 tile 量化：512 个 FP8 + 4 个 FP32 scale；后 64 个 RoPE 元素保留 BF16，共 656 字节/token。",
      "H800 不能直接把 FP8 cast 到 BF16，需要 FP8→half→FP32→BF16 再乘 scale，约 50 cycles/token；而该 token 的 MMA 只需约 34 cycles，所以反量化成了瓶颈。"
    ],
    takeaway: "低精度 KV cache 的难点往往在 dequantize kernel，而不在 MMA 本身。"
  },
  {
    id: "crossover",
    question: "crossover 和分布式 shared memory 解决了什么问题？",
    answer: [
      "两个 CTA 处理同一个 query token 的不同 64 个 query head，本来会重复加载、反量化同一份 KV。",
      "crossover 让每个 CTA 只加载并反量化一半 KV，再通过 Hopper 的 Distributed Shared Memory 和 st.async 把结果写到另一个 CTA 的 shared memory；用 cluster transaction barrier 同步后，两边都有完整 K/V。"
    ],
    takeaway: "跨 CTA 共享反量化结果，把稀疏 FP8 decode 从 250 提升到 410 TFLOPS。"
  },
  {
    id: "breaking",
    question: "为什么 FlashMLA 的版本兼容性要特别小心？",
    answer: [
      "2026.09.30 的版本移除了 Hopper 架构与早期模型（DeepSeek V3 / V3.2 / V4.0）支持，并改变了 FP8/FP4 KV cache 格式。",
      "因此按旧接口或旧模型使用新版本会不兼容，需要切回旧 commit；同时不同硬件（Hopper / SM100 / Ascend 950）支持的 kernel 和性能也不同。"
    ],
    takeaway: "FlashMLA 是快速演进的工程库，复现实验时必须固定 commit 和硬件。"
  }
];

export default faq;
