import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "llm-post-training",
  title: "大模型后训练：从 Base Model 到可用助手",
  navTitle: "大模型后训练",
  desc: "预训练之后，如何把 Base Model 变成可用助手？一张路线图串起 SFT、偏好优化、RLHF/PPO、DPO 家族、RLVR/GRPO、拒绝采样、蒸馏、安全、工具与评测闭环。",
  category: "大模型后训练",
  icon: "🧰",
} satisfies Tutorial;

export default tutorial;
