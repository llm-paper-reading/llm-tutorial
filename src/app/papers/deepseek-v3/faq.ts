import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  // 总体与定位
  {
    id: "overview-why",
    category: "总体与定位",
    question: "DeepSeek-V3 为什么强调性价比？",
    answer: [
      "DeepSeek-V3 的核心不是单纯追求最大规模，而是用 MoE、MLA、FP8 和训练系统把单位成本下的能力做高。",
      "报告的意义在于把性能、训练成本和推理效率一起作为架构问题处理：671B 总参数、每 token 激活 37B、14.8T token、2.788M H800 GPU 小时。"
    ],
    takeaway: "DeepSeek-V3 的关键词是能力 / 成本比。"
  },
  {
    id: "overview-contributions",
    category: "总体与定位",
    question: "DeepSeek-V3 的四个核心贡献是什么？",
    answer: [
      "架构上采用 MLA 压缩 KV cache，并在 DeepSeekMoE 上提出 auxiliary-loss-free 负载均衡；训练上验证了超大规模 FP8 混合精度和 DualPipe 计算-通信重叠；预训练目标上加入 MTP 多 token 预测。",
      "后训练方面，V3 从 DeepSeek-R1 系列蒸馏推理能力，再用 SFT 与 RL 对齐，使数学和代码能力大幅提升。"
    ],
    takeaway: "MLA、MoE / 负载均衡、FP8 + 系统、MTP，再加上 R1 蒸馏后训练。"
  },

  // MLA
  {
    id: "mla-bottleneck",
    category: "MLA（Multi-head Latent Attention）",
    question: "MLA 解决了什么瓶颈？",
    answer: [
      "长上下文推理中 KV cache 会占用大量显存。MLA 不直接缓存每个头的 K 和 V，而是把它们联合压缩成一个低维潜向量 c_KV，推理时只缓存 c_KV 和一个解耦的 RoPE key。",
      "V3 的配置下，每 token 每层 KV cache 从 MHA 的 32768 个元素降到 512 + 64 = 576 个元素，压缩约 57 倍。"
    ],
    takeaway: "MLA 是面向 KV cache 的结构性压缩，不是简单的量化。"
  },
  {
    id: "mla-576",
    category: "MLA（Multi-head Latent Attention）",
    question: "MLA 的 576 个元素是怎么算出来的？",
    answer: [
      "MLA 缓存两部分：KV 压缩潜向量 c_KV 的维度 d_c = 512，以及解耦 RoPE 的共享 key 维度 d_h^R = 64。",
      "两者相加为 576，相比 MHA 的 2 × 128 × 128 = 32768 个元素，约等于 2.25 组 GQA（每组 256 个元素）。"
    ],
    takeaway: "512 维 KV 潜向量 + 64 维 RoPE key = 每 token 每层 576 个元素。"
  },
  {
    id: "mla-rope",
    category: "MLA（Multi-head Latent Attention）",
    question: "MLA 为什么需要解耦 RoPE？",
    answer: [
      "RoPE 是位置相关的旋转操作。如果 K 先带 RoPE 再做低秩压缩，之后通过上投影还原，数学上不再等价于原来的 K。",
      "MLA 因此把位置信息拆出去：另造一个 64 维的共享 RoPE key，每个头的完整 key 由「低秩压缩的无位置部分」和「共享 RoPE 部分」拼接而成。"
    ],
    takeaway: "把 RoPE 解耦出来，低秩压缩才能保持与标准注意力等价。"
  },
  {
    id: "mla-query",
    category: "MLA（Multi-head Latent Attention）",
    question: "MLA 的 query 也压缩到 1536 维，这会影响 KV cache 吗？",
    answer: [
      "不会。query 压缩维度 d_c' = 1536 主要是为了减少训练时激活值的显存占用。",
      "推理时 KV cache 只需要缓存 c_KV（512 维）和 RoPE key（64 维）；query 本身不进入 KV cache。"
    ],
    takeaway: "KV cache 由 c_KV + k_R 决定；query 压缩主要是训练显存优化。"
  },

  // DeepSeekMoE
  {
    id: "moe-structure",
    category: "DeepSeekMoE 与负载均衡",
    question: "DeepSeek-V3 的 MoE 基本配置是什么？",
    answer: [
      "除前 3 层使用 dense FFN 外，其余层都是 DeepSeekMoE：每层 1 个共享专家 + 256 个路由专家，每个专家中间隐藏维度 2048，每 token 激活 top-8 路由专家。",
      "路由上还使用 node-limited routing：每个 token 最多发送到 4 个节点，以控制跨节点 all-to-all 通信成本。"
    ],
    takeaway: "前 3 层 dense，其余层 256 选 8 + 1 共享，专家维度 2048。"
  },
  {
    id: "moe-fine-shared",
    category: "DeepSeekMoE 与负载均衡",
    question: "细粒度专家和共享专家分别解决什么问题？",
    answer: [
      "细粒度专家把大专家切成更小的专家，让同样激活参数量下组合更灵活，知识切分更精确。",
      "共享专家对所有 token 都开放，承载公共知识，减少路由专家重复学习通用模式。"
    ],
    takeaway: "路由专家负责特化，共享专家负责公共知识。"
  },
  {
    id: "moe-aux-free",
    category: "DeepSeekMoE 与负载均衡",
    question: "无辅助损失负载均衡为什么值得关注？",
    answer: [
      "传统 MoE 常用 auxiliary loss 迫使专家均衡，但它可能干扰主任务优化；辅助损失权重太大时，模型会被迫匀着用专家，损害效果。",
      "DeepSeek-V3 给每个专家配一个 bias，只影响 top-K 选择，不影响门控加权；训练步末根据全 Batch 负载调整 bias，把负载均衡从损失项变成控制回路。"
    ],
    takeaway: "bias 只动路由、不动梯度，主任务不背额外损失。"
  },
  {
    id: "moe-bias",
    category: "DeepSeekMoE 与负载均衡",
    question: "bias 只影响路由、不影响门控，具体是怎么做到的？",
    answer: [
      "每个 token 对专家 i 计算 sigmoid 亲和度 s_i,t。选 top-K 时用 s_i,t + b_i 排序，但真正乘到专家输出上的门控权重仍然来自原始 s_i,t，并在选中的专家内归一化。",
      "训练步结束后，过载专家的 bias 减去 γ，欠载专家加上 γ；V3 前 14.3T token 用 γ = 0.001，最后 500B 降为 0。另有序列级辅助损失 α = 1e-4 防止单条序列极端失衡。"
    ],
    takeaway: "bias 是路由的调节旋钮，不是梯度的惩罚项。"
  },
  {
    id: "moe-specialization",
    category: "DeepSeekMoE 与负载均衡",
    question: "Figure 9 的「专家更特化」说明什么？",
    answer: [
      "论文比较了 auxiliary-loss-free 与辅助损失模型在 Pile 三个域上的专家负载分布，发现前者的专家负载分化更明显。",
      "直观理解是：batch-wise 的均衡比逐序列强均衡更宽松，允许专家在不同领域上形成更清晰的分工；论文也验证了 batch-wise 辅助损失可以达到接近的效果。"
    ],
    takeaway: "更灵活的均衡约束让专家更容易按领域特化。"
  },

  // MTP
  {
    id: "mtp-what",
    category: "MTP（Multi-Token Prediction）",
    question: "MTP 是什么？为什么放在 Architecture 部分？",
    answer: [
      "MTP 在训练时让每个位置同时预测多个未来 token，而不只预测下一个 token，训练信号更稠密，也可能促使模型提前规划未来表示。",
      "原论文把它放在 Section 2.2，是因为它定义了一种新的 Prediction Head / 训练目标结构，与 MLA、DeepSeekMoE 同属模型架构层面的设计。"
    ],
    takeaway: "MTP 是模型结构 + 训练目标的组合，不只是推理加速技巧。"
  },
  {
    id: "mtp-module",
    category: "MTP（Multi-Token Prediction）",
    question: "MTP 模块的输入和输出怎么组成？",
    answer: [
      "第 k 个 MTP 模块包含共享的 embedding、共享的输出头、一个 Transformer block 和一个 d × 2d 的投影矩阵 M_k。",
      "它把上一深度的表示 h_i^(k-1) 与第 i+k 个 token 的 embedding 分别 RMSNorm 后拼接，经 M_k 投影和 Transformer block，再由共享输出头预测第 k 个额外 token。"
    ],
    takeaway: "共享 embedding / 输出头 + 独立 TRM_k / M_k，保留完整因果链。"
  },
  {
    id: "mtp-loss",
    category: "MTP（Multi-Token Prediction）",
    question: "MTP 的损失怎么计算？D = 1 是什么意思？",
    answer: [
      "每个预测深度计算交叉熵损失，再对各深度取平均，乘权重 λ 后加到总训练损失上。DeepSeek-V3 取 D = 1，即除了主头预测下一个 token，每个 token 额外预测一个 token，也就是 MTP-1。",
      "权重 λ 在前 10T token 为 0.3，剩余 4.8T token 降为 0.1。MTP 是训练时的辅助目标，不改变主干权重。"
    ],
    takeaway: "V3 的 MTP 深度是 1；λ 从 0.3 退火到 0.1。"
  },
  {
    id: "mtp-ablation",
    category: "MTP（Multi-Token Prediction）",
    question: "MTP 的 Table 4 消融说明什么？",
    answer: [
      "论文在 15.7B 小模型和 228.7B 大模型上各加 1 层 MTP，推理时丢弃 MTP 模块，因此对比模型的推理成本完全相同。",
      "结果大多数 benchmark 提升：小模型 HumanEval 20.7 → 26.8、GSM8K 25.4 → 31.4；大模型 HumanEval 44.5 → 53.7。也有例外，例如大模型 MMLU 67.5 → 66.6。"
    ],
    takeaway: "MTP 以零额外推理成本提升多数基准；论文也承认并非每项都涨。"
  },
  {
    id: "mtp-inference",
    category: "MTP（Multi-Token Prediction）",
    question: "MTP 推理时怎么用？MTP-1 为什么重要？",
    answer: [
      "两种方式：直接丢弃 MTP 模块，主模型照常推理；或把 MTP 模块当作投机解码的 drafter，用共享主干的 MTP 头起草额外 token，再由主模型验证。",
      "论文报告第二个 token 的接受率在 85%–90%，带来 1.8× TPS 加速。后续 DSpark 等生产系统也把 MTP-1 作为基线；更深的 MTP-3/5 并不是免费的，需要动态调度验证预算。"
    ],
    takeaway: "MTP 可以从训练目标直接转成低成本投机解码头。"
  },
  {
    id: "mtp-vs-eagle",
    category: "MTP（Multi-Token Prediction）",
    question: "DeepSeek MTP 与 Meta MTP、EAGLE 有什么区别？",
    answer: [
      "Meta 的 Gloeckle 等人用多个独立输出头并行预测额外 token；DeepSeek-V3 用 D 个顺序 MTP 模块，每个深度依赖上一深度表示，并保留完整因果链。",
      "EAGLE 也保留因果链，但它的主要目标是投机解码；DeepSeek-V3 论文明确说 MTP 主要是为了提升训练效果，投机解码只是推理时的复用。"
    ],
    takeaway: "DeepSeek 把因果链 MTP 当作训练目标，而非纯 drafter。"
  },

  // 训练系统、FP8 与成本
  {
    id: "fp8-why",
    category: "FP8、训练系统与成本",
    question: "FP8 为什么是重要实验点？",
    answer: [
      "FP8 能显著降低训练显存、通信和 GEMM 计算成本，理论吞吐较 BF16 翻倍；但超大规模训练中激活离群值会导致数值不稳定。",
      "V3 用细粒度分块量化（激活 1×128、权重 128×128）和分块高精度累加驯服离群值，验证了超大规模 FP8 混合精度训练的可行性。"
    ],
    takeaway: "FP8 的难点不是格式本身，而是离群值与数值稳定性。"
  },
  {
    id: "fp8-precision",
    category: "FP8、训练系统与成本",
    question: "FP8 混合精度里哪些部分保持高精度？",
    answer: [
      "embedding、输出头、MoE 门控、归一化和 attention 保持高精度；master weights、weight gradients 与 optimizer states 也保持高精度（未量化到 FP8）。",
      "论文在两个约 1T token 的规模上验证，FP8 模型相对 BF16 基线的 loss 误差始终低于 0.25%。"
    ],
    takeaway: "核心 GEMM 用 FP8，敏感组件和优化器状态保留高精度。"
  },
  {
    id: "dualpipe",
    category: "FP8、训练系统与成本",
    question: "DualPipe 和计算-通信重叠解决什么问题？",
    answer: [
      "MoE 训练跨节点专家并行需要 all-to-all 通信，论文中计算与通信比例约为 1:1，同时流水线并行还会产生气泡。",
      "DualPipe 把一个 chunk 拆成 attention、all-to-all dispatch、MLP、all-to-all combine，反向再拆成 input/weight 梯度，并把一对前向/反向 chunk 的组件重排，让计算与通信重叠；完整调度还采用从两端喂 micro-batch 的双向流水线。",
      "代价是需要保存 2× 参数，激活内存从 PP 变为 PP+1（约增加 1/PP）；换来的气泡从 (PP-1) 级别降到 (PP/2-1) 级别，且 micro-batch 数增加时气泡和激活内存都不再增长。"
    ],
    takeaway: "DualPipe 用 2× 参数内存和多一点激活，换来更少气泡与被隐藏的通信。"
  },
  {
    id: "training-cost",
    category: "FP8、训练系统与成本",
    question: "2.788M GPU 小时应该怎么理解？",
    answer: [
      "这是 DeepSeek-V3 正式训练的成本：预训练 2,664K、上下文扩展 119K、后训练 5K，合计 2,788K H800 GPU 小时；按 2 美元/GPU 小时约 5.576M 美元。",
      "这个口径不含前期架构调研、消融实验和数据工程成本；而且硬件、并行策略、数据、训练阶段不同，不能直接和其他模型横比。"
    ],
    takeaway: "2.788M 是正式训练算力成本，不是全部研发总成本。"
  },

  // 后训练、评测与局限
  {
    id: "posttraining-r1",
    category: "后训练、评测与局限",
    question: "V3 后训练和 R1 有什么关系？",
    answer: [
      "V3 后训练使用了来自 DeepSeek-R1 系列的推理数据和 RL 信号，帮助基础模型获得更强数学、代码和推理能力；同时 V3-Base 又成为后续 R1-Zero 的底座。",
      "所以 V3 与 R1 是相互承接的关系：V3 提供强底座，R1 探索推理能力，R1 的数据再反哺 V3 的后训练。"
    ],
    takeaway: "V3 与 R1 是底座与推理能力的双向接力。"
  },
  {
    id: "r1-distill",
    category: "后训练、评测与局限",
    question: "为什么 V3 后训练会使用 R1 相关数据？",
    answer: [
      "强推理模型生成的数据可以作为高质量推理轨迹，帮助基础模型吸收数学、代码等能力。",
      "V3 不是直接照搬 R1 的长输出，而是训练领域专家模型，再对「问题 + 常规回答」和「系统提示 + R1 回答」做混合与拒绝采样，选出既准又不过长的数据。"
    ],
    takeaway: "强模型探索推理模式，主模型用拒绝采样吸收精炼轨迹。"
  },
  {
    id: "sft-rl",
    category: "后训练、评测与局限",
    question: "V3 的 SFT 和 RL 分别怎么做的？",
    answer: [
      "SFT 共 1.5M 样本，推理类数据来自 R1 / V2.5，并通过拒绝采样控制「准确率 vs 冗长度」。",
      "RL 使用 GRPO，奖励分三类：数学和代码用规则奖励，自由形式答案用模型奖励，更开放的任务用 constitutional AI 式 self-rewarding。"
    ],
    takeaway: "SFT 负责吸收推理轨迹，RL 负责用规则 / 模型 / 自我奖励继续优化。"
  },
  {
    id: "benchmark",
    category: "后训练、评测与局限",
    question: "V3 的主要 benchmark 表现怎么读？",
    answer: [
      "V3 在数学和代码上明显领先：MATH-500 90.2、AIME 2024 39.2、LiveCodeBench 40.5、Codeforces 百分位 51.6、SWE Verified 42.0。",
      "通用知识类与 Llama-3.1-405B 接近甚至互有胜负，例如 MMLU 88.5 vs 88.6；数学代码的领先与 R1 蒸馏数据强相关。"
    ],
    takeaway: "V3 是「MoE 性价比 + R1 推理蒸馏」的组合优势。"
  },
  {
    id: "limitations",
    category: "后训练、评测与局限",
    question: "V3 的局限和争议有哪些？",
    answer: [
      "成本口径只算正式训练，不含前期研究和失败实验；蒸馏依赖也让「推理能力是继承还是现场激发」成为开放问题。",
      "知识宽度有限：论文承认 SimpleQA 落后 GPT-4o（24.9 vs 38.2），因为算力预算优先给中文知识与推理。"
    ],
    takeaway: "V3 的强项在数学、代码和成本效率；事实知识与全成本口径仍需谨慎看。"
  }
];

export default faq;
