import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "grpo-rlvr",
  title: "GRPO 与可验证奖励:训练会推理的大模型",
  navTitle: "GRPO 与 RLVR",
  desc: "DeepSeek-R1 靠什么学会一步步推理?GRPO 砍掉 PPO 的 critic,用同一道题采样一组回答、组内均值当基线;RLVR 用「答案对不对」的规则判分取代奖励模型。再看长度偏置、难度偏置两大陷阱,以及 Dr.GRPO / DAPO 的修法。",
  category: "强化学习",
  topic: "策略与对齐",
  icon: "🧠",
} satisfies Tutorial;

export default tutorial;
