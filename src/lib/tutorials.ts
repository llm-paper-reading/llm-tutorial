import { SITE_URL } from "@/lib/site";
import probabilityBasics from "@/app/tutorials/probability-basics/meta";
import numericalComputing from "@/app/tutorials/numerical-computing/meta";
import distanceMetrics from "@/app/tutorials/distance-metrics/meta";
import informationTheoryOverview from "@/app/tutorials/information-theory-overview/meta";
import informationTheory from "@/app/tutorials/information-theory/meta";
import crossEntropyKl from "@/app/tutorials/cross-entropy-kl/meta";
import ceKlNllEquivalence from "@/app/tutorials/ce-kl-nll-equivalence/meta";
import forwardReverseKl from "@/app/tutorials/forward-reverse-kl/meta";
import mlLosses from "@/app/tutorials/ml-losses/meta";
import linearRegression from "@/app/tutorials/linear-regression/meta";
import gradientDescent from "@/app/tutorials/gradient-descent/meta";
import logisticRegression from "@/app/tutorials/logistic-regression/meta";
import knnClassification from "@/app/tutorials/knn-classification/meta";
import svm from "@/app/tutorials/svm/meta";
import naiveBayes from "@/app/tutorials/naive-bayes/meta";
import decisionTree from "@/app/tutorials/decision-tree/meta";
import decisionTreeRegression from "@/app/tutorials/decision-tree-regression/meta";
import decisionTreePruning from "@/app/tutorials/decision-tree-pruning/meta";
import ensembleLearning from "@/app/tutorials/ensemble-learning/meta";
import modelEvaluation from "@/app/tutorials/model-evaluation/meta";
import overfittingRegularization from "@/app/tutorials/overfitting-regularization/meta";
import crossValidation from "@/app/tutorials/cross-validation/meta";
import clusteringOverview from "@/app/tutorials/clustering-overview/meta";
import kmeansClustering from "@/app/tutorials/kmeans-clustering/meta";
import kMedoids from "@/app/tutorials/k-medoids/meta";
import fuzzyCMeans from "@/app/tutorials/fuzzy-c-means/meta";
import gmmEm from "@/app/tutorials/gmm-em/meta";
import dbscanClustering from "@/app/tutorials/dbscan-clustering/meta";
import hdbscan from "@/app/tutorials/hdbscan/meta";
import meanShift from "@/app/tutorials/mean-shift/meta";
import dpcClustering from "@/app/tutorials/dpc-clustering/meta";
import hierarchicalClustering from "@/app/tutorials/hierarchical-clustering/meta";
import birch from "@/app/tutorials/birch/meta";
import spectralClustering from "@/app/tutorials/spectral-clustering/meta";
import affinityPropagation from "@/app/tutorials/affinity-propagation/meta";
import pcaDimensionalityReduction from "@/app/tutorials/pca-dimensionality-reduction/meta";
import kernelPca from "@/app/tutorials/kernel-pca/meta";
import tsne from "@/app/tutorials/tsne/meta";
import umap from "@/app/tutorials/umap/meta";
import word2vec from "@/app/tutorials/word2vec/meta";
import autoencoder from "@/app/tutorials/autoencoder/meta";
import contrastiveLearning from "@/app/tutorials/contrastive-learning/meta";
import vae from "@/app/tutorials/vae/meta";
import gan from "@/app/tutorials/gan/meta";
import diffusionModels from "@/app/tutorials/diffusion-models/meta";
import neuralNetwork from "@/app/tutorials/neural-network/meta";
import multiArmedBandit from "@/app/tutorials/multi-armed-bandit/meta";
import multiArmedBanditAdvanced from "@/app/tutorials/multi-armed-bandit-advanced/meta";
import reinforcementLearning from "@/app/tutorials/reinforcement-learning/meta";
import dynamicProgramming from "@/app/tutorials/dynamic-programming/meta";
import monteCarlo from "@/app/tutorials/monte-carlo/meta";
import temporalDifference from "@/app/tutorials/temporal-difference/meta";
import temporalDifferenceAdvanced from "@/app/tutorials/temporal-difference-advanced/meta";
import dqn from "@/app/tutorials/dqn/meta";
import dqnExtensions from "@/app/tutorials/dqn-extensions/meta";
import dqnAdvanced from "@/app/tutorials/dqn-advanced/meta";
import policyGradient from "@/app/tutorials/policy-gradient/meta";
import actorCritic from "@/app/tutorials/actor-critic/meta";
import trpo from "@/app/tutorials/trpo/meta";
import ppo from "@/app/tutorials/ppo/meta";
import policyGradientTheory from "@/app/tutorials/policy-gradient-theory/meta";
import policyGradientCode from "@/app/tutorials/policy-gradient-code/meta";
import continuousControl from "@/app/tutorials/continuous-control/meta";
import continuousControlAdvanced from "@/app/tutorials/continuous-control-advanced/meta";
import rlhf from "@/app/tutorials/rlhf/meta";
import grpoRlvr from "@/app/tutorials/grpo-rlvr/meta";
import offlineRl from "@/app/tutorials/offline-rl/meta";
import offlineRlAdvanced from "@/app/tutorials/offline-rl-advanced/meta";
import imitationLearning from "@/app/tutorials/imitation-learning/meta";
import modelBasedRl from "@/app/tutorials/model-based-rl/meta";
import modelBasedRlAdvanced from "@/app/tutorials/model-based-rl-advanced/meta";
import hierarchicalRl from "@/app/tutorials/hierarchical-rl/meta";
import multiAgentRl from "@/app/tutorials/multi-agent-rl/meta";
import safeRl from "@/app/tutorials/safe-rl/meta";
import metaRl from "@/app/tutorials/meta-rl/meta";
import continualLearning from "@/app/tutorials/continual-learning/meta";
import llmPostTraining from "@/app/tutorials/llm-post-training/meta";
import lora from "@/app/tutorials/lora/meta";
import knowledgeDistillationOverview from "@/app/tutorials/knowledge-distillation-overview/meta";
import knowledgeDistillation from "@/app/tutorials/knowledge-distillation/meta";
import onPolicyDistillation from "@/app/tutorials/on-policy-distillation/meta";
import mixedDistillation from "@/app/tutorials/mixed-distillation/meta";
import studentBeatsTeacher from "@/app/tutorials/student-beats-teacher/meta";
import llmDecoding from "@/app/tutorials/llm-decoding/meta";
import speculativeDecoding from "@/app/tutorials/speculative-decoding/meta";
import gpuBasics from "@/app/tutorials/gpu-basics/meta";
import gemmTiling from "@/app/tutorials/gemm-tiling/meta";
import llmInferenceOptimization from "@/app/tutorials/llm-inference-optimization/meta";
import llmBatching from "@/app/tutorials/llm-batching/meta";
import { getCategorySection, getTopicSection, getTutorialSectionHref } from "@/lib/tutorial-sections";

// 教程注册表 —— 单一数据源。
// 导航栏、侧边栏、首页、上一篇/下一篇都从这里读取,避免多处维护不一致。

export interface Tutorial {
  slug: string;
  title: string;
  /** 导航栏(侧边栏/移动端抽屉)展示的短标题;不填则导航与正文共用 title */
  navTitle?: string;
  desc: string;
  /** 章节分组(领域) */
  category: string;
  /**
   * 板块(领域内的知识主题)。可选:不填的教程直接挂在领域下。
   * 同一领域内,板块顺序由首次出现决定。
   */
  topic?: string;
  /** 额外搜索关键词(不展示,只进入 Pagefind 索引) */
  searchKeywords?: string[];
  /** 图标(emoji),用于列表与侧边栏视觉区分 */
  icon: string;
}

/** 领域内的一个板块:name 为 null 表示「无板块」(教程直接挂领域下)。 */
export interface Topic {
  name: string | null;
  tutorials: Tutorial[];
}


/** 三级结构:领域 → 板块 → 教程 */
export interface NestedCategory {
  name: string;
  icon: string;
  topics: Topic[];
}

// 每篇教程的元数据放在 src/app/tutorials/<slug>/meta.ts，按学习路径顺序导入。
// 顺序即学习路径顺序;同时决定上一篇/下一篇。
export const tutorials: Tutorial[] = [
  probabilityBasics,
  numericalComputing,
  distanceMetrics,
  informationTheoryOverview,
  informationTheory,
  crossEntropyKl,
  ceKlNllEquivalence,
  forwardReverseKl,
  mlLosses,
  linearRegression,
  gradientDescent,
  logisticRegression,
  knnClassification,
  svm,
  naiveBayes,
  decisionTree,
  decisionTreeRegression,
  decisionTreePruning,
  ensembleLearning,
  modelEvaluation,
  overfittingRegularization,
  crossValidation,
  clusteringOverview,
  kmeansClustering,
  kMedoids,
  fuzzyCMeans,
  gmmEm,
  dbscanClustering,
  hdbscan,
  meanShift,
  dpcClustering,
  hierarchicalClustering,
  birch,
  spectralClustering,
  affinityPropagation,
  pcaDimensionalityReduction,
  kernelPca,
  tsne,
  umap,
  word2vec,
  autoencoder,
  contrastiveLearning,
  vae,
  gan,
  diffusionModels,
  neuralNetwork,
  multiArmedBandit,
  multiArmedBanditAdvanced,
  reinforcementLearning,
  dynamicProgramming,
  monteCarlo,
  temporalDifference,
  temporalDifferenceAdvanced,
  dqn,
  dqnExtensions,
  dqnAdvanced,
  policyGradient,
  actorCritic,
  trpo,
  ppo,
  policyGradientTheory,
  policyGradientCode,
  continuousControl,
  continuousControlAdvanced,
  rlhf,
  grpoRlvr,
  offlineRl,
  offlineRlAdvanced,
  imitationLearning,
  modelBasedRl,
  modelBasedRlAdvanced,
  hierarchicalRl,
  multiAgentRl,
  safeRl,
  metaRl,
  continualLearning,
  llmPostTraining,
  lora,
  knowledgeDistillationOverview,
  knowledgeDistillation,
  onPolicyDistillation,
  mixedDistillation,
  studentBeatsTeacher,
  gpuBasics,
  gemmTiling,
  llmInferenceOptimization,
  llmBatching,
  llmDecoding,
  speculativeDecoding,
];

/** 领域 → 图标。新增领域记得在这里加一条。 */
const CATEGORY_ICONS: Record<string, string> = {
  基础理论: "🧮",
  监督学习: "🧭",
  评估与调优: "🎯",
  无监督学习: "🔍",
  深度学习: "🧠",
  强化学习: "🕹️",
  大模型后训练: "🧰",
  前沿与对齐: "🚀",
  推理与系统: "⚙️",
};


/**
 * 按三级结构分组:领域 → 板块 → 教程。
 * 领域与板块的顺序都由在注册表中首次出现的位置决定。
 * 没有 topic 的教程归入一个 name 为 null 的板块(渲染时直接挂领域下)。
 */
export function getCategoriesNested(): NestedCategory[] {
  const catOrder: string[] = [];
  // category → (topicKey → Topic),用 Map 保序
  const cats = new Map<string, Map<string, Topic>>();
  const NO_TOPIC = "__NO_TOPIC__"; // 无板块的占位键

  for (const t of tutorials) {
    if (!cats.has(t.category)) {
      cats.set(t.category, new Map());
      catOrder.push(t.category);
    }
    const topics = cats.get(t.category)!;
    const key = t.topic ?? NO_TOPIC;
    if (!topics.has(key)) {
      topics.set(key, { name: t.topic ?? null, tutorials: [] });
    }
    topics.get(key)!.tutorials.push(t);
  }

  return catOrder.map((name) => ({
    name,
    icon: CATEGORY_ICONS[name] ?? "📚",
    topics: [...cats.get(name)!.values()],
  }));
}

/** 把 NestedCategory(叶子字段名 tutorials)适配为 Sidebar 通用 NavTree 形状(leaves)。
 *  领域/板块在 tutorial-sections 注册了主页时，附带 href，供侧边栏把标题渲染成链接。 */
export function getTutorialsNav() {
  return getCategoriesNested().map((cat) => {
    const categorySection = getCategorySection(cat.name);
    return {
      name: cat.name,
      icon: cat.icon,
      href: categorySection ? getTutorialSectionHref(categorySection) : undefined,
      topics: cat.topics.map((topic) => {
        const section = topic.name ? getTopicSection(topic.name) : undefined;
        return {
          name: topic.name,
          leaves: topic.tutorials,
          href: section ? getTutorialSectionHref(section) : undefined,
        };
      }),
    };
  });
}

export function getTutorial(slug: string): Tutorial | undefined {
  return tutorials.find((t) => t.slug === slug);
}

/** 学习路径的第一篇,用于「开始学习」入口与导航栏「教程」链接 */
export function getFirstTutorial(): Tutorial {
  return tutorials[0];
}

/** 1 基的学习路径序号(注册表顺序);未找到返回 0 */
export function getTutorialOrder(slug: string): number {
  return tutorials.findIndex((t) => t.slug === slug) + 1;
}

/** 返回上一篇 / 下一篇,用于教程底部导航 */
export function getNeighbors(slug: string): {
  prev: Tutorial | null;
  next: Tutorial | null;
} {
  const i = tutorials.findIndex((t) => t.slug === slug);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? tutorials[i - 1] : null,
    next: i < tutorials.length - 1 ? tutorials[i + 1] : null,
  };
}

/**
 * 由注册表生成单篇教程的页面 metadata(title/description/openGraph)。
 * 在各教程 page.mdx 里 `export const metadata = tutorialMetadata("<slug>")` 即可。
 */
export function tutorialMetadata(slug: string) {
  const t = getTutorial(slug);
  if (!t) return {};
  const url = `${SITE_URL}/tutorials/${slug}`;
  return {
    title: t.title,
    description: t.desc,
    alternates: { canonical: url },
    openGraph: {
      title: t.title,
      description: t.desc,
      url,
      type: "article" as const,
    },
  };
}
