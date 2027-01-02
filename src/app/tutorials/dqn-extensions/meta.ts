import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "dqn-extensions",
  title: "DQN 扩展：HER、UVF、Rainbow 与循环网络",
  navTitle: "DQN 扩展",
  desc: "HER 把失败变成功，UVF 与后继特征做目标条件迁移，多任务 RL 共享一个策略；Rainbow 把六组件合体，DRQN/R2D2 用循环网络处理部分可观测。",
  category: "强化学习",
  topic: "价值方法",
  icon: "👾",
} satisfies Tutorial;

export default tutorial;
