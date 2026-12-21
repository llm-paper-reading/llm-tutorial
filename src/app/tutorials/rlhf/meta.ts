import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "rlhf",
  title: "从 RL 到 RLHF:对齐大模型",
  navTitle: "从 RL 到 RLHF",
  desc: "ChatGPT 为何「听话」?奖励模型 + PPO/DPO + 反向 KL 约束,把语言模型对齐到人类偏好。强化学习在大模型时代的杀手级应用。",
  category: "强化学习",
  topic: "策略与对齐",
  icon: "🎀",
} satisfies Tutorial;

export default tutorial;
