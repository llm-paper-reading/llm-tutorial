import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "multi-armed-bandit-advanced",
  title: "老虎机进阶：神经 bandit、对抗与结构化探索",
  navTitle: "老虎机进阶",
  desc: "神经 bandit 用端到端网络逼近回报，对抗老虎机面对会变化的奖励分布，纯探索追求最快找到最优臂，组合与结构化老虎机处理多个臂构成的动作集合。",
  category: "强化学习",
  topic: "价值方法",
  icon: "🎰",
} satisfies Tutorial;

export default tutorial;
