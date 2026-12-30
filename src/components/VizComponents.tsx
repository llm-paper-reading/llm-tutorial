"use client";

import dynamic from "next/dynamic";

// 可视化组件注册表。这些组件全部是交互型 client component，
// 用 ssr:false + dynamic 让每个组件单独成 chunk：
//  - 只有真正渲染 viz 的页面才下载对应图表代码；
//  - 服务端先输出统一骨架占位，客户端水合后再加载具体图表。
// 注意：必须放在 "use client" 模块里，服务端组件里的 next/dynamic 不会真正拆包。
function VizSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="my-6 h-56 animate-pulse rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900"
    />
  );
}

export const LinePlayground = dynamic(() => import("@/components/viz/LinePlayground"), {
  ssr: false,
  loading: VizSkeleton,
});
export const GradientDescentViz = dynamic(() => import("@/components/viz/GradientDescentViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const ScatterClassifier = dynamic(() => import("@/components/viz/ScatterClassifier"), {
  ssr: false,
  loading: VizSkeleton,
});
export const KMeansViz = dynamic(() => import("@/components/viz/KMeansViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const EntropyExplorer = dynamic(() => import("@/components/viz/EntropyExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const CrossEntropyExplorer = dynamic(() => import("@/components/viz/CrossEntropyExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const SigmoidExplorer = dynamic(() => import("@/components/viz/SigmoidExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const SplitGainExplorer = dynamic(() => import("@/components/viz/SplitGainExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const NeuralNetViz = dynamic(() => import("@/components/viz/NeuralNetViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const PCAExplorer = dynamic(() => import("@/components/viz/PCAExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const ConfusionMatrixExplorer = dynamic(() => import("@/components/viz/ConfusionMatrixExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const OverfittingExplorer = dynamic(() => import("@/components/viz/OverfittingExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const KFoldExplorer = dynamic(() => import("@/components/viz/KFoldExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const SVMMarginExplorer = dynamic(() => import("@/components/viz/SVMMarginExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const ProbabilityExplorer = dynamic(() => import("@/components/viz/ProbabilityExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const NaiveBayesExplorer = dynamic(() => import("@/components/viz/NaiveBayesExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const EnsembleExplorer = dynamic(() => import("@/components/viz/EnsembleExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const KLDirectionExplorer = dynamic(() => import("@/components/viz/KLDirectionExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const JointEntropyExplorer = dynamic(() => import("@/components/viz/JointEntropyExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const EntropyRelationDiagram = dynamic(() => import("@/components/viz/EntropyRelationDiagram"), {
  ssr: false,
  loading: VizSkeleton,
});
export const NLLCurveExplorer = dynamic(() => import("@/components/viz/NLLCurveExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const RLGridWorld = dynamic(() => import("@/components/viz/RLGridWorld"), {
  ssr: false,
  loading: VizSkeleton,
});
export const DistillTemperature = dynamic(() => import("@/components/viz/DistillTemperature"), {
  ssr: false,
  loading: VizSkeleton,
});
export const DecodingSampler = dynamic(() => import("@/components/viz/DecodingSampler"), {
  ssr: false,
  loading: VizSkeleton,
});
export const BatchingSimulator = dynamic(() => import("@/components/viz/BatchingSimulator"), {
  ssr: false,
  loading: VizSkeleton,
});
export const ChunkedPrefillDemo = dynamic(() => import("@/components/viz/ChunkedPrefillDemo"), {
  ssr: false,
  loading: VizSkeleton,
});
export const GrammarGraph = dynamic(() => import("@/components/viz/GrammarGraph"), {
  ssr: false,
  loading: VizSkeleton,
});
export const BanditExplorer = dynamic(() => import("@/components/viz/BanditExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const CliffCompare = dynamic(() => import("@/components/viz/CliffCompare"), {
  ssr: false,
  loading: VizSkeleton,
});
export const PolicyGradientViz = dynamic(() => import("@/components/viz/PolicyGradientViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const PPOClipExplorer = dynamic(() => import("@/components/viz/PPOClipExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const DiscountFactorViz = dynamic(() => import("@/components/viz/DiscountFactorViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const ValueIterationHeatmap = dynamic(() => import("@/components/viz/ValueIterationHeatmap"), {
  ssr: false,
  loading: VizSkeleton,
});
export const AsyncDPSweepViz = dynamic(() => import("@/components/viz/AsyncDPSweepViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const RandomWalkTDMC = dynamic(() => import("@/components/viz/RandomWalkTDMC"), {
  ssr: false,
  loading: VizSkeleton,
});
export const ActionDiscretizationViz = dynamic(() => import("@/components/viz/ActionDiscretizationViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const ReparamGradientViz = dynamic(() => import("@/components/viz/ReparamGradientViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const SquashedGaussianViz = dynamic(() => import("@/components/viz/SquashedGaussianViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const GAELambdaViz = dynamic(() => import("@/components/viz/GAELambdaViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const BanditStrategyCompare = dynamic(() => import("@/components/viz/BanditStrategyCompare"), {
  ssr: false,
  loading: VizSkeleton,
});
export const BanditRegretViz = dynamic(() => import("@/components/viz/BanditRegretViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const OfflineExtrapolationViz = dynamic(() => import("@/components/viz/OfflineExtrapolationViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const ExpectileViz = dynamic(() => import("@/components/viz/ExpectileViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const DoublyRobustViz = dynamic(() => import("@/components/viz/DoublyRobustViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const DQNBiasViz = dynamic(() => import("@/components/viz/DQNBiasViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const AdvantageEstimatorViz = dynamic(() => import("@/components/viz/AdvantageEstimatorViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const MCTSExplorer = dynamic(() => import("@/components/viz/MCTSExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const DynaQPlanningViz = dynamic(() => import("@/components/viz/DynaQPlanningViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const DistributionalReturnViz = dynamic(() => import("@/components/viz/DistributionalReturnViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const EligibilityTraceViz = dynamic(() => import("@/components/viz/EligibilityTraceViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const LambdaReturnMixtureViz = dynamic(() => import("@/components/viz/LambdaReturnMixtureViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const ExpertIterationViz = dynamic(() => import("@/components/viz/ExpertIterationViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const OrmPrmCompareViz = dynamic(() => import("@/components/viz/OrmPrmCompareViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const CovariateShiftViz = dynamic(() => import("@/components/viz/CovariateShiftViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const OptionsHorizonViz = dynamic(() => import("@/components/viz/OptionsHorizonViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const FeudalGoalViz = dynamic(() => import("@/components/viz/FeudalGoalViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const QMixMonotonicViz = dynamic(() => import("@/components/viz/QMixMonotonicViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const SuccessorFeatureViz = dynamic(() => import("@/components/viz/SuccessorFeatureViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const LolaTitForTatViz = dynamic(() => import("@/components/viz/LolaTitForTatViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const BootstrappedDqnViz = dynamic(() => import("@/components/viz/BootstrappedDqnViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const ExplorationSpectrumViz = dynamic(() => import("@/components/viz/ExplorationSpectrumViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const CreditPropagationViz = dynamic(() => import("@/components/viz/CreditPropagationViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const NoveltyExplorationViz = dynamic(() => import("@/components/viz/NoveltyExplorationViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const LLNConvergenceViz = dynamic(() => import("@/components/viz/LLNConvergenceViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const ImportanceSamplingViz = dynamic(() => import("@/components/viz/ImportanceSamplingViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const BlackjackPolicyViz = dynamic(() => import("@/components/viz/BlackjackPolicyViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const FloatOverflowViz = dynamic(() => import("@/components/viz/FloatOverflowViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const CEKLDecompositionViz = dynamic(() => import("@/components/viz/CEKLDecompositionViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const PerplexityViz = dynamic(() => import("@/components/viz/PerplexityViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const OnPolicyDistillLoop = dynamic(() => import("@/components/viz/OnPolicyDistillLoop"), {
  ssr: false,
  loading: VizSkeleton,
});
export const ExposureBiasWalk = dynamic(() => import("@/components/viz/ExposureBiasWalk"), {
  ssr: false,
  loading: VizSkeleton,
});
export const ReverseKLBar = dynamic(() => import("@/components/viz/ReverseKLBar"), {
  ssr: false,
  loading: VizSkeleton,
});
export const EfficiencyCompare = dynamic(() => import("@/components/viz/EfficiencyCompare"), {
  ssr: false,
  loading: VizSkeleton,
});
export const DistanceMetricExplorer = dynamic(() => import("@/components/viz/DistanceMetricExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const MixedDistillDial = dynamic(() => import("@/components/viz/MixedDistillDial"), {
  ssr: false,
  loading: VizSkeleton,
});
export const GRPOAdvantageViz = dynamic(() => import("@/components/viz/GRPOAdvantageViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const BornAgainCurve = dynamic(() => import("@/components/viz/BornAgainCurve"), {
  ssr: false,
  loading: VizSkeleton,
});
export const WeakToStrongBar = dynamic(() => import("@/components/viz/WeakToStrongBar"), {
  ssr: false,
  loading: VizSkeleton,
});
export const ConfidenceReweightViz = dynamic(() => import("@/components/viz/ConfidenceReweightViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const LoRAExplorer = dynamic(() => import("@/components/viz/LoRAExplorer"), {
  ssr: false,
  loading: VizSkeleton,
});
export const GMMViz = dynamic(() => import("@/components/viz/GMMViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const DBSCANViz = dynamic(() => import("@/components/viz/DBSCANViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const HDBSCANViz = dynamic(() => import("@/components/viz/HDBSCANViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const HierarchyViz = dynamic(() => import("@/components/viz/HierarchyViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const SpectralViz = dynamic(() => import("@/components/viz/SpectralViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const MeanShiftViz = dynamic(() => import("@/components/viz/MeanShiftViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const DPCViz = dynamic(() => import("@/components/viz/DPCViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const ClusterPicker = dynamic(() => import("@/components/viz/ClusterPicker"), {
  ssr: false,
  loading: VizSkeleton,
});
export const KMedoidsViz = dynamic(() => import("@/components/viz/KMedoidsViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const FuzzyCMeansViz = dynamic(() => import("@/components/viz/FuzzyCMeansViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const AffinityPropagationViz = dynamic(() => import("@/components/viz/AffinityPropagationViz"), {
  ssr: false,
  loading: VizSkeleton,
});
export const BIRCHViz = dynamic(() => import("@/components/viz/BIRCHViz"), {
  ssr: false,
  loading: VizSkeleton,
});
