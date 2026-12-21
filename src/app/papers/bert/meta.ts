import type { Paper } from "@/lib/papers";

const paper = {
  slug: "bert",
  title: "BERT：双向预训练与微调范式",
  navTitle: "BERT",
  paperTitle: "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding",
  desc: "用 Masked LM + Next Sentence Prediction 预训练深层双向 Transformer，再用一个额外输出层微调到 11 类 NLP 任务；110M/340M 两个版本在 GLUE、SQuAD 上刷新当时的最好结果。",
  motivation: "2018 年的预训练模型要么是单向语言模型（GPT），要么只做浅层拼接，双向上下文没有被真正利用。BERT 的动机是用 Masked LM 让模型同时看左右上下文，再用统一的「预训练 + 微调」范式把同一个骨干迁移到分类、问答、序列标注等任务。",
  tags: ["基础架构", "语言模型", "预训练", "自监督学习", "表示学习"],
  icon: "🔤",
  authors: ["Jacob Devlin", "Ming-Wei Chang", "Kenton Lee", "Kristina Toutanova"],
  venue: "NAACL 2019",
  year: 2019,
  arxivUrl: "https://arxiv.org/abs/1810.04805",
  sourceUrl: "https://arxiv.org/pdf/1810.04805",
  codeUrl: "https://github.com/google-research/bert",
} satisfies Paper;

export default paper;
