import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "pca-dimensionality-reduction",
  title: "PCA 降维",
  desc: "把高维数据压成几个「主成分」,保留最多信息。旋转投影方向看方差如何变化。",
  category: "无监督学习",
  topic: "降维与流形学习",
  icon: "📐",
} satisfies Tutorial;

export default tutorial;
