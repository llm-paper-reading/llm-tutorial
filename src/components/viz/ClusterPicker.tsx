"use client";

import { useState } from "react";

interface Recommendation {
  name: string;
  href?: string;
  why: string;
}

interface Scenario {
  key: string;
  label: string;
  desc: string;
  recs: Recommendation[];
}

const SCENARIOS: Scenario[] = [
  {
    key: "shape",
    label: "任意形状 + 噪声",
    desc: "簇是弯的、环的，或者数据里混着明显的离群点",
    recs: [
      { name: "HDBSCAN", href: "/tutorials/hdbscan", why: "自动处理不同密度，显式标出噪声" },
      { name: "DBSCAN", href: "/tutorials/dbscan-clustering", why: "经典密度连通，参数少、实现成熟" },
    ],
  },
  {
    key: "prob",
    label: "需要概率 / 软分配",
    desc: "想知道每个点属于各群体的概率，而不是一个硬标签",
    recs: [
      { name: "GMM", href: "/tutorials/gmm-em", why: "责任度给出软分配，协方差可建模椭圆簇" },
      { name: "Fuzzy C-means", why: "模糊隶属度，计算比 GMM 简单" },
    ],
  },
  {
    key: "large",
    label: "样本很大、簇接近球形",
    desc: "百万级样本，先要跑得动，再谈复杂形状",
    recs: [
      { name: "MiniBatch K-means", href: "/tutorials/kmeans-clustering", why: "小批量更新，速度和内存都友好" },
      { name: "BIRCH", why: "CF 树一遍扫描，适合内存受限的大数据" },
    ],
  },
  {
    key: "hierarchy",
    label: "需要层次结构",
    desc: "不仅想分群，还想看哪些群更接近、应该先合并",
    recs: [
      { name: "层次聚类", href: "/tutorials/hierarchical-clustering", why: "dendrogram 保留完整的合并过程" },
      { name: "HDBSCAN", href: "/tutorials/hdbscan", why: "condensed tree 也是层次结构，且能处理噪声" },
    ],
  },
  {
    key: "graph",
    label: "图 / 网络数据",
    desc: "数据天然是节点和边，而不是欧氏空间里的向量",
    recs: [
      { name: "谱聚类", href: "/tutorials/spectral-clustering", why: "在相似度图的拉普拉斯上切分" },
      { name: "Louvain / Leiden", why: "社区发现，直接优化模块度" },
    ],
  },
  {
    key: "deep",
    label: "高维图像 / 文本",
    desc: "原始特征维度高、距离失效，想先学表征再聚类",
    recs: [
      { name: "DEC / DeepCluster", why: "表征学习与聚类交替进行" },
      { name: "PCA / UMAP + 传统聚类", href: "/tutorials/pca-dimensionality-reduction", why: "先降维，再用 K-means / HDBSCAN" },
    ],
  },
  {
    key: "outlier",
    label: "抗异常值",
    desc: "数据里离群点很多，不希望它们把中心拽偏",
    recs: [
      { name: "K-medoids / PAM", why: "用真实样本点当中心，抗异常值" },
      { name: "DBSCAN / HDBSCAN", href: "/tutorials/dbscan-clustering", why: "稀疏点直接标成噪声" },
    ],
  },
];

/** 场景选择器：点一个场景，给出首选 / 备选算法与站内入口。 */
export default function ClusterPicker() {
  const [active, setActive] = useState(SCENARIOS[0].key);
  const scenario = SCENARIOS.find((s) => s.key === active) ?? SCENARIOS[0];

  return (
    <div className="my-6 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((s) => (
          <button
            key={s.key}
            onClick={() => setActive(s.key)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              active === s.key
                ? "bg-emerald-600 text-white"
                : "border border-zinc-300 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-lg bg-chart-surface p-4 shadow-sm">
        <div className="text-sm font-medium text-zinc-800 dark:text-zinc-100">{scenario.label}</div>
        <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{scenario.desc}</div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {scenario.recs.map((rec, i) => (
            <div key={rec.name} className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-700">
              <div className="flex items-center gap-2">
                <span className="rounded bg-emerald-600/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                  {i === 0 ? "首选" : "备选"}
                </span>
                {rec.href ? (
                  <a href={rec.href} className="text-sm font-medium text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400">
                    {rec.name}
                  </a>
                ) : (
                  <span className="text-sm font-medium text-zinc-800 dark:text-zinc-100">{rec.name}</span>
                )}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">{rec.why}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
