import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "actor-critic",
  title: "Actor-Critic 与 GAE",
  navTitle: "Actor-Critic 与 GAE",
  desc: "用 Critic 估 V(s) 当基线，用 GAE 在偏差与方差之间连续插值；从 Critic 回归讲到 A2C/A3C 与 IMPALA/V-trace。",
  category: "强化学习",
  topic: "策略梯度",
  icon: "🎯",
} satisfies Tutorial;

export default tutorial;
