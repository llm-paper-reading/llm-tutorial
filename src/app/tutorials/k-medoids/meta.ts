import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "k-medoids",
  title: "K-medoids / PAM",
  desc: "用真实样本点当簇中心：抗异常值、支持任意距离，PAM 在中心与分配之间反复交换。",
  category: "无监督学习",
  topic: "聚类",
  icon: "💠",
} satisfies Tutorial;

export default tutorial;
