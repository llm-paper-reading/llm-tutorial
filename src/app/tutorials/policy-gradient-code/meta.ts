import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "policy-gradient-code",
  title: "策略梯度源码走读",
  navTitle: "源码走读",
  desc: "把策略梯度定理、GAE 与 PPO 裁剪落到真实代码：对照 Spinning Up、CleanRL 单文件 PPO 与 Stable-Baselines3 三份实现。",
  category: "强化学习",
  topic: "策略梯度",
  icon: "🔍",
} satisfies Tutorial;

export default tutorial;
