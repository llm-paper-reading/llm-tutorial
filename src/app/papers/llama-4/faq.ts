import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "total-vs-active-params",
    question: "Scout 和 Maverick 的激活参数都是 17B，总参数却差近 4 倍，这个账怎么算？",
    answer: [
      "MoE 的部署约束要分两本账：显存要装下总参数，单 token 算力主要按激活参数计。Scout 是 109B 总参 / 17B 激活、16 个专家；Maverick 是 400B 总参 / 17B 激活、128 个专家。两者每 token 的计算量接近，但 Maverick 需要大得多的显存放权重。",
      "按权重字节数粗算（不含 KV cache、激活值与框架开销）：Scout 的 109B 在 BF16 下约 218GB，INT4 下约 55GB，才可能放进单张 80GB H100；Maverick 的 400B 在 BF16 下约 800GB，FP8 下约 400GB，需要一台 8×H100 的 DGX host。官方模型卡也明确 Scout 以 BF16 发布、支持 on-the-fly INT4 量化，Maverick 同时提供 BF16 与 FP8。",
      "Behemoth 是另一回事：近 2T 总参、288B 激活，即使 FP8 也约 2TB，官方没有发布权重，也没有给部署方案，只把它当作教师模型。"
    ],
    bullets: [
      "总参数决定显存下限。",
      "激活参数更接近单 token 算力。",
      "量化格式决定能否压进单机。"
    ],
    takeaway: "MoE 用总参换容量、用激活参数换算力，两个数字不能混用。"
  },
  {
    id: "alternating-dense-moe",
    question: "Llama 4 为什么采用交替的 dense / MoE 层，而不是全部做成 MoE？",
    answer: [
      "官方给出的理由是推理效率：dense 层负责稳定的通用变换，MoE 层负责用更大的专家池扩容。交替堆叠让一部分层保持简单、可预测的计算路径，只在部分层上承担路由与专家并行的开销。",
      "这和 Llama 3 形成对比：Llama 3 是 dense 架构，Llama 4 全面转向 MoE。转向的收益是总容量可以远大于激活参数，代价是架构更复杂，训练与部署都要处理专家并行和负载均衡。",
      "需要保留的边界是：官方没有公开具体层数、交替间隔与每层专家配置，外界无法复核这种交替比例是否最优。能确认的只有 Maverick 的 MoE 层是 128 个 routed experts 加 1 个 shared expert，Scout 为 16 个 experts。"
    ],
    takeaway: "交替设计把扩容限制在部分层，用 dense 层保住推理效率。"
  },
  {
    id: "shared-expert-top1",
    question: "每个 token 同时经过 shared expert 和一个 routed expert，这种设计的好处是什么？",
    answer: [
      "Maverick 的公开描述是：每个 token 的 FFN 计算走两路，一路进入 shared expert，另一路被 router 送到一个 routed expert。也就是说 routed 部分是 top-1 路由，实际激活的是「1 个共享 + 1 个路由」，两路输出相加后进入下一层。",
      "这样拆分的好处是把所有 token 都要用的通用变换，与只有部分 token 需要的特化知识分开：共享专家承担跨 token 的通用模式，不占用路由容量；路由专家承担特化容量，router 只需要在特化专家之间做选择。这一设计在 DeepSeekMoE 中被系统化，Llama 4 的公开描述与它相似。",
      "边界是：Meta 没有披露路由损失、负载均衡与专家并行细节，也没有逐项说明 Scout 是否同样配置 shared expert，所以不能把 Maverick 的结构直接套到 Scout 上。"
    ],
    takeaway: "共享专家管通用、路由专家管特化，两者相加而不是互相替代。"
  },
  {
    id: "early-fusion",
    question: "early fusion 与「后期接 adapter」的区别是什么？视觉编码器为什么要单独训练？",
    answer: [
      "early fusion 指图像与视频帧 token 在输入阶段就与文本 token 进入同一个 Transformer 骨干，而不是在后期用 adapter 把视觉特征接到语言模型上。差别不只是接的位置，而是训练目标：视觉 token 参与语言建模的同一套下一 token 预测，跨模态关联在预训练阶段就被迫建立。",
      "代价是视觉 token 占用上下文预算，位置编码、图像分辨率与视频帧采样都要和长上下文一起设计。视觉侧也不是完全端到端联合训练：视觉编码器基于 MetaCLIP，单独训练，并与一个冻结的 Llama 对齐，目的是让视觉特征适配语言模型。",
      "图像数量有两个口径：官方博客说预训练中见过最多 48 张图像、后训练中测试到 8 张仍有良好结果；Maverick 模型卡写图像理解测试到 5 张输入图像。工程上应以模型卡为准，不要把「预训练见过 48 张」当成「生产环境可安全处理 48 张」。"
    ],
    takeaway: "early fusion 融合发生在输入与预训练目标，不是后期拼接。"
  },
  {
    id: "irope-mechanism",
    question: "iRoPE 是什么？为什么「不加位置编码的层」能帮助超长上下文？",
    answer: [
      "iRoPE 是官方对长上下文设计的概括：i 指 interleaved，部分注意力层不加位置编码，与使用 RoPE 的层交错堆叠；多数层仍用旋转位置编码承担常规的相对位置信息；推理时还会调整注意力温度来增强长度泛化；中训练阶段用长文档数据把 Scout 的上下文推到 256K，再靠长度泛化支持 10M。",
      "机制直觉是：纯 RoPE 在远超训练长度时会退化，而不带位置编码的层提供一条不依赖绝对位置的全局通路；两者交错，让模型在长序列上既保留局部顺序，又保留全局可达性。「i」也被官方解释为对 infinite context 的长期目标。",
      "这不是可复现的配方：官方没有公开交错比例、无位置编码层的具体位置与注意力掩码细节，只能把它当作机制描述。"
    ],
    takeaway: "iRoPE 用有位置层与无位置层交错，兼顾局部顺序与全局可达。"
  },
  {
    id: "10m-context-evidence",
    question: "10M 上下文的证据有多强？NLL 曲线能说明什么、不能说明什么？",
    answer: [
      "官方证据主要有两类：文本「大海捞针」检索，以及 Scout 在 1000 万 token 代码上累计平均负对数似然（NLL）随序列位置的变化。后者显示位置从 10 的 1 次方推进到 10 的 7 次方时，累计平均 NLL 持续下降并逐渐趋平，说明模型在极长序列上仍在利用后文信息，而不是在某个长度后彻底失忆。",
      "但这不能推出「10M 上下文里的任意事实都能被可靠检索」。NLL 是平均指标，几处关键信息的丢失会被大量常规 token 稀释；真实长文档任务还需要 needle、多跳、跨文档指代等评测，而官方只给了定性描述与这张曲线，没有完整的 10M 长上下文 benchmark 表。",
      "部署上还要把「模型支持长度」与「服务可用长度」分开：10M token 的 KV cache 随上下文线性增长，远不是权重显存能覆盖的量级，实际服务必须依赖分片、量化、稀疏或上下文缓存，官方没有承诺任何 provider 都能提供 10M。"
    ],
    takeaway: "NLL 曲线证明长序列上仍有语言建模信号，不等于 10M 检索可靠。"
  },
  {
    id: "light-sft-online-rl",
    question: "为什么后训练是「轻量 SFT + 在线 RL + 轻量 DPO」，而不是把 SFT/DPO 做重？",
    answer: [
      "官方给了一个反直觉的发现：SFT 与 DPO 都会过度约束模型，限制在线 RL 阶段的探索，尤其在推理、代码与数学上导致次优准确率。因此流程被设计成轻量 SFT 打底、大规模在线 RL 做主要提升、轻量 DPO 处理回复质量的边角案例。",
      "具体做法是：SFT 阶段用 Llama 模型作 judge，去掉超过 50% 被标记为「简单」的数据，只在更难的数据上做轻量监督微调；在线 RL 先用 pass@k 与难度分析挑困难 prompt，再持续用当前模型筛选、保留中等至困难样本，形成「训练—筛选—再训练」的在线循环。",
      "Behemoth 更激进：SFT 数据剪掉 95%，再配合大规模 RL 与动态过滤零优势 prompt。这说明在后训练里，SFT 与 DPO 更像稳定器，主要的能力增量交给在线 RL。"
    ],
    takeaway: "后训练把主要预算放在在线 RL，SFT/DPO 只做打底与收尾。"
  },
  {
    id: "codistillation-amortization",
    question: "codistillation 的「摊销教师前向」是什么意思？为什么能省算力？",
    answer: [
      "Behemoth 是近 2T 总参、288B 激活的教师，仍在训练、未发布权重，通过 codistillation 把能力迁移到 Scout 与 Maverick。蒸馏损失在训练中动态调整软目标与硬目标的权重。",
      "摊销教师前向指的是：在学生预训练阶段顺带计算蒸馏目标，避免为大部分训练数据重复跑教师前向；只有新增数据才单独跑 Behemoth 生成目标。教师前向的成本被摊进本来就要做的学生训练里，而不是每份数据都额外付一次。",
      "RL 侧配套重写为完全异步的在线 RL 框架，把不同模型分配到不同 GPU、按计算速度动态平衡资源，官方称相对旧框架带来约 10 倍训练效率提升。这说明大规模蒸馏与 RL 的瓶颈已经从单个 loss 转到环境吞吐、样本新鲜度与资源调度。"
    ],
    takeaway: "摊销的关键是把教师前向嵌进学生训练流程，而不是单独跑一遍。"
  },
  {
    id: "reading-benchmark-numbers",
    question: "官方 benchmark 数字应该怎么读？Behemoth「超过 GPT-4.5」能当结论吗？",
    answer: [
      "先看口径：Llama 结果统一 0-shot、temperature 0、不做多数投票或并行 test-time compute，GPQA 与 LiveCodeBench 这类高方差 benchmark 取多次生成平均；非 Llama 对照来自各自最高自报结果，只纳入可通过 API 或开放权重复现、且为非 thinking 模式的模型。这不是独立第三方横评。",
      "Behemoth 的数字更不能当结论：它仍在训练、没有发布权重，MATH-500 95.0、GPQA Diamond 73.7、MMMU 76.1 等都是内部训练结果；官方说 Behemoth 在某些 STEM benchmark 上超过 GPT-4.5，指的是这些自报对照。Maverick 的 1417 ELO 也来自实验性 chat 版本，与公开发布的 serving 配置不是同一个东西。",
      "还有训练规模的口径差异：博客说整体数据混合超过 30T token，模型卡给出 Scout 约 40T、Maverick 约 22T 的预训练 token 数。在官方解释之前，不应把这三个数字相加或互相替代。"
    ],
    bullets: [
      "自报、0-shot、无多数投票。",
      "对照取各模型最高自报值。",
      "Behemoth 未发布，结果不可复现。"
    ],
    takeaway: "自报分数只能横向参考，不能当作已发布模型的可复现结论。"
  }
];

export default faq;
