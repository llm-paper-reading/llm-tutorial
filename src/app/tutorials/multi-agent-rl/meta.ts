import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "multi-agent-rl",
  title: "多智能体强化学习:从博弈到合作",
  navTitle: "多智能体 RL",
  desc: "多个智能体同时学习会怎样?每个智能体把别人当环境,可别人也在学——环境就不再平稳,马尔可夫性被破坏。MARL 从随机博弈形式化出发,经独立 Q-learning 的非平稳困境,到 CTDE(集中训练分布执行)范式:价值分解(VDN/QMIX 单调混合)解决合作协同,策略梯度(MADDPG 集中 critic、COMA 反事实基线、MAPPO)应对混合博弈。再到自博弈的 autocurriculum 与社交困境——RL 从单智能体走向多智能体的主干。",
  category: "强化学习",
  icon: "🤝",
} satisfies Tutorial;

export default tutorial;
