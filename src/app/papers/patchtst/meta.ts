import type { Paper } from "@/lib/papers";

const paper = {
  slug: "patchtst",
  title: "PatchTST：用 patch 与通道独立重塑时序 Transformer",
  navTitle: "PatchTST",
  paperTitle: "A Time Series is Worth 64 Words: Long-term Forecasting with Transformers",
  desc: "ICLR 2023：把每条单变量序列切成子序列 patch 当 token，各通道独立共享同一个 Transformer。在 8 个长程预测基准上，MSE 比最强 Transformer 基线低 21.0%、MAE 低 16.7%，训练时间最多快 22 倍；masked patch 自监督还能继续提升。",
  motivation: "2022 年 DLinear 用一层线性映射就击败了 Informer、Autoformer、FEDformer 等一整套时序 Transformer，“注意力在时序上没用”几乎成了共识。PatchTST 的回应不是换注意力，而是换 token：把相邻时间点打包成子序列 patch、让每个通道独立共享权重，证明设计得当的 Transformer 仍能显著超过线性模型。",
  tags: ["时间序列", "注意力机制", "自监督学习", "长时序预测", "基础架构"],
  icon: "🩹",
  authors: ["Yuqi Nie", "Nam H. Nguyen", "Phanwadee Sinthong", "Jayant Kalagnanam"],
  venue: "ICLR",
  year: 2023,
  arxivUrl: "https://arxiv.org/abs/2211.14730",
  sourceUrl: "https://arxiv.org/pdf/2211.14730",
  codeUrl: "https://github.com/yuqinie98/PatchTST",
} satisfies Paper;

export default paper;
