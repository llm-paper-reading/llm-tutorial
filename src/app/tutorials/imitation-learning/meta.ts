import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "imitation-learning",
  title: "模仿学习:从示范中学习",
  navTitle: "模仿学习",
  desc: "没有奖励信号、只有专家示范,怎么学策略?行为克隆把它当监督学习,却栽在「级联误差」上;DAgger 边走边问、用学习者轨迹纠偏;逆向强化学习(IRL)从示范反推奖励;GAIL 把 IRL+RL 映射到 GAN,判别器即隐式奖励——免显式奖励、免内层 RL 循环。",
  category: "强化学习",
  icon: "🎓",
} satisfies Tutorial;

export default tutorial;
