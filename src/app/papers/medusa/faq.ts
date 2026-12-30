import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "why-medusa",
    category: "核心机制",
    question: "Medusa 为什么不直接用 draft model？",
    answer: [
      "独立 draft model 需要额外训练和维护，存在分布偏移，也不容易集成到分布式 serving 系统。",
      "Medusa 直接复用目标模型的最后一层 hidden state，在上面接多个轻量解码头；不需要单独部署一个 draft model。"
    ],
    takeaway: "Medusa 把 draft model 变成目标模型上的几个解码头。"
  },
  {
    id: "heads",
    category: "核心机制",
    question: "Medusa 的解码头如何预测多个 token？",
    answer: [
      "原始 LM head 预测第 t+1 个 token；第 k 个 Medusa head 接在同一个 h_t 上，预测第 t+k+1 个 token。",
      "每个 head 是单层 FFN + residual，参数量很小；K 个 head 一次前向得到 K 个额外位置的预测。"
    ],
    takeaway: "共享 backbone hidden state，用多个轻量 head 并行预测不同位置。"
  },
  {
    id: "tree-attention",
    category: "核心机制",
    question: "Tree attention 解决了什么问题？",
    answer: [
      "如果每个 head 只取 1 个预测，一条链上任意位置猜错都会导致后续失效；Medusa 让每个 head 取 top-sk，形成多条候选路径。",
      "Tree attention 用树状 mask 让每个 token 只关注自己的祖先节点，并调整 positional index；这样不扩大 batch 就能并行验证整棵候选树。"
    ],
    takeaway: "多候选不是拆成多个 batch，而是拼成一棵树一次验证。"
  },
  {
    id: "heads-independent",
    category: "核心机制",
    question: "Medusa 的各个 head 独立预测，怎么保证验证得到的序列连贯？",
    answer: [
      "这确实是 Medusa 的核心难点：heads 只是在结构上并行、彼此不作为输入，top-k 只是各位置的边际预测，组合路径不一定连贯。",
      "解决办法是交给目标模型验证：Tree attention 让候选路径中的每个 token 只关注自己的祖先节点，目标模型按真实前缀计算条件概率；不连贯的分支会在该节点被拒绝，最终取最长被接受前缀。所以连贯性由目标模型验证保证。"
    ],
    takeaway: "heads 负责提出候选，目标模型按路径前缀负责验证；连贯性来自验证阶段。"
  },
  {
    id: "tree-kv-cache",
    category: "核心机制",
    question: "使用 Tree Attention 后，原来的 KV cache 还适用吗？",
    answer: [
      "适用，但要把它扩展成树形管理：已接受前缀的 KV cache 完全复用，不必重算；候选树新增的节点需要各自的临时 KV。",
      "每个候选节点只 attend 到自己的祖先节点，位置编码按树深度对齐。标准 causal mask 是单链树的特例；树掩码则需要支持分支的 attention kernel、按节点索引的 KV 布局，以及验证后把 accepted prefix 合并回主干、释放被拒分支的临时 KV。候选树越大，临时 KV 和验证计算也越大。"
    ],
    takeaway: "前缀 KV cache 继续复用；候选树需要临时的树形 KV，验证后再把接受路径合并回标准序列。"
  },
  {
    id: "medusa-1-2",
    category: "训练",
    question: "Medusa-1 和 Medusa-2 有什么区别？",
    answer: [
      "Medusa-1 冻结 backbone，只训练 Medusa heads，用交叉熵损失和权重 λ_k = 0.8^k；报告 >2.2× 加速且不损生成质量，可用量化 backbone 在单卡上训练。",
      "Medusa-2 联合训练 backbone 与 heads，让 backbone 的表示更适合后续 heads 预测，从而提高预测准确率和每步接受的 token 数；同时采用组合损失 L_LM + λ0 L_Medusa-1、差分学习率和 heads warmup，避免损伤原模型。报告 2.3–2.8× 加速。"
    ],
    takeaway: "Medusa-1 简单无损，Medusa-2 更快但训练更讲究。"
  },
  {
    id: "warmup",
    category: "训练",
    question: "为什么 Medusa-2 需要 heads warmup 和差分学习率？",
    answer: [
      "训练初期 Medusa heads 损失很大，梯度会传导到 backbone，可能破坏 backbone 的 next-token 能力。",
      "先只训练 heads，或把 backbone loss 权重 λ0 逐渐加大；同时对 backbone 和 heads 使用不同学习率，让 heads 快速收敛、backbone 少受影响。"
    ],
    takeaway: "先让 heads 学会预测，再让 backbone 参与联合训练。"
  },
  {
    id: "typical",
    category: "扩展",
    question: "Typical acceptance 与 rejection sampling 有什么不同？",
    answer: [
      "rejection sampling 严格保证输出分布与目标模型一致，但在 temperature 较高时接受率会下降。",
      "Typical acceptance 用原始模型概率和熵阈值判断候选是否「合理」：概率大于 min(ε, δ exp(-H)) 就接受；它能提高加速，但不再严格保持原分布，属于质量/速度权衡。"
    ],
    takeaway: "要严格无损用 rejection sampling；要更高接受率可用 typical acceptance，但要评估质量。"
  },
  {
    id: "self-distill",
    category: "扩展",
    question: "Self-distillation 是什么？为什么需要它？",
    answer: [
      "有些模型只发布权重、不发布训练数据，或经过 RLHF 后分布与原始 SFT 数据不同。",
      "Medusa 用 seed prompts 让目标模型自己生成回复构造训练集；Medusa-2 用 KL 蒸馏原模型，并可用 LoRA 关闭适配器充当教师，避免同时存两份完整模型。"
    ],
    takeaway: "没有对齐数据时，让目标模型自己生成训练分布。"
  },
  {
    id: "results",
    category: "实验与局限",
    question: "Medusa 的加速比应该怎么读？",
    answer: [
      "Vicuna-7B/13B 上 Medusa-1 报告 2.18×/2.33×，Medusa-2 报告 2.83×/2.83×；不同模型、任务和树配置差异很大。",
      "Table 3 把来源拆开：heads 无树约 1.5×，加 tree attention 约 1.9×，加优化树约 2.2×，Medusa-2 约 2.8×；树候选越多，overhead 越高，可能反而变慢。"
    ],
    takeaway: "加速来自 heads + 树验证 + 联合训练的组合，不是单个技巧。"
  },
  {
    id: "limits",
    category: "实验与局限",
    question: "Medusa 的主要局限是什么？",
    answer: [
      "论文主要测 batch size = 1 的本地推理，扩展到高并发 serving 需要框架支持；Medusa-2 需要特殊训练配方，否则可能掉质量。",
      "典型接受不是严格无损；树越大计算开销越高，存在加速率与 overhead 的平衡。"
    ],
    takeaway: "Medusa 适合低 batch 加速；高并发与严格无损场景要分别评估。"
  }
];

export default faq;
