import type { PaperFAQ } from "@/lib/paper-faq";

const faq = [
  {
    "id": "why-not-point-token",
    "question": "为什么不直接像语言模型一样，把每个时间点当作一个 token？",
    "answer": [
      "单个时间点没有稳定语义，只有放进一段局部形状里才能读出趋势、周期或突变；逐点 token 等于把提取局部语义的工作全部交给注意力。",
      "逐点输入还会让 token 数等于回看窗口长度 L，自注意力的时间和显存都是 O(L²)；回看窗口越长，这个代价越难承受。"
    ],
    "takeaway": "patch 化不是缩小模型，而是让每个 token 先携带一段有意义的局部结构。"
  },
  {
    "id": "channel-independence-tradeoff",
    "question": "通道独立不会丢掉变量之间的相关性吗？",
    "answer": [
      "会丢掉显式的跨通道建模。PatchTST 只让各通道共享权重，关系只能通过共享的时间模式间接学习；论文也把跨通道依赖列为 future work。",
      "但在常用多变量基准上，这种取舍反而更好：通道混合需要更多数据才能学好联合分布，小数据下容易过拟合；通道独立让每条序列先把自己的时间模式学扎实。"
    ],
    "takeaway": "通道独立是“先学好时间、再考虑跨通道”的强默认，而不是万能结构。"
  },
  {
    "id": "patch-length",
    "question": "patch 长度和步长应该怎么选？",
    "answer": [
      "论文默认 P=16、S=8；消融显示 P 从 4 到 40 变化时 MSE 并不敏感，8 到 16 通常是稳妥区间。",
      "patch 越长，token 越少、计算越省，但局部形状的粒度越粗；短周期或高频序列需要更短的 patch，长周期数据可以用更长的 patch。"
    ],
    "takeaway": "先固定 P=16、S=8 做基线，再按数据频率和算力预算微调。"
  },
  {
    "id": "vs-dlinear",
    "question": "PatchTST 和 DLinear 到底谁对？",
    "answer": [
      "两者都对了一部分。DLinear 正确地指出，早期时序 Transformer 的逐点 token 和通道混合设计并不能稳定击败线性模型，长回看窗口下注意力成本又很高。",
      "PatchTST 证明的是：换掉 tokenization 和通道结构之后，Transformer 仍能显著超过 DLinear，尤其是在 Weather、Traffic、Electricity 这些大数据集上。"
    ],
    "takeaway": "争论的焦点不应是“Transformer 有没有用”，而是“输入怎么组织、通道怎么共享”。"
  },
  {
    "id": "longer-lookback",
    "question": "为什么 PatchTST 能从更长回看窗口里获益，其他 Transformer 不行？",
    "answer": [
      "patch 化把 token 数从 L 降到约 L/S，注意力的 O(N²) 成本随之下降，模型才能在相同显存下看更长的历史。",
      "论文的回看窗口实验显示，Informer、Autoformer 等基线在 L 增大后 MSE 不再下降甚至上升，而 PatchTST 持续改善；这说明长历史本身有价值，前提是模型能用起来。"
    ],
    "takeaway": "长回看窗口不是免费的，需要低成本的 tokenization 配合。"
  },
  {
    "id": "self-supervised",
    "question": "自监督预训练具体怎么做，为什么在 patch 级 mask？",
    "answer": [
      "把序列切成不重叠 patch，随机把 40% 的 patch 置零，用一个 D×P 的线性头重建被遮住的内容，预训练 100 个 epoch。",
      "逐点 mask 太容易被相邻点插值猜出，模型学不到整段序列的结构；patch 级 mask 迫使模型理解局部形状，同时把输出头参数量从 (L·D)×(M·T) 降到 D×P。"
    ],
    "takeaway": "mask 的粒度要大到不能靠邻居插值，才能逼出有用的表征。"
  },
  {
    "id": "limitations",
    "question": "PatchTST 的主要局限是什么？",
    "answer": [
      "它不做显式跨通道建模，也不处理协变量和概率预测；主实验只覆盖 MSE 点预测和 8 个常用基准。",
      "patch 的局部平滑假设对高频、强噪声或极短序列不一定成立；基准排名还会受数据集选择、回看窗口和基线调参影响，论文也主动排除了随机游走性质的 Exchange-rate。"
    ],
    "takeaway": "把 PatchTST 当作强基线，而不是所有预测任务的最终答案。"
  },
  {
    "id": "impact",
    "question": "这篇论文对后来的时序模型有什么影响？",
    "answer": [
      "patch 化成为后续时序基础模型的常见输入方式：TimesFM 把 patch 当 token，Chronos-2 用 patch 做组注意力；通道独立则成为多变量预测的默认对照设置。",
      "它还把评测标准往前推了一步：复跑基线、扫描多个回看窗口再比较，比只对一个默认配置的 Transformer 更能说明问题。"
    ],
    "takeaway": "PatchTST 留下的不是新注意力，而是一套 tokenization 与通道设计的默认配方。"
  }
] satisfies PaperFAQ;

export default faq;
