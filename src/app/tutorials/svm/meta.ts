import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "svm",
  title: "支持向量机(SVM)",
  desc: "找那条「最宽街道」把两类分开。拖动分隔线看间隔与支持向量,再用核技巧搞定非线性。",
  category: "监督学习",
  topic: "经典分类器",
  icon: "🛣️",
} satisfies Tutorial;

export default tutorial;
