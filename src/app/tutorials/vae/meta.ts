import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "vae",
  title: "VAE：给自编码器一个概率潜空间",
  navTitle: "VAE",
  desc: "从普通自编码器的潜空间缺陷出发，推导 ELBO、重参数化与 KL 正则，讲清 β-VAE、后验坍塌、自由比特、采样插值，以及 VAE 与 GAN、扩散模型的分工。",
  category: "无监督学习",
  topic: "生成模型",
  icon: "🎲",
} satisfies Tutorial;

export default tutorial;
