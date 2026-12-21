import type { Paper } from "@/lib/papers";
const paper = {
  slug: "vidu-s3",
  title: "Vidu S3：实时交互、编辑与代码驱动游戏",
  navTitle: "Vidu S3",
  paperTitle: "Vidu S3: Real-Time Interaction, Editing, and Code-Driven Gaming",
  desc: "130B+ MoE 骨干，消费级 GPU 上实时输出 1080p 视频；Vidu S3-Avatar 做角色交互，S3-Editing 做流式视频编辑，S3-Game 让 agent 写/改游戏代码、流式视频模型按风格渲染低多边形玩法；三者都支持左右眼立体视图。",
  motivation: "视频生成模型往往离线、慢、只能生成固定片段；交互、编辑与游戏需要实时、可编辑、可驱动的视频。Vidu S3 的动机是把 MoE 视频生成、流式推理与代码驱动世界模型合成一个实时系统。",
  tags: ["多模态", "基础架构", "推理优化", "视频", "生成模型", "代码生成"],
  icon: "🎮",
  authors: ["Jintao Zhang", "Kai Jiang", "Jintao Chen", "et al."],
  venue: "arXiv",
  year: 2026,
  arxivUrl: "https://arxiv.org/abs/2612.05429",
  sourceUrl: "https://arxiv.org/pdf/2612.05429",
  codeUrl: "https://github.com/shengshu-ai/Vidu-S3",
} satisfies Paper;
export default paper;
