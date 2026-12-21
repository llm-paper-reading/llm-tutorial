import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "dynamic-programming",
  title: "动态规划:精确求解 MDP",
  navTitle: "动态规划",
  desc: "如果环境规则完全已知,根本不用试错——贝尔曼方程 + 价值迭代/策略迭代直接把最优策略算出来。这是 Q-learning、DQN 都在近似的理论地基。",
  category: "强化学习",
  topic: "价值方法",
  icon: "📐",
} satisfies Tutorial;

export default tutorial;
