import type { Paper } from "@/lib/papers";

const paper = {
  slug: "vit",
  title: "ViT：把图像切成 patch 的视觉 Transformer",
  navTitle: "ViT",
  paperTitle: "An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale",
  desc: "把 224×224 图像切成 16×16 的 patch，线性投影成 token 序列，直接送进标准 Transformer；在 JFT-300M 大规模预训练后，ViT-H/14 达到 ImageNet 88.55%，证明纯 Transformer 可以替代 CNN 做视觉主干。",
  motivation: "CNN 的局部性与平移等变性是强先验，但也限制了全局建模。ViT 的动机是去掉这些视觉专属结构，用标准 Transformer 在足够大的数据上直接学 patch 之间的关系。",
  tags: ["基础架构", "视觉", "预训练", "表示学习", "评测与基准"],
  icon: "🧩",
  authors: ["Alexey Dosovitskiy", "Lucas Beyer", "Alexander Kolesnikov", "et al."],
  venue: "ICLR 2021",
  year: 2021,
  arxivUrl: "https://arxiv.org/abs/2010.11929",
  sourceUrl: "https://arxiv.org/pdf/2010.11929",
  codeUrl: "https://github.com/google-research/vision_transformer",
} satisfies Paper;

export default paper;
