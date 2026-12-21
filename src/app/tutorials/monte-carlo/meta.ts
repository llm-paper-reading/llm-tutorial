import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "monte-carlo",
  title: "蒙特卡洛方法:用经验说话",
  navTitle: "蒙特卡洛方法",
  desc: "不知道模型怎么办?反复跑回合、把真实回报平均起来——价值就是经验回报的均值。首次/每次访问、ε-软控制、重要性采样,以及它为何是 REINFORCE 拿 Gₜ 当梯度的根源。",
  category: "强化学习",
  topic: "价值方法",
  icon: "🎲",
} satisfies Tutorial;

export default tutorial;
