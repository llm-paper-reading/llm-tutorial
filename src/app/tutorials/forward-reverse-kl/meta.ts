import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "forward-reverse-kl",
  title: "前向 KL vs 反向 KL",
  desc: "KL 不对称,朝哪个方向优化会学出完全不同的模型:前向「铺得广、覆盖所有峰」,反向「抓得准、择一收窄」。VAE、RLHF、知识蒸馏的分水岭。",
  category: "基础理论",
  topic: "信息论",
  icon: "↔️",
} satisfies Tutorial;

export default tutorial;
