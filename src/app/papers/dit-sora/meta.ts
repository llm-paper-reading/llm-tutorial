import type { Paper } from "@/lib/papers";
const paper = {
  slug: "dit-sora",
  title: "DiT 与 Sora：视频生成的扩散 Transformer",
  navTitle: "DiT 与 Sora",
  paperTitle: "Scalable Diffusion Models with Transformers",
  desc: "DiT 用 Transformer 替换 U-Net，在潜空间 patch 上做扩散；DiT-XL/2 在 ImageNet 256×256 上 FID 2.27。Sora 把同一思路扩展到视频的 spacetime patches，支持可变时长、分辨率与宽高比。",
  motivation: "U-Net 的归纳偏置限制了扩散模型的 scaling，而 Transformer 在语言与视觉上展现了更好的 scaling 性质。DiT 的动机是验证「扩散 + Transformer」能否随 Gflops 稳定变好，Sora 则把这套思路推向视频世界模型。",
  tags: ["基础架构", "多模态", "生成模型", "扩散模型", "视频", "视觉"],
  icon: "🎬",
  authors: ["William Peebles", "Saining Xie"],
  venue: "ICCV 2023",
  year: 2022,
  arxivUrl: "https://arxiv.org/abs/2212.09748",
  sourceUrl: "https://arxiv.org/pdf/2212.09748",
} satisfies Paper;
export default paper;
