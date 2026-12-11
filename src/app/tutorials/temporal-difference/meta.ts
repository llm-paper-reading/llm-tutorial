import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "temporal-difference",
  title: "时序差分学习:边走边学",
  navTitle: "时序差分学习",
  desc: "模型未知怎么办?TD 融合动态规划的自举与蒙特卡洛的免模型,走一步就学一步。随机游走里看它如何击败 MC,以及它为何是 Q-learning、Actor-Critic 的共同内核。",
  category: "强化学习",
  topic: "价值方法",
  icon: "⏱️",
} satisfies Tutorial;

export default tutorial;
