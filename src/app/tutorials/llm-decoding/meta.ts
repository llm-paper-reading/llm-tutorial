import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "llm-decoding",
  title: "大模型解码:如何生成文字",
  navTitle: "大模型解码",
  desc: "训练学的是概率,生成靠的是解码。贪心、温度、top-k、top-p 核采样——同一个模型,如何在「稳妥」与「有创意」之间调出千变万化的文字。",
  category: "前沿与对齐",
  icon: "✍️",
} satisfies Tutorial;

export default tutorial;
