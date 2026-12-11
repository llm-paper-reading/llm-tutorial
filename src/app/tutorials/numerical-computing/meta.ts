import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "numerical-computing",
  title: "数值计算与稳定性",
  desc: "为什么 softmax 会算出 NaN?交叉熵会变 inf?一网打尽上溢下溢、log-sum-exp、灾难性抵消等实战数值陷阱与修复技巧。",
  category: "基础理论",
  icon: "🔢",
} satisfies Tutorial;

export default tutorial;
