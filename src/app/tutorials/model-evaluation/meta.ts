import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "model-evaluation",
  title: "模型评估",
  desc: "准确率会骗人!精确率、召回率、F1、混淆矩阵——拖动阈值看指标如何此消彼长。",
  category: "评估与调优",
  icon: "📋",
} satisfies Tutorial;

export default tutorial;
