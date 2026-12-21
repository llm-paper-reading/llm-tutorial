import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "kernel-pca",
  title: "Kernel PCA：用核技巧做非线性降维",
  navTitle: "Kernel PCA",
  desc: "把数据隐式映射到高维特征空间再做 PCA，用核矩阵代替显式升维；讲清推导、常用核、Nyström 近似与常见误读。",
  category: "无监督学习",
  topic: "降维与流形学习",
  icon: "🌀",
} satisfies Tutorial;

export default tutorial;
