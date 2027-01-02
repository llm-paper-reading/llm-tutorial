import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "temporal-difference-advanced",
  title: "时序差分进阶：从预测到控制",
  navTitle: "时序差分进阶",
  desc: "从 TD 预测走到 TD 控制：SARSA、Q-learning、期望 SARSA 与 Double Q-learning 如何从预测值变成最优策略，以及以多巴胺信号与 TD-Gammon 为代表的跨学科实证。",
  category: "强化学习",
  topic: "价值方法",
  icon: "⏱️",
} satisfies Tutorial;

export default tutorial;
