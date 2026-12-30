/**
 * 教程章节主页注册表：领域（category）与板块（topic）都可以有主页。
 *
 * - 侧边栏里登记了主页的章节，标题会渲染成链接，折叠按钮独立放在右侧；
 * - 没有登记主页的章节（例如论文/博客的导航）保持普通标签 + 折叠按钮；
 * - `href` 可选：用于直接复用已有页面（如「监督学习」领域指向「监督学习总览」），
 *   此时不再生成 /tutorials/sections/<slug>/ 页面。
 * 新增章节主页时在这里补一条即可，导航、静态路由与 sitemap 会自动生效。
 */
export interface TutorialSection {
  /** 归属层级：领域（category）或板块（topic）。 */
  kind: "category" | "topic";
  /** 与 Tutorial.category / Tutorial.topic 对应的名称。 */
  name: string;
  /** 路由片段：/tutorials/sections/<slug>/（有 href 时不生成）。 */
  slug: string;
  /** 列表与页面头部图标。 */
  icon: string;
  /** 章节主页的导读，1–3 句。 */
  description: string;
  /** 直接复用已有页面（如总览教程）；设置后不生成 sections 页面。 */
  href?: string;
  /** 已有独立 MDX 章节页（如「监督学习」）；设置后动态路由不生成该 slug。 */
  staticPage?: boolean;
}

export const tutorialSections: TutorialSection[] = [
  // —— 领域 ——
  {
    kind: "category",
    name: "基础理论",
    slug: "fundamentals",
    icon: "🧮",
    description:
      "概率、数值计算、距离度量与信息论：这些是后面所有模型、损失与训练目标的共同语言。",
  },
  {
    kind: "category",
    name: "监督学习",
    slug: "supervised-learning",
    icon: "🧭",
    staticPage: true,
    description:
      "从线性模型、经典分类器到树与集成：用带标签数据学习输入到输出的映射。",
  },
  {
    kind: "category",
    name: "无监督学习",
    slug: "unsupervised-learning",
    icon: "🔍",
    description:
      "聚类、降维、表征学习与生成模型：在没有标签时发现结构、压缩表示或建模数据分布。",
  },
  {
    kind: "category",
    name: "强化学习",
    slug: "reinforcement-learning",
    icon: "🕹️",
    staticPage: true,
    description:
      "从多臂老虎机、动态规划到策略梯度、离线 RL 与对齐：智能体通过与环境交互学习决策。",
  },
  {
    kind: "category",
    name: "前沿与对齐",
    slug: "frontier-and-alignment",
    icon: "🚀",
    description:
      "知识蒸馏与 LLM 解码等前沿主题：把模型能力压缩、迁移或稳定地生成出来。",
  },
  {
    kind: "category",
    name: "评估与调优",
    slug: "evaluation-and-tuning",
    icon: "🎯",
    description:
      "模型评估、交叉验证与过拟合正则化：判断模型是否真的更好，以及如何调。",
  },
  {
    kind: "category",
    name: "大模型后训练",
    slug: "llm-post-training",
    icon: "🧰",
    description:
      "从 Base Model 到可用助手：指令微调、偏好对齐与 LoRA 参数高效微调。",
  },
  {
    kind: "category",
    name: "深度学习",
    slug: "deep-learning",
    icon: "🧠",
    description: "神经网络与反向传播：现代深度模型的共同基础。",
  },
  {
    kind: "category",
    name: "推理与系统",
    slug: "inference-systems",
    icon: "⚙️",
    description: "GPU 执行模型、内存层级、Roofline 与 kernel 优化基础，为阅读 FlashAttention、TileLang 等推理系统论文做准备。",
  },

  // —— 板块 ——
  {
    kind: "topic",
    name: "信息论",
    slug: "information-theory",
    icon: "📡",
    description:
      "熵、交叉熵、KL 散度与损失函数：理解模型在最小化什么。",
  },
  {
    kind: "topic",
    name: "线性模型",
    slug: "linear-models",
    icon: "📈",
    description:
      "线性回归、逻辑回归与梯度下降：最基础也最常用的参数模型。",
  },
  {
    kind: "topic",
    name: "经典分类器",
    slug: "classic-classifiers",
    icon: "🗂️",
    description:
      "KNN、SVM 与朴素贝叶斯：在小数据与低维问题上仍然好用的经典方法。",
  },
  {
    kind: "topic",
    name: "树与集成",
    slug: "tree-and-ensemble",
    icon: "🌳",
    description:
      "从单棵决策树到随机森林与梯度提升：先看一棵树如何用信息增益或方差下降递归划分，再看 Bagging 与 Boosting 如何把许多树组合成更稳、更强的模型。读完这一组，再进入 XGBoost 等工业实现会顺很多。",
  },
  {
    kind: "topic",
    name: "聚类",
    slug: "clustering",
    icon: "🧩",
    description:
      "聚类是在没有标签时发现数据分组。这一组从 K-means 出发，覆盖划分、密度、层次、图与概率模型几条路线；重点不是记算法，而是理解「簇的定义」如何决定算法选择。",
  },
  {
    kind: "topic",
    name: "降维与流形学习",
    slug: "dimensionality-reduction",
    icon: "🌀",
    description:
      "PCA、t-SNE、UMAP 与 Kernel PCA：把高维数据压到低维，同时尽量保留邻域或方差结构。",
  },
  {
    kind: "topic",
    name: "表征学习",
    slug: "representation-learning",
    icon: "🧬",
    description:
      "自编码器、word2vec 与对比学习：用重构、上下文或正负样本学习可迁移的表示。",
  },
  {
    kind: "topic",
    name: "生成模型",
    slug: "generative-models",
    icon: "🎨",
    description: "GAN、VAE 与扩散模型：学习数据分布并采样生成新样本。",
  },
  {
    kind: "topic",
    name: "价值方法",
    slug: "value-methods",
    icon: "💰",
    description:
      "动态规划、蒙特卡洛、时序差分与 DQN：先估计价值，再据此选动作。",
  },
  {
    kind: "topic",
    name: "策略梯度",
    slug: "policy-gradient",
    icon: "🕹️",
    description:
      "REINFORCE、Actor-Critic、TRPO 与 PPO：直接优化策略，让高回报动作概率上升。",
  },
  {
    kind: "topic",
    name: "策略与对齐",
    slug: "policy-and-alignment",
    icon: "⚖️",
    description:
      "RLHF、GRPO/RLVR 与连续控制：把 RL 用到人类偏好、可验证奖励与真实控制任务。",
  },
  {
    kind: "topic",
    name: "进阶主题",
    slug: "advanced-topics",
    icon: "🧗",
    description:
      "元强化学习、持续学习与安全 RL：让智能体学得更快、不忘旧知识、并满足约束。",
  },
  {
    kind: "topic",
    name: "知识蒸馏",
    slug: "knowledge-distillation",
    icon: "💧",
    description:
      "把强模型的能力迁移到小模型：logits、软标签、推理链与 on-policy 蒸馏。",
  },
];

export function getCategorySection(
  name: string,
): TutorialSection | undefined {
  return tutorialSections.find(
    (section) => section.kind === "category" && section.name === name,
  );
}

export function getTopicSection(name: string): TutorialSection | undefined {
  return tutorialSections.find(
    (section) => section.kind === "topic" && section.name === name,
  );
}

export function getTutorialSectionBySlug(
  slug: string,
): TutorialSection | undefined {
  return tutorialSections.find((section) => section.slug === slug);
}

/** 章节标题的链接：优先用 href（复用已有页面），否则走生成的 sections 页。 */
export function getTutorialSectionHref(section: TutorialSection): string {
  return section.href ?? `/tutorials/sections/${section.slug}`;
}
