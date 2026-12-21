import type { Paper } from "@/lib/papers";

const paper = {
  slug: "ddpm",
  title: "DDPM：去噪扩散概率模型",
  navTitle: "DDPM",
  paperTitle: "Denoising Diffusion Probabilistic Models",
  desc: "用一个固定的前向加噪过程和学习的反向去噪过程建模数据分布；训练目标可化简为预测噪声的简单回归，CIFAR-10 上取得 FID 3.17，并扩展到 256×256 LSUN。",
  motivation: "GAN 训练不稳定、似然模型表达能力受限，扩散模型则把生成拆成很多步小去噪。DDPM 的动机是给出一个训练简单、采样质量高、又有概率论基础的生成框架。",
  tags: ["基础架构", "生成模型", "扩散模型", "视觉", "评测与基准"],
  icon: "🎨",
  authors: ["Jonathan Ho", "Ajay Jain", "Pieter Abbeel"],
  venue: "NeurIPS 2020",
  year: 2020,
  arxivUrl: "https://arxiv.org/abs/2006.11239",
  sourceUrl: "https://arxiv.org/pdf/2006.11239",
  codeUrl: "https://github.com/hojonathanho/diffusion",
} satisfies Paper;

export default paper;
