import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "knowledge-distillation-overview",
  title: "知识蒸馏总览：把能力从老师搬到学生",
  navTitle: "知识蒸馏总览",
  desc: "一张地图区分序列级、logit 级、在线、混合与自蒸馏：学生到底学什么、训练序列来自谁、teacher 是否需要在线参与。",
  category: "前沿与对齐",
  topic: "知识蒸馏",
  icon: "🧭",
} satisfies Tutorial;

export default tutorial;
