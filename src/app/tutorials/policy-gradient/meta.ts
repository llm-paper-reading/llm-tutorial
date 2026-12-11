import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "policy-gradient",
  title: "策略梯度：从定理到 REINFORCE",
  navTitle: "策略梯度",
  desc: "策略梯度不是单一算法，而是一族直接优化策略的方法。本文讲清核心思想、策略梯度定理、REINFORCE 与高方差，并给出 Actor-Critic、TRPO、PPO 的路线图。",
  category: "强化学习",
  topic: "策略梯度",
  icon: "🎢",
} satisfies Tutorial;

export default tutorial;
