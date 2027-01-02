import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "model-based-rl-advanced",
  title: "基于模型的 RL 进阶：MPC、PETS 与离线设定",
  navTitle: "基于模型的 RL 进阶",
  desc: "模型不仅能拿来规划，也能直接当控制器：MPC 每一步滚动求解，PETS 用集成与不确定性前瞻规划，离线设定下模型无法再去环境验证，还要警惕模型误差被策略利用。",
  category: "强化学习",
  icon: "🗺️",
} satisfies Tutorial;

export default tutorial;
