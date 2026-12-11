import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "ce-kl-nll-equivalence",
  title: "一个恒等式:交叉熵 = KL = NLL",
  navTitle: "交叉熵 = KL = NLL",
  desc: "one-hot 标签下,交叉熵、KL 散度、负对数似然三个量为何完全相等?四步推导讲清塌缩的原因,以及软标签时为什么又分道扬镳。",
  category: "基础理论",
  topic: "信息论",
  icon: "🟰",
} satisfies Tutorial;

export default tutorial;
