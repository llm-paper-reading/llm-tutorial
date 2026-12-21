import type { Paper } from "@/lib/papers";

const paper = {
  slug: "intact-jepa",
  title: "INTACT：把意图到动作的学习做成无搜索世界模型",
  navTitle: "INTACT-JEPA",
  paperTitle: "INTACT: Isomorphic Intent-to-Action Learning for Search-Free World Models",
  desc: "在无奖励、带动作标签的轨迹上学习一个可执行的意图空间：局部转移意图与未来目标意图共享同一个 intent-to-action 算子。部署时直接从目标映射到动作计划，四类视觉控制任务 95.61% 宏平均成功率，规划侧延迟约降 300 倍。",
  motivation: "目标条件控制通常要在部署时解逆问题：采样候选动作、用世界模型预测结果、再搜索能到达目标的动作，代价高且慢。INTACT 的动机是把「逆问题」放进世界模型训练里，让同一套动作语义同时服务局部转移与目标到达，从而在部署时免去在线搜索。",
  tags: ["基础架构", "强化学习", "世界模型", "视觉", "机器人"],
  icon: "🎯",
  authors: ["Junhan Sun", "Qizhao Geng", "Jiawei Du", "Haoyan Xu", "et al."],
  venue: "arXiv",
  year: 2026,
  publishedAt: "2026-07-28",
  updatedAt: "2026-12-03",
  arxivUrl: "https://arxiv.org/abs/2607.26056",
  sourceUrl: "https://arxiv.org/pdf/2607.26056",
  codeUrl: "https://github.com/zju3dv/INTACT-JEPA",
} satisfies Paper;

export default paper;
