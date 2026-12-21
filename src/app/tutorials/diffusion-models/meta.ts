import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "diffusion-models",
  title: "扩散模型：从加噪到去噪生成",
  navTitle: "扩散模型",
  desc: "从 VAE 与 GAN 的局限出发，推导扩散模型的前向加噪链、闭式采样与反向去噪目标，讲清 DDPM、DDIM、classifier-free guidance、score matching 与 SDE 视角，以及噪声调度和训练/采样成本的关键取舍。",
  category: "无监督学习",
  topic: "生成模型",
  icon: "💨",
} satisfies Tutorial;

export default tutorial;
