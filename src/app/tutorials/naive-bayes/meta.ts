import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "naive-bayes",
  title: "朴素贝叶斯",
  desc: "用贝叶斯定理做分类,垃圾邮件过滤的经典武器。点选关键词看垃圾概率如何累积更新。",
  category: "监督学习",
  topic: "经典分类器",
  icon: "📧",
} satisfies Tutorial;

export default tutorial;
