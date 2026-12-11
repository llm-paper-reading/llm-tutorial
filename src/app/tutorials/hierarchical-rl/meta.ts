import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "hierarchical-rl",
  title: "分层强化学习:选项与时间抽象",
  navTitle: "分层 RL",
  desc: "走一步学一步太慢——能不能把「去门口」这种跨多步的子目标打包成一个动作?选项框架(option = 起始集 + 内部策略 + 终止函数)把时间延伸动作塞进 SMDP 贝尔曼方程 $Q(s,o)=\\mathbb E[R+\\gamma^k Q(s',o')]$,时间抽象缩短有效视野。MAXQ/Feudal/HAM 三框架、FeUdal Networks 的 manager-worker、h-DQN 目标分层、option-critic 自动发现选项——分层是 RL 对付长程信用分配的主干。",
  category: "强化学习",
  icon: "🏗️",
} satisfies Tutorial;

export default tutorial;
