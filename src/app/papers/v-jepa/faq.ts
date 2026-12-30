import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "generative-or-not",
    question: "V-JEPA 是视频生成模型吗？它到底预测什么？",
    answer: [
      "不是。V-JEPA 预测的是被遮住区域的表征，不生成像素。训练时 x-encoder 只看未遮住的 token，predictor 接收它的输出与可学习 mask token，回归 EMA y-encoder 在完整视频上给出的目标表征，损失只在被遮住的 token 上计算。",
      "论文为了可视化，额外训练一个条件扩散 decoder 把预测表征映射回像素，但 decoder 不属于 V-JEPA，也不能访问未遮住的上下文。它也不是带动作条件的世界模型：初代只学视觉表征，没有动作输入，不能预测「动作会如何改变未来」。",
      "这一点常被混淆：JEPA 的「预测」是在表征空间做回归，不是像素级生成；正因为它可以丢弃不可预测的高频细节，才在冻结评估上比像素重建更有优势。"
    ],
    takeaway: "V-JEPA 预测的是表征，不是像素，也不是动作条件世界模型。"
  },
  {
    id: "latent-vs-pixel",
    question: "为什么在表征空间预测比重建像素好？收益到底体现在哪？",
    answer: [
      "像素空间里充满不可预测的细节：树叶怎么抖动、水面怎么反光、相机噪声如何分布。模型必须分配容量去拟合这些细节，而它们对下游分类、检测与规划几乎没有价值。JEPA 的做法是给定 x 的表征预测 y 的表征，而不是预测 y 的像素。",
      "在完全相同的数据、架构与训练日程下，只把损失从像素 MSE 换成特征 L1，ViT-L/16 的 Kinetics-400 冻结评估从 68.6 升到 73.7，提升 5.1；ImageNet-1K 从 73.3 升到 74.8，提升 1.5；但 Something-Something-v2 只从 66.0 到 66.2，提升 0.2；Kinetics-400 微调只从 85.4 到 85.6，提升 0.2。",
      "所以收益主要集中在冻结评估的外观任务，运动任务与端到端微调的收益并没有想象中大。这是理解 V-JEPA 时必须保留的细节：它的强项是冻结表征质量与标签效率，不是全面碾压像素重建。"
    ],
    takeaway: "换到表征空间的主要收益在冻结评估，微调与运动任务的提升很小。"
  },
  {
    id: "anti-collapse-trio",
    question: "为什么需要 EMA、stop-gradient 和窄 predictor 三件套？去掉会怎样？",
    answer: [
      "如果直接让 predictor 回归同一个编码器的输出，网络会找到平凡解：把所有输入映射成同一个常数，预测误差为零，表征却没有信息。三件套就是用来堵这条路的。",
      "三者分工不同：stop-gradient 让目标侧不回传梯度，x-encoder 不能通过把目标拉向预测来作弊；EMA target encoder 缓慢跟随，给 predictor 一个相对稳定的回归目标；非对称的窄 predictor 只有 12 层、嵌入维度 384，表达能力有限，不能独自把任意输入映射到任意目标。",
      "这套组合来自 BYOL 式自蒸馏，I-JEPA 已在图像上验证过；V-JEPA 的改动是把损失换成 L1。三者共同起作用，但论文没有给出完整的收敛保证，它们更像经过验证的工程配方。后续 LeJEPA 正是从这一点质疑，改用 SIGReg 把表征约束到各向同性高斯。"
    ],
    bullets: [
      "stop-gradient：目标侧不回传梯度，编码器不能靠拉近目标来作弊。",
      "EMA target encoder：目标编码器缓慢跟随，提供稳定的回归目标。",
      "非对称窄 predictor：容量有限，无法独自拟合任意目标。"
    ],
    takeaway: "三件套共同阻断「所有输入映射成常数」的平凡解。"
  },
  {
    id: "l1-median",
    question: "为什么用 L1 而不是 L2？中位数论证说明了什么？",
    answer: [
      "论文说 L1 训练更稳定。从理论上看，一维情况下 L1 的最优 predictor 是条件中位数；把最优 predictor 代回损失再对编码器求梯度，得到的是条件中位数绝对偏差的梯度。",
      "直觉是：如果 predictor 已经最优，编码器要继续降低损失，就只能让目标在给定 x 的条件下更集中，也就是把更多与 x 相关的视频信息编码进表征。EMA 让 predictor 收敛得比编码器快、始终接近最优，从而把这个「信息压缩」压力传回编码器。",
      "这是一个启发式论证，不是收敛保证，论文也没有声称它构成完整证明。另外 L2 的最优解是条件均值，容易被极端目标拉动；论文只给了 L1 的中位数分析，没有做 L1 与 L2 的系统消融。"
    ],
    takeaway: "L1 的最优 predictor 是中位数，编码器只能靠让目标更集中来继续降损。"
  },
  {
    id: "masking-design",
    question: "多块时空掩码为什么必须贯穿时间维？随机遮 90% 不行吗？",
    answer: [
      "视频的时空冗余远高于图像：相邻帧几乎一样，遮住一个小块很容易从邻近像素补出来。V-JEPA 从视频中采样空间连续块，并把这些块沿整个时间维度重复，形成贯穿所有帧的时空管。",
      "具体配置是 short-range 8 个块、每块覆盖单帧面积的 15%，long-range 2 个块、每块覆盖 70%，宽高比在 0.75 到 1.5 之间随机，两种掩码取并集后平均掩码率约 90%。因为遮住的是贯穿时间的大块，模型不能靠相邻帧局部插值，必须理解物体与运动。",
      "消融很直接：随机遮 90% 管状区域的 Kinetics-400 只有 51.5、Something-Something-v2 只有 46.4；只让模型看前 6 帧再预测其余部分的版本是 61.3 与 49.8；完整 multi-block 是 72.9 与 67.4。掩码率太低会让任务变平凡，空间与时间掩码率都必须保持在高位。"
    ],
    takeaway: "必须遮住贯穿时间的大块，模型才会被迫理解运动而不是抄相邻帧。"
  },
  {
    id: "vs-i-jepa",
    question: "V-JEPA 与 I-JEPA 的区别只是多了一个时间维吗？",
    answer: [
      "不是。两者共享同一套 JEPA 语言：x-encoder、predictor、EMA y-encoder、stop-gradient、掩码表征回归。差别在输入是单张图像还是 16 帧片段，掩码是图像块还是贯穿时间维的 3D 多块，损失是平滑 L1 还是 L1，预训练数据是 ImageNet-22K 还是 VideoMix2M。",
      "最关键的是掩码的时间结构。图像里遮住一块还能从周围纹理推断；视频里如果只遮单帧的块，模型可以直接抄相邻帧。V-JEPA 把空间块沿整个时间维复制，强制模型在「看不到整个物体、也看不到它的时间延续」的条件下预测表征，任务才真正需要运动与物体级理解。",
      "数字上：I-JEPA ViT-H/16 的 Something-Something-v2 只有 50.0，V-JEPA ViT-H/16384 达到 72.2；但在 ImageNet-1K 上，I-JEPA 是 84.4，V-JEPA 是 77.4。前者说明视频预训练带来图像预训练学不到的运动概念，后者说明只用视频且数据多样性有限时，静态外观识别仍有差距。"
    ],
    takeaway: "真正的区别是掩码的时间结构，它决定了任务是否需要理解运动。"
  },
  {
    id: "attentive-probe",
    question: "为什么冻结评估要用 attentive probe？线性 probe 会差多少？",
    answer: [
      "因为 V-JEPA 的损失没有归一化约束，编码器输出不保证线性可分。attentive probe 用一个可学习 query token 对 token 序列做 cross-attention，输出经残差、两层 MLP 与 LayerNorm 后接线性分类器，相当于让下游任务自己学习如何池化 token。",
      "影响极大：ViT-L/16 在单中心视图下，把平均池化换成 attentive probe，Kinetics-400 从 56.7 提到 73.7，Something-Something-v2 从 50.1 提到 66.2，约提升 17 与 16 点，比大多数方法改进都大。",
      "这提醒我们，冻结评估的分数高度依赖 probe 的表达能力。跨论文比较时必须核对评估协议：一个基线只报线性 probe、另一个报 attentive probe，横向比较会严重失真。"
    ],
    takeaway: "attentive probe 能带来十几点提升，比较冻结分数前必须先对齐协议。"
  },
  {
    id: "efficiency-claim",
    question: "只训 9 万次迭代、快 2 倍的说法可信吗？",
    answer: [
      "样本与迭代数优势是清楚的：ViT-H/16384 预训练只处理约 2.1 亿个样本，VideoMAEv2 为 16 亿、DINOv2 为 19 亿、OpenCLIP 为 390 亿；训练 90K 次迭代，VideoMAE 为 400K、OmniMAE 为 1170K、Hiera 为 1500K。",
      "但 2 倍 wallclock 是外推估计：论文在单 GPU、batch size 10 下测量，再线性外推到全局 batch 2400，且基线的高 Something-Something-v2 精度实际上是在更小 batch、更长日程下取得的。论文自己做了这个限定，不能当作严格受控的吞吐 benchmark。",
      "还有一个容易忽略的细节：所有调度按 112,500 次迭代计算，实际只训 90,000 次，等于把最后 25% 的激进调整截掉，论文说这样反而更好。标签效率的证据更干净：只有 5% Kinetics-400 标签时 V-JEPA 仍有 68.2，明显高于 VideoMAE 的 62.3 与 MVD 的 62.6。"
    ],
    takeaway: "样本与迭代数优势是实的，2 倍加速是单 GPU 外推，引用时要带限定。"
  },
  {
    id: "vs-vjepa2-lejepa",
    question: "V-JEPA 与 V-JEPA 2、LeJEPA 是什么关系？",
    answer: [
      "V-JEPA 2 是直接续作：数据从 200 万视频扩到约 2200 万，模型从 630M 扩到 1B，训练从 90K 迭代扩到 252K，绝对 sincos 位置编码换成 3D-RoPE；随后用 62 小时机器人视频做动作条件后训练，接到 MPC 规划。可以把它理解为「V-JEPA 的表征学习配方加规模加动作条件世界模型」。",
      "LeJEPA 从另一个方向质疑这套配方：V-JEPA 依赖 EMA、stop-gradient 与额外的窄 predictor 来防崩塌，这些机制有效但缺少理论保证；LeJEPA 用 SIGReg 把表征约束到各向同性高斯，试图去掉大部分启发式并给出可证明的最优性论证。两者不是替代，而是同一问题「如何防止 JEPA 崩塌」的两种答案。",
      "把三者放在一条线上：I-JEPA 证明图像上的掩码表征预测可行，V-JEPA 证明它在视频上可以作为独立目标并给出效率与标签优势，V-JEPA 2 把它推到 1B 参数与机器人规划，LeJEPA 则尝试给整条路线补上理论地基。注意 V-JEPA 2 报告的前代 Something-Something-v2 为 74.3，高于本文的 72.2，更可能是评估 harness 与 probe 协议不同，不宜直接当作模型改进。"
    ],
    takeaway: "同一条 JEPA 路线上的四步：图像可行、视频独立、规模化加动作、补理论。"
  }
];

export default faq;
