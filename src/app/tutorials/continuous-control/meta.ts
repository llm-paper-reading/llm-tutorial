import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "continuous-control",
  title: "连续控制:DDPG 到 SAC",
  navTitle: "连续控制",
  desc: "机器人关节、方向盘转角是连续实数,没法对动作取 argmax。确定性 actor 替代 max(DDPG)、孪生 critic 治高估(TD3)、最大熵强探索(SAC)——机器人与自动驾驶的 RL 主力。",
  category: "强化学习",
  topic: "策略与对齐",
  icon: "🤖",
} satisfies Tutorial;

export default tutorial;
