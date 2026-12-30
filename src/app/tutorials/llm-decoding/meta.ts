import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "llm-decoding",
  title: "自回归解码:如何生成文字",
  navTitle: "自回归解码",
  desc: "训练学的是概率,生成靠的是解码。贪心、温度、top-k、top-p 核采样——同一个模型,如何在「稳妥」与「有创意」之间调出千变万化的文字。",
  category: "推理与系统",
  icon: "✍️",
} satisfies Tutorial;

export default tutorial;
