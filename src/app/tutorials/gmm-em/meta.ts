import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "gmm-em",
  title: "GMM 与 EM 算法",
  desc: "用多个高斯成分做软聚类：E 步算责任度、M 步加权拟合，把椭圆簇一步步拧到数据上。",
  category: "无监督学习",
  topic: "聚类",
  icon: "🔮",
} satisfies Tutorial;

export default tutorial;
