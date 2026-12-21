import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "overfitting-regularization",
  title: "过拟合与正则化",
  desc: "模型为什么会「死记硬背」?调多项式阶数看训练/测试误差分道扬镳,再用正则化驯服它。",
  category: "评估与调优",
  icon: "🎚️",
} satisfies Tutorial;

export default tutorial;
