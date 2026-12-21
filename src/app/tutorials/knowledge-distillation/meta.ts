import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "knowledge-distillation",
  title: "知识蒸馏",
  desc: "大模型当老师,小模型当学生。用温度软化的软标签 + KL 损失,把大模型的「暗知识」压进小模型——手机端小模型的幕后功臣。",
  category: "前沿与对齐",
  topic: "知识蒸馏",
  icon: "🧪",
} satisfies Tutorial;

export default tutorial;
