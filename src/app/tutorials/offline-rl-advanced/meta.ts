import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "offline-rl-advanced",
  title: "离线 RL 进阶：序列建模、模型基础与离线评估",
  navTitle: "离线 RL 进阶",
  desc: "Algorithm Distillation 学整个学习历史，模型基础的离线 RL 先学环境模型再悲观利用，离线策略评估（OPE）保证用旧数据估准新策略的价值，最后回答如何从离线平滑过渡到在线微调。",
  category: "强化学习",
  icon: "📦",
} satisfies Tutorial;

export default tutorial;
