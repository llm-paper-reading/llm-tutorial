import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "ppo",
  title: "PPO：别让一步迈太大",
  navTitle: "PPO",
  desc: "PPO 是 TRPO 的一阶近似：用概率比裁剪把更新拴在旧策略附近。裁剪目标、完整损失、偏差-方差分析、PPO-Penalty、KL 早停与可运行训练循环。",
  category: "强化学习",
  topic: "策略梯度",
  icon: "✂️",
} satisfies Tutorial;

export default tutorial;
