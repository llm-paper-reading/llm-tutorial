import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "contrastive-learning",
  title: "对比学习：把相似样本拉到一起",
  navTitle: "对比学习",
  desc: "无标签也能学到好表征：从正负样本与 InfoNCE 出发，讲清 SimCLR、MoCo 的关键设计、评估协议，以及它与自编码器、MAE、JEPA 的区别。",
  category: "无监督学习",
  topic: "表征学习",
  icon: "🧲",
} satisfies Tutorial;

export default tutorial;
