import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "offline-rl",
  title: "离线强化学习:从别人的日志里学策略",
  navTitle: "离线 RL",
  desc: "医疗、自动驾驶、推荐——这些场景不能试错,却囤着海量历史日志。离线 RL 只用固定数据集学策略,拦路虎是分布偏移导致的 Q 值外推高估;BCQ 约束策略、CQL 保守压低、IQL 干脆不问 OOD 动作,三招殊途同归。",
  category: "强化学习",
  icon: "📦",
} satisfies Tutorial;

export default tutorial;
