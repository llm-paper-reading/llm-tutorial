import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "ced-prefill",
    question: "CED 是怎么让 prefill 只激活 8B 参数的？",
    answer: [
      "CED（Causal Encoder-Decoder）把 40 层 Transformer 切成 20 层因果编码器加 20 层解码器。对全局注意力，解码器第 l 层的 KV 不再由本层隐藏状态生成，而是从编码器最后一层的输出 H_{L/2} 经可学习投影得到，压缩权重同样来自 H_{L/2}。因此 prefill 阶段只需要跑完前 20 层编码器，就能拿到后 20 层全局注意力要用的 KV。",
      "解码阶段仍要跑完整 40 层，所以激活参数是 prefill 8B、decode 16B，而不是所有阶段都 8B。SWA 仍然逐层计算局部 KV；为了不让 prefill 为 SWA 重算整段上下文，论文用 Decoder SWA Bounded Replay 只对最后 n_win 个 token 做 SWA prefill。对 N 远大于 n_win 的序列，prefill 复杂度从 O(NL) 降到约 O(NL/2)。"
    ],
    bullets: [
      "全局注意力：解码器 KV 由编码器最后一层投影复用。",
      "局部注意力：SWA 仍逐层计算，prefill 只重放最后 n_win 个 token。",
      "结果是 prefill 约减半，decode 仍承担完整计算。"
    ],
    takeaway: "CED 把全局 KV 的计算前置到编码器，一次算完、后半段复用。"
  },
  {
    id: "ced-depth-cost",
    question: "解码器复用编码器的 KV，会不会损失表达能力？",
    answer: [
      "这是论文自己列出的取舍。复用只发生在全局注意力的 KV 上，SWA 仍逐层计算，论文的意图是用逐层局部注意力保留生成深度。代价是解码器的全局注意力不再拥有每层独立的 KV，它能表达的内容受编码器最后一层表示的限制。",
      "页面也把这一点写进局限：减少的是 prefill 计算，但可能限制解码器全局注意力的表达深度，而 SWA 的补偿不是免费的。论文没有给出与全量 KV 的逐任务对照，所以「损失到底多大」目前无法从这份材料判断。"
    ],
    bullets: [
      "复用范围：只有全局注意力 KV，SWA 不在其中。",
      "补偿手段：用逐层 SWA 保留局部生成深度。",
      "未验证项：与全量 KV 的逐任务精度对照。"
    ],
    takeaway: "CED 换来 prefill 减半，付出的是解码器全局 KV 的独立性。"
  },
  {
    id: "csa2-modes",
    question: "CSA2 的 Full、Reindex、Reuse 三种模式分别在做什么？",
    answer: [
      "三者是跨层复用的三档。Full 完整计算本层的 KV 与 Top-K 索引；Reindex 复用前一层的全局 KV，但用自己的 indexer query 重新选 Top-K；Reuse 直接复用前一层的 KV 和 Top-K 索引，本层只做稀疏注意力。",
      "复用程度越高，省下的计算和存储越多，但本层对「该看哪些 token」的控制越弱。论文报告 Reuse 模式下 prefill 和 decode 分别只需要约 15 和 11 个 kernel，说明这条路径的工程收益是实打实的。页面没有说明每一层具体用哪种模式、按什么规则分配。"
    ],
    bullets: [
      "Full：KV 和索引都自己算。",
      "Reindex：复用 KV，索引自己重选。",
      "Reuse：KV 和索引都复用，只做稀疏注意力。"
    ],
    takeaway: "三档模式在「省多少」与「本层保留多少选择权」之间滑动。"
  },
  {
    id: "csa2-vs-gqa-mla",
    question: "CSA2 和 GQA、MLA 是不是同一类 KV 压缩？",
    answer: [
      "不是同一维度的压缩。GQA 和 MLA 主要压的是头维度，减少 KV 头数或把 KV 投影到低秩潜空间；CSA2 是在这个基础上继续从序列维度和层维度压。",
      "所以 CSA2 不是替代 GQA/MLA，而是叠加在它们之上：先有头维度的压缩，再谈跨 token 和跨层的复用。再叠加 FP4 主 KV cache，才把全局 KV 压到 890 字节/token。"
    ],
    bullets: [
      "头维度：GQA/MLA 减少 KV 头数或做低秩投影。",
      "序列维度：每 m 个 token 压缩成一个条目。",
      "层维度：后面的层复用前面层的 KV 与 Top-K 索引。",
      "数值精度：FP4 主 KV cache 再压一层。"
    ],
    takeaway: "GQA/MLA 压头，CSA2 压序列与层，FP4 压精度，三者叠加。"
  },
  {
    id: "kv-bytes-accounting",
    question: "890 字节/token 和持久化 KV 约 1/8 是同一个口径吗？",
    answer: [
      "不是。890 字节/token 指的是全局 KV cache 的每 token 占用，约为 DeepSeek-V4-Flash 的 1/4；持久化 KV 指的是落到 SSD 或 host memory 的那部分，通过 SWA Bounded Replay 进一步降到 V4-Flash 的约 1/8。两个数字的基准都是 V4-Flash，但统计对象不同。",
      "读这类数字要先问三件事：算的是哪部分 KV（全局还是含 SWA）、分母是谁、是否包含索引等辅助结构。页面只给了这两个比值，没有给出绝对容量随上下文长度变化的曲线，所以不能直接外推「1M 上下文一共占多少 GB」。"
    ],
    bullets: [
      "1/4：全局 KV 每 token 占用相对 V4-Flash 的比值。",
      "1/8：持久化到 SSD 或 host memory 的部分相对 V4-Flash 的比值。"
    ],
    takeaway: "1/4 说的是全局 KV 的每 token 占用，1/8 说的是持久化部分，别混成一个数。"
  },
  {
    id: "fp4-kv-risk",
    question: "FP4 KV 的收益很直接，风险在哪里？",
    answer: [
      "收益是每 token 的字节数显著下降，这是把全局 KV 压到 890 字节/token 的关键一步。论文称训练中使用 FP4 只带来很小的性能退化。",
      "但页面把「FP4 KV 的稳定性」列为局限：报告缺少不同任务、不同上下文长度下的细粒度鲁棒性分析。对长上下文检索类任务，KV 的数值误差会进入注意力打分，边际退化不等于所有场景都安全。"
    ],
    takeaway: "FP4 KV 的平均退化很小，但长上下文下的尾部风险还没有被细粒度验证。"
  },
  {
    id: "active-params-misconception",
    question: "552B 骨干加 196B Engram，是不是每 token 要激活 748B？",
    answer: [
      "不是。552B 是骨干参数总量，196B 是 Engram 参数，一种稀疏访问的条件记忆，两者都不是每 token 的激活量。论文给出的激活是 prefill 8B、decode 16B。",
      "这正是 CED 的直接结果：prefill 只算编码器，decode 才需要解码器的完整计算。把总参数当成激活参数，会同时高估训练成本和推理成本。"
    ],
    bullets: [
      "552B：骨干参数总量，决定容量。",
      "196B：Engram 条件记忆参数，稀疏访问。",
      "8B / 16B：prefill 与 decode 阶段各自的激活量，决定成本。"
    ],
    takeaway: "总参数看容量，激活参数看成本，这里是 8B/16B。"
  },
  {
    id: "vs-minimax-m4",
    question: "和 MiniMax-M4 的长上下文路线相比，差别在哪？",
    answer: [
      "两者都在压 KV，但压的位置不同。V4.1-Flash 走 CED 加跨层 KV 复用再加 FP4，重点是降低每 token 要存多少 KV；MiniMax-M4 走 MSA2 稀疏注意力加 MFlashKV SSD 卸载，重点是每次只看多少 KV、以及 KV 放在哪里。",
      "前者假设 KV 仍然留在 HBM，只是变得更小；后者假设 HBM 装不下，要把工作集从 SSD 拉回来。两条路线对硬件的要求不同，不能只比谁压得更狠。"
    ],
    takeaway: "一个压每 token 的存量，一个压每次的读取量和存放位置。"
  },
  {
    id: "post-training-no-new-algo",
    question: "后训练没有引入新算法，说明这项工作创新不足吗？",
    answer: [
      "不能这么读。论文明确说后训练沿用 DeepSeek-V4 的 SFT → RL → OPD 流程，变化主要在数据管线：大规模自动合成、环境构建，以及逐步扩展 RL 的数据、任务与 rollout 规模。",
      "这更像一个工程判断：当基座和数据管线足够强时，后训练可以保持简单。代价是复现门槛转移到了数据侧，而数据管线往往比算法更难复现，页面也把这一点列为局限。"
    ],
    takeaway: "算法不变不等于没有创新，创新被挪到了数据和环境构建上。"
  }
];

export default faq;
