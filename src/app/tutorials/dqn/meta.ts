import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "dqn",
  title: "DQN:用神经网络逼近 Q 表",
  navTitle: "DQN",
  desc: "状态太多、Q 表存不下?用神经网络逼近 Q 值,再靠经验回放 + 目标网络稳住训练。DeepMind 用它仅凭像素玩通 Atari,深度强化学习就此起飞。",
  category: "强化学习",
  topic: "价值方法",
  icon: "👾",
} satisfies Tutorial;

export default tutorial;
