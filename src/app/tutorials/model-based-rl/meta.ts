import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "model-based-rl",
  title: "基于模型的强化学习:学会规划",
  navTitle: "基于模型的 RL",
  desc: "免模型 RL 省心却费样本——能不能顺便把环境也学了,在脑子里「想象」着规划?Dyna-Q 边学 Q 表边学环境模型、n 步规划加速收敛;MCTS 用 UCT 在博弈树上「选-展-滚-传」;AlphaZero 用神经网络替掉随机 rollout;世界模型(Dreamer)干脆在潜空间里做梦训练。",
  category: "强化学习",
  icon: "🗺️",
} satisfies Tutorial;

export default tutorial;
