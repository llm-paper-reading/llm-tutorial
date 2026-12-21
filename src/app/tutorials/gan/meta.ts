import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "gan",
  title: "GAN：生成器与判别器的博弈",
  navTitle: "GAN",
  desc: "从隐式生成模型出发，理解生成器与判别器的 minimax 博弈、JS 散度视角与 mode collapse，并梳理 DCGAN、WGAN、WGAN-GP、谱归一化和 TTUR 等训练技巧。",
  category: "无监督学习",
  topic: "生成模型",
  icon: "⚔️",
} satisfies Tutorial;

export default tutorial;
