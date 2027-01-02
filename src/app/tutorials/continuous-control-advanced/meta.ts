import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "continuous-control-advanced",
  title: "连续控制进阶：REDQ、扩散策略与安全 RL",
  navTitle: "连续控制进阶",
  desc: "REDQ 用集成 critic 降过估计解锁高 UTD，扩散策略把动作生成变成去噪过程以表达多模态分布，安全 RL 用约束 MDP 与 CPO 管住代价，LQR 则给出连续控制问题的解析解对照。",
  category: "强化学习",
  topic: "策略与对齐",
  icon: "🤖",
} satisfies Tutorial;

export default tutorial;
