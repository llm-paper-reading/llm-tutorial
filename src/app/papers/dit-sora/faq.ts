import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "why-transformer",
    question: "DiT 为什么要把 U-Net 换成 Transformer？换掉之后解决了什么？",
    answer: [
      "扩散模型的去噪网络长期由卷积 U-Net 担任，U-Net 把「局部卷积加多尺度」写进结构，在 ADM、LDM 等工作中被反复调优。问题是这套配方把「怎么 scaling」和「卷积 U-Net 长什么样」绑在一起：想变大只能在 U-Net 框架里加宽、加深或加注意力，不能像语言模型那样简单堆 Transformer block。",
      "Transformer 在语言、视觉与多模态里都展现了稳定的 scaling：增加深度、宽度或 token 数，loss 往往平滑下降。DiT 的假设是，如果扩散模型的去噪网络也换成标准 Transformer，是否同样能获得可预测的 scaling。为此要解决两件事：潜空间特征图怎么变成 token，时间步与类别条件怎么注入。",
      "答案是 patchify 与 adaLN-Zero。DiT-XL/2 在 ImageNet 256×256 上、配合 classifier-free guidance 取得 FID 2.27，并展示「Gflops 越大、FID 越低」的 scaling 性质。论文的核心贡献不是某个新模块，而是把扩散模型的 scaling 变量从「U-Net 怎么设计」变成「Gflops 有多大」。"
    ],
    takeaway: "换骨干的真正目的，是让扩散模型也能像语言模型一样按计算量 scaling。"
  },
  {
    id: "patchify-token-count",
    question: "Patchify 之后 token 数怎么算？patch size 与 Gflops 是什么关系？",
    answer: [
      "给定潜变量 I×I×C，patch 大小为 p×p，token 数 T=(I/p)²。以 I=32 为例，p=2 得 16×16=256 个 token，p=4 得 8×8=64 个，p=8 只剩 4×4=16 个。每个 patch 展平后线性投影到 d 维，加频率位置编码，送入 N 个 DiT block。",
      "同一模型换更小的 patch，参数几乎不变，但 token 数增加、Gflops 上升。DiT-XL 在 p=4 时是 29.1 Gflops，p=2 时达到 118.6 Gflops，参数量约 675M。这给 scaling 分析提供了一个干净的自变量：可以固定参数量、只改变计算量。",
      "代价是注意力成本随序列长度增长，patch 越小保留的空间信息越细，但计算越贵。DiT 的缩放实验正是同时扫模型规模与 patch size，才得出「Gflops 比参数量更能预测质量」的结论。"
    ],
    takeaway: "patch 变小不增加参数，却增加 token 与计算量，是独立调节 Gflops 的旋钮。"
  },
  {
    id: "adaln-zero",
    question: "adaLN-Zero 相比 cross-attention 和 in-context 好在哪？为什么零初始化重要？",
    answer: [
      "DiT 比较了四种条件注入：in-context 把时间步与类别 embedding 当额外 token 拼进序列，XL/2 下 119.4 Gflops；cross-attention 在 block 里加交叉注意力，137.6 Gflops，约多 15%；adaLN 用条件回归 LayerNorm 的 γ、β，118.6 Gflops；adaLN-Zero 在 adaLN 基础上再回归残差缩放 α，并把输出层初始化为零，同样 118.6 Gflops。",
      "adaLN 的做法是把时间步 embedding 与类别 embedding 相加，经 MLP 回归出每个 block 的 scale 与 shift，再用它们调制 LayerNorm；adaLN-Zero 再多回归一个残差门控 α，形成 h' = h + α·Block(adaLN(h))。",
      "关键在初始化：MLP 最后一层置零，于是 α、γ、β 初始都为 0，整个 DiT block 初始等价于恒等映射。论文指出这让训练更稳定、最终 FID 也更好。这是一个很小的设计，却把「深 Transformer 加扩散」的训练难度降了下来。"
    ],
    takeaway: "adaLN 几乎不加计算，adaLN-Zero 再用零初始化把深网络变成恒等映射起步。"
  },
  {
    id: "gflops-correlation",
    question: "为什么说 Gflops 比参数量更能预测生成质量？-0.93 该怎么读？",
    answer: [
      "论文把 12 个 DiT 配置在 400K 步时的前向 Gflops 与 FID-50K 画成散点，线性拟合相关系数是 -0.93：计算量越大，FID 越低。这是一个很强的负相关，而且论文发现两个 Gflops 相近、参数量不同的配置，FID 也往往接近；参数量相同但 token 数更多的模型，FID 明显更好。",
      "例子是 DiT-S/2 与 DiT-B/4：Gflops 相近，FID 也相近。作者由此强调参数计数不是好的复杂度代理，Gflops 才是。这与「只比参数量」的模型报告习惯形成了对照。",
      "需要注意，这是相关性证据，不是因果证明；它说明在这组配置与训练预算内，Gflops 是更好的预测变量。对视频模型尤其重要，因为视频 token 数远大于图像，单看参数量更容易误判实际成本。"
    ],
    takeaway: "参数量只说明模型多大，Gflops 才说明一次前向真正算了多少。"
  },
  {
    id: "fid-and-cfg",
    question: "FID 2.27 与 classifier-free guidance 是什么关系？cfg=1.5 时 recall 下降说明什么？",
    answer: [
      "DiT-XL/2 在 ImageNet 256×256 上，无 guidance 时 FID 9.62；cfg=1.25 时 3.22；cfg=1.50 时 2.27。precision 从 0.67 升到 0.76 再到 0.83，IS 从 121.50 升到 201.77 再到 278.24，但 recall 从 0.67 降到 0.62 再到 0.57。",
      "这说明 guidance 在拿多样性换保真度：更高的 cfg 让样本更贴近条件、单样本质量更高，但覆盖的模态变少，recall 下降。FID 同时受质量与覆盖影响，在这组设置里 cfg=1.5 取得最好的 FID，不代表 1.5 对所有任务都最优。",
      "论文的主结果用 cfg=1.50 报告 2.27，并把此前 LDM-4-G 的 3.60 作为对照。读这个数字时要同时看 setting：没有 guidance 的 9.62 与有 guidance 的 2.27 不是同一件事。"
    ],
    takeaway: "FID 2.27 是带 guidance 的结果，cfg 提高会用 recall 换 precision。"
  },
  {
    id: "sampling-vs-capacity",
    question: "为什么增加采样步数不能弥补模型容量不足？",
    answer: [
      "论文给了两组对比：DiT-L/2 用 1000 步、80.7 Tflops 采样，FID-10K 为 25.9；DiT-XL/2 只用 128 步、15.2 Tflops，FID-10K 为 23.7。采样计算量高得多的较小模型，仍然不如采样更省的大模型。",
      "另一组是训练量：只训练 2.35M 步（与 ADM 的训练量相近）时，DiT-XL/2 仍取得 FID 2.55，超过此前所有扩散模型。两点共同说明，训练时的模型计算量比推理时的采样计算量更关键。",
      "对视频生成尤其重要：视频 token 数远大于图像，靠增加采样步数硬堆质量非常不划算。工程上更合理的做法是把预算放在更大的模型或更好的训练上，再配合少步采样。"
    ],
    takeaway: "采样步数买的是更充分的去噪，不是更强的模型。"
  },
  {
    id: "spacetime-patches",
    question: "Sora 的 spacetime patches 与 DiT 的 patch 有什么本质变化？为什么统一表示重要？",
    answer: [
      "DiT 的 patch 是二维的：潜空间特征图切成空间 patch，条件主要是时间步与类别。Sora 把 patch 扩展到时空：视频先经压缩网络压到低维潜空间，压缩同时发生在空间与时间两个维度，再在潜变量上切 spacetime patch，每个 patch 作为一个 transformer token；图像被视为只有一帧的视频，因此共享同一套表示。",
      "统一表示的价值在于不用先把不同分辨率、时长、宽高比的数据 resize、crop 或 trim 到固定尺寸，而是各自切成 patch 序列。模型看到的 token 数可变，但 token 的语义一致；推理时通过把随机初始化的 patch 排成合适大小的网格来控制输出尺寸。",
      "报告明确说在原生尺寸上训练有两个好处：采样灵活，同一个模型可以生成横屏、竖屏与任意比例，也可以先低分辨率原型再生成高分辨率；构图更好，避免统一裁成正方形时把主体裁掉。报告没有说明 Sora 是否使用 adaLN-Zero，不能把 DiT 的条件注入方式直接套过去。"
    ],
    takeaway: "从二维空间 patch 到三维时空 patch，换来的是可变尺寸与图像视频共享表示。"
  },
  {
    id: "sora-evidence",
    question: "Sora 报告里哪些是事实、哪些是推测？「世界模拟器」应该怎么读？",
    answer: [
      "报告在开头就声明模型与实现细节不在报告中。公开材料没有给出参数量、层数、隐藏维，视频压缩网络的结构与压缩率，训练数据规模与配比，训练算力、batch size、优化器与步数，文本编码器结构，以及采样器、guidance 与推理成本。任何关于这些的具体数字，如果没有官方来源，都只能视为推测。",
      "报告展示的能力是定性的：文本到视频、图像到视频、视频延展、视频到视频编辑、视频连接与图像生成；以及 3D 一致性、长程一致性与对象恒存、与世界交互、模拟数字世界等「涌现」现象。这些是作者的观察与解释，不是受控实验证明的因果结论，也没有与基线在统一 benchmark 上的定量对比或消融。",
      "同一份报告也列出失败模式：不能准确模拟玻璃碎裂等基本物理交互，吃东西等交互不总是带来正确的物体状态变化，长视频中会出现不一致，物体可能自发出现。所以报告的说法是「有潜力成为通用物理世界模拟器」，而不是「已经是」。把它称为 world simulator 时，最好保留这个限定语。"
    ],
    takeaway: "Sora 是方向性系统报告，不是可复现论文；能力展示是定性证据，不是机制证明。"
  },
  {
    id: "video-routes-comparison",
    question: "DiT 与 Sora 路线和像素空间扩散、级联扩散、自回归视频生成相比，取舍在哪？",
    answer: [
      "像素空间视频扩散直接在像素上做扩散，用 3D U-Net 同时建模空间与时间，概念简单，但高分辨率视频的像素量太大；级联视频扩散用多个扩散模型逐级超分，从低分辨率生成到高分辨率，配合时空分离的 3D U-Net；自回归视频生成先用 VQ-VAE 把视频离散成 token，再用 Transformer 预测下一个 token，与扩散路线在 token 化上相似，但生成目标不同。",
      "Sora 的位置是潜空间加 patch 化加 diffusion transformer 加原生可变尺寸。它不是第一个做视频扩散的，也不是第一个用 Transformer 的，而是把这些选择组合到一个足够大的模型上，并用统一的 patch 表示处理异构视觉数据。",
      "代价也明确：标准注意力的成本随序列长度平方增长，高分辨率长视频的 token 数很大；VAE 或压缩网络的重建质量与压缩率成为生成上限，且没有与扩散模型联合优化；DiT 的条件主要是类别标签，真正的文本、布局、运动控制需要更复杂的条件机制；评估仍以 FID 为主，视频还需要时间一致性与运动合理性指标。"
    ],
    takeaway: "Sora 的取舍是「先压缩、再 patch 化、再 Transformer」，用统一表示换可变尺寸与规模化。"
  }
];

export default faq;
