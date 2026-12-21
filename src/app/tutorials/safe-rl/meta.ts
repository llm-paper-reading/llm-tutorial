import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "safe-rl",
  title: "安全强化学习：带约束的优化",
  navTitle: "安全 RL",
  desc: "奖励越大越好，但代价不能越界？从 CMDP 出发，比较 CPO 的信赖域投影、PPO-Lagrangian 的对偶乘子与 Recovery RL 的安全滤波。",
  category: "强化学习",
  topic: "进阶主题",
  icon: "🛡️",
} satisfies Tutorial;

export default tutorial;
