import type { Paper } from "@/lib/papers";

const paper = {
  slug: "clip",
  title: "CLIP：用自然语言监督学可迁移视觉模型",
  navTitle: "CLIP",
  paperTitle: "Learning Transferable Visual Models From Natural Language Supervision",
  desc: "用 4 亿对互联网图文做对比学习，把图像和文本映射到同一嵌入空间；推理时用自然语言描述类别，无需微调即可零样本迁移，ViT-L/14 在 ImageNet 零样本上达到 76.2%。",
  motivation: "传统视觉模型依赖固定类别的标注数据，换一个任务就要重新收集标签。CLIP 的动机是把「分类」改写成「图文匹配」，用自然语言监督获得开放词汇的零样本迁移能力。",
  tags: ["多模态", "基础架构", "视觉", "表示学习", "评测与基准"],
  icon: "🖼️",
  authors: ["Alec Radford", "Jong Wook Kim", "Chris Hallacy", "et al."],
  venue: "ICML 2021",
  year: 2021,
  arxivUrl: "https://arxiv.org/abs/2103.00020",
  sourceUrl: "https://arxiv.org/pdf/2103.00020",
  codeUrl: "https://github.com/openai/CLIP",
} satisfies Paper;

export default paper;
