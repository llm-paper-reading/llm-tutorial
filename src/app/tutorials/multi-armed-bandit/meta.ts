import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "multi-armed-bandit",
  title: "多臂老虎机:探索与利用",
  navTitle: "多臂老虎机",
  desc: "RL 的最小问题:面前 K 台机器、中奖率未知,每步只能拉一台。没有状态转移、没有折扣,只剩一个核心矛盾——该利用已知最好的,还是探索没试够的?ε-贪心、UCB、Thompson 采样、后悔值曲线,从这儿读懂整个 RL 的探索逻辑。",
  category: "强化学习",
  topic: "价值方法",
  icon: "🎰",
} satisfies Tutorial;

export default tutorial;
