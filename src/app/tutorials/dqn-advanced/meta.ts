import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "dqn-advanced",
  title: "DQN 进阶：探索、表征与工程实践",
  navTitle: "DQN 进阶",
  desc: "把探索从 ε-greedy 升级为定向探索（Bootstrapped DQN、NGU/Agent57、Go-Explore、VIME），用 CURL/SPR/DrQ 把像素变成可迁移表征，再对照 CleanRL、OpenAI Baselines 与原版实现走读源码，看 DQN 家族的真实战绩。",
  category: "强化学习",
  topic: "价值方法",
  icon: "👾",
} satisfies Tutorial;

export default tutorial;
