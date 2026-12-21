import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "autoencoder",
  title: "自编码器：用重构学表征",
  navTitle: "自编码器",
  desc: "没有标签也能学表征：把输入压缩进瓶颈再重构回来，重构压力会逼模型保留真正重要的结构。",
  category: "无监督学习",
  topic: "表征学习",
  icon: "🧬",
} satisfies Tutorial;

export default tutorial;
