import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "policy-gradient-theory",
  title: "策略梯度的收敛性",
  navTitle: "策略梯度理论",
  desc: "REINFORCE 无偏、Robbins-Monro 步长几乎处处收敛，但 J(θ) 非凹，只能到驻点；自然梯度、TRPO、PPO 是在不同层面让更新更稳的工程缓解。",
  category: "强化学习",
  topic: "策略梯度",
  icon: "📉",
} satisfies Tutorial;

export default tutorial;
