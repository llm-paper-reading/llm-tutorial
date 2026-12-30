import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "sam-vs-semantic",
    question: "SAM 的「可提示分割」与语义分割、实例分割到底差在哪？",
    answer: [
      "SAM 提出的是 promptable segmentation：给定一张图像和一个提示，返回一个在该提示下有效的 mask。提示可以是稀疏的前景/背景点、边界框、自由文本，也可以是粗略的 mask。「有效」不要求唯一：一个点可能落在衣服上，也可能落在人身上，模型要在歧义下给出合理的多个答案。",
      "它不是语义分割模型，也不是全景分割模型：不输出类别，只输出「属于某个物体」的 mask；也不保证枚举图像中的所有物体，除非用足够密的网格点去提示。论文明确说，如何用简单提示实现语义分割与全景分割仍是开放问题。",
      "所以把 SAM 当成「万能分割」会失望；把它当成「可提示的 mask 生成器」才符合设计目标。若下游需要类别，仍要外接分类器、检测器或语义头。"
    ],
    takeaway: "SAM 输出的是提示条件下的 mask，不是类别图或全图物体清单。"
  },
  {
    id: "three-masks",
    question: "为什么 SAM 一次输出三个 mask，训练时却只回传损失最小的那个？",
    answer: [
      "这是为了解决提示歧义。mask decoder 默认同时输出三个 mask，分别对应整体、部分、子部分这类嵌套结构。一个点可能指衣服，也可能指人；如果只输出一个 mask，模型会被迫把所有可能解释平均掉。",
      "训练时对每个预测 mask 都计算损失，但只从损失最小的那个回传梯度。这样每个输出头可以专门覆盖一种合理解释，而不用互相妥协。推理时每个 mask 附带一个预测 IoU，用来排序置信度。",
      "这个设计的影响不只是「多几个头」：单点提示不再被平均；用户可以在三个候选里选最符合意图的那个；数据引擎也可以用置信度自动过滤高质量 mask。"
    ],
    takeaway: "多输出负责覆盖歧义，最小损失回传负责让每个头专精。"
  },
  {
    id: "encoder-decoder-split",
    question: "SAM 为什么把 image encoder 做得很重、mask decoder 做得很轻？",
    answer: [
      "SAM 的结构是 image encoder、prompt encoder、mask decoder 三部分，核心思路是「图像只编码一次，提示可以反复查询」。image encoder 是 MAE 预训练的 ViT-H/16，输入统一缩放到 1024×1024，输出 64×64 的 embedding；为了兼顾高分辨率与计算量，它使用 14×14 的窗口注意力，并在四个等间隔位置插入全局注意力块。",
      "mask decoder 只有两层 Transformer block，embedding 维 256，8 个注意力头，MLP 内部维 2048。它做 prompt 到 image 与 image 到 prompt 两个方向的交叉注意力，输出端用多个 output token 经 3 层 MLP 生成动态线性分类器权重，再与上采样后的图像 embedding 做逐点乘积得到 mask；上采样用两层 2×2 转置卷积把 64×64 恢复到 256×256。",
      "这样分工的收益是交互快：decoder 计算量不到 image encoder 的 1%，用户每点一下只跑轻量 decoder。论文给出的数字是 prompt encoder 与 mask decoder 在浏览器 CPU 上约 50ms 就能输出 mask，而 image encoder 需要 GPU 或更强的 CPU。所以「交互响应快」和「整体实时」是两件事。"
    ],
    takeaway: "图像编码一次、提示反复查询，是把重计算和交互延迟分开的关键。"
  },
  {
    id: "zero-shot-boundary",
    question: "SAM 的零样本能力边界在哪里？为什么单点提示领先 RITM、多点提示却趋于持平？",
    answer: [
      "SAM 在 23 个分割数据集上做零样本评估，覆盖医学、遥感、街景、室内、水下等分布，任务包括单点有效 mask、边缘检测、物体候选、实例分割与文本到 mask。单点提示下，它的平均 mIoU 优于此前最强的交互式分割器 RITM；随着提示点增多，两者差距缩小，逐渐持平。",
      "论文的解释是：单点提示本身有歧义，SAM 的多 mask 输出与大规模训练让它在歧义下更稳；但当提示足够多、任务变成高精度交互式分割时，专门为交互优化的方法仍然更强。这里的「零样本」指不在下游数据集上训练或微调，不是不需要任何适配；论文也承认医学、遥感等专业领域不如领域专用工具，文本到 mask 只是探索性结果。"
    ],
    bullets: [
      "细结构会漏掉，边界不如「放大再分割」的方法锐利。",
      "有时会幻觉出小的、不连通的组件。",
      "用户提供很多点时，专用交互式分割方法可能更好。",
      "prompt encoder 与 decoder 很快，但重量级 image encoder 让整体不是实时。"
    ],
    takeaway: "零样本省的是下游训练，不省提示设计、mask 选择与领域适配。"
  },
  {
    id: "data-engine",
    question: "SA-1B 的数据引擎为什么分三个阶段？11M 图像必须全部用完吗？",
    answer: [
      "分割 mask 不像图文对那样在互联网上大量存在，所以团队让模型与标注共同迭代。assisted-manual 阶段用 SAM 辅助标注员，得到 120K 图像、4.3M masks，平均每图 20 个 mask，标注速度从每 mask 34 秒降到 14 秒；semi-automatic 阶段先自动检测置信 mask、再让标注员补充遗漏物体，增加 180K 图像、5.9M masks，累计 10.2M，每图 mask 数提高到 72；fully automatic 阶段用 32×32 网格点提示，加置信度/稳定性过滤与 NMS，得到 11M 图像、1.1B masks，99.1% 由模型自动生成。",
      "质量上，团队随机抽 500 张图、约 50K 个 mask 让专业标注员修正，再计算自动 mask 与修正 mask 的 IoU：94% 的 pair 超过 90% IoU，97% 超过 75%；此前工作估计的人际标注一致性是 85–91% IoU。也就是说，自动 mask 的质量已经接近人工标注。",
      "数据规模的消融更有实践意义：用全部三个阶段的数据与只用自动阶段的数据，最终效果接近；只用约 10% 的 SA-1B（约 1M 图像）与用全部 11M 图像，效果可比；image encoder 从 ViT-B 到 ViT-H 有明显提升，但 ViT-H 相对 ViT-L 只有边际收益。SA-1B 的价值主要在多样性，资源有限时 1M 图像是合理起点。"
    ],
    takeaway: "三阶段是「模型帮标注、标注反哺模型」的迭代，数据规模不是必须吃满。"
  },
  {
    id: "dino-ibot",
    question: "DINOv2 的 DINO 与 iBOT 两个目标分别学什么，为什么要同时用？",
    answer: [
      "DINO 是图像级自蒸馏：学生网络与教师网络看同一张图的不同视图，学生预测教师的输出分布，教师由学生的指数移动平均更新。损失是交叉熵，教师分布经过 centering 与 sharpening：centering 防止某个维度主导，sharpening 防止分布塌缩。",
      "iBOT 是 patch 级掩码建模：随机遮住一部分 patch，让学生在遮住的位置预测教师在该位置的 token 分布。图像级目标学全局语义，patch 级目标学局部细节；两者互补，缺一个都会让特征在某类任务上偏科。",
      "这也解释了 DINOv2 在密集预测与检索上的优势：如果只有全局目标，分割、深度这类密集任务缺少局部信息；只有 patch 目标，语义一致性又不足。iBOT 的 patch 级损失迫使模型保留局部信息，DINO 的全局损失保证语义一致。"
    ],
    takeaway: "全局目标管语义，patch 目标管细节，缺一不可。"
  },
  {
    id: "training-details",
    question: "DINOv2 的 untied heads、SwAV centering、KoLeo 正则各自解决什么问题？",
    answer: [
      "这三个改动分别对应目标解耦、教师稳定与特征铺开，单独看都不复杂，组合起来才解决自监督训练的几个老问题。",
      "KoLeo 的形式是 −1/n Σ log(d_i,n)，其中 d_i,n 是第 i 个特征到最近邻特征的距离。最小化它等价于让最近邻尽量远，从而把特征「摊开」，防止少数维度聚集。"
    ],
    bullets: [
      "untied heads：DINO head 与 iBOT head 不共享参数，避免两个目标互相牵制。",
      "SwAV centering：用 Sinkhorn-Knopp 式的中心化稳定教师分布。",
      "KoLeo 正则：鼓励特征在空间中均匀分布，防止少数维度聚集。",
      "高分辨率适配：先在较低分辨率训练，再在 518×518 上短时间适配，提升密集任务表现。"
    ],
    takeaway: "四个细节分别管目标解耦、教师稳定、特征铺开与密集任务适配。"
  },
  {
    id: "lvd-and-probe",
    question: "DINOv2 的「无监督」是否意味着不需要数据处理？86.5% 的线性探针说明什么？",
    answer: [
      "不是。DINOv2 构建了 curated 数据集 LVD-142M：从公开网页抓 1.2B 张唯一图像，去重、NSFW 过滤、人脸模糊；用 ImageNet-22k、ImageNet-1k、Google Landmarks 与若干细粒度数据集作为「好数据」的种子；用 ImageNet-22k 预训练的 ViT-H/16 计算 embedding，对未筛选数据做 k-means 聚类，从与种子最近的簇中检索图像；最后再去重与平衡，得到 142M 张。整个 curation 过程在 20 个节点、每节点 8 张 V100-32GB 上跑不到两天。",
      "「无监督」指不需要人工标签，不是不需要数据处理。消融显示，相同训练迭代下，LVD-142M 上训练的 ViT-g 在多数基准上优于 ImageNet-22k 上训练的 ViT-g；数据多样性带来的收益，超过了单纯增加模型规模。",
      "评估方式是冻结 backbone 加线性分类器。ViT-g/14 在 ImageNet-1k 上线性探针 86.5%、kNN 83.5%，比此前最好的自监督特征 iBOT ViT-L/16 高 4.2 个百分点，比 OpenCLIP ViT-G/14 高 0.3、比 EVA-CLIP 高 0.1；ImageNet-V2 上 78.4%，比 EVA-CLIP 高约 1 个百分点。微调只带来约 2 个点提升（224 下 86.5 到 88.5，448 下 86.7 到 88.9），说明特征本身已经很强，微调是可选的。"
    ],
    takeaway: "无监督省的是标签，不省数据 curation；冻结特征已经接近微调。"
  },
  {
    id: "sam-vs-dinov2",
    question: "SAM 与 DINOv2 可以互相替代吗？能不能用 DINOv2 替换 SAM 的编码器？",
    answer: [
      "不是替代关系。SAM 的输出是任务结果：一个 mask；DINOv2 的输出是中间表示：一组图像或 patch 特征。一个解决「按提示分割」，一个解决「通用特征怎么学」，问题层面不同。",
      "两者可以组合：用 DINOv2 特征做检索、聚类或分类，先找到候选区域，再用 SAM 做精细分割；也可以用 DINOv2 的 patch 特征做语义匹配、用 SAM 的 mask 做边界。还可以把 DINOv2 作为分割模型初始化，再利用分割标签微调。",
      "但「用 DINOv2 替换 SAM 编码器」不是论文结论。SAM 原论文的 image encoder 是 MAE 预训练的 ViT-H，不是 DINOv2；替换需要重新训练与评估。与 CLIP 的关系也类似：CLIP 有文本监督，擅长零样本文本查询；DINOv2 没有文本监督，擅长纯视觉密集特征与检索；SAM 的文本提示恰好用 CLIP 文本编码器，这是组合，不是替代。"
    ],
    takeaway: "SAM 给结果，DINOv2 给表示；能组合，不能互换。"
  }
];

export default faq;
