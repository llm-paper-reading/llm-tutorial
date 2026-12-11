import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "on-policy-distillation",
  title: "在线蒸馏(on-policy distillation)",
  navTitle: "在线蒸馏(OPD)",
  desc: "离线蒸馏让学生「一步错步步错」。让学生自己生成、老师逐 token 打分,用反向 KL 在学生自己的轨迹上学——比 RL 省 10 倍算力的大模型蒸馏当红方案。",
  category: "前沿与对齐",
  topic: "知识蒸馏",
  icon: "🎬",
} satisfies Tutorial;

export default tutorial;
