import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "tsne",
  title: "t-SNE：把高维邻域压到二维",
  navTitle: "t-SNE",
  desc: "用高斯与 t 分布两套相似度、KL 散度最小化，把高维数据的局部邻域展开到二维。讲清困惑度、训练技巧与常见误读。",
  category: "无监督学习",
  topic: "降维与流形学习",
  icon: "🧲",
} satisfies Tutorial;

export default tutorial;
