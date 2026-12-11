import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "cross-entropy-kl",
  title: "交叉熵与 KL 散度",
  desc: "用「错误的信念」编码真相要付多少代价?交叉熵、KL 散度、前向 vs 反向 KL——分类损失与 VAE/RLHF 的共同根基。",
  category: "基础理论",
  topic: "信息论",
  icon: "📐",
} satisfies Tutorial;

export default tutorial;
