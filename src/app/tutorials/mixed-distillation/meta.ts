import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "mixed-distillation",
  title: "混合蒸馏:off-policy 的成本 + on-policy 的覆盖",
  navTitle: "混合蒸馏",
  desc: "纯离线有暴露偏差,纯在线太贵——能不能各取所长?GKD 的 mixed 模式、Speculative KD 的交错采样、DistiLLM 的样本复用,把老师样本与学生样本按比例混合,用 off-policy 的成本买 on-policy 的覆盖。工业流水线最实际的折中。",
  category: "前沿与对齐",
  topic: "知识蒸馏",
  icon: "🌀",
} satisfies Tutorial;

export default tutorial;
