import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "word2vec",
  title: "word2vec：用上下文学词向量",
  navTitle: "word2vec",
  desc: "从 one-hot 的相似性盲区出发，理解分布式假设、Skip-gram 与 CBOW、负采样与层次 Softmax，以及词向量的相似度、类比能力与静态表征的局限。",
  category: "无监督学习",
  topic: "表征学习",
  icon: "🔤",
} satisfies Tutorial;

export default tutorial;
