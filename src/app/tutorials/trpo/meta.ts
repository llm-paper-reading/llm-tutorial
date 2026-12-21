import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "trpo",
  title: "TRPO：信赖域与单调提升",
  navTitle: "TRPO",
  desc: "TRPO 在 KL 硬约束下最大化替代优势，用二阶自然梯度与线搜索保证每步不退步；理解 PPO 一阶近似的直接前置。",
  category: "强化学习",
  topic: "策略梯度",
  icon: "📐",
} satisfies Tutorial;

export default tutorial;
