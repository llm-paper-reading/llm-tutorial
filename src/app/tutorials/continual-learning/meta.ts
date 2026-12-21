import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "continual-learning",
  title: "持续学习：对抗灾难性遗忘",
  navTitle: "持续学习",
  desc: "流式任务序列上，新任务会覆盖旧任务参数。EWC 用 Fisher 信息保护重要参数，Progressive Networks 加列冻结做正向迁移。",
  category: "强化学习",
  topic: "进阶主题",
  icon: "🧱",
} satisfies Tutorial;

export default tutorial;
