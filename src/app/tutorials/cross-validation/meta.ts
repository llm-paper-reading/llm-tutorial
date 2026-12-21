import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "cross-validation",
  title: "交叉验证",
  desc: "只切一次训练/测试集靠谱吗?K 折交叉验证让每个样本都当一次验证,评估更稳、调参更准。",
  category: "评估与调优",
  icon: "🔁",
} satisfies Tutorial;

export default tutorial;
