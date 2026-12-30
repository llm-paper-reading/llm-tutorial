import { Children, cloneElement, ComponentPropsWithoutRef, isValidElement, ReactNode } from "react";
import type { MDXComponents } from "mdx/types";
import CodeRunner from "@/components/CodeRunnerLazy";
import CodeTabs from "@/components/CodeTabs";
import PaperHeader from "@/components/PaperHeader";
import References from "@/components/References";
import Cite from "@/components/Cite";
import ArticleTitle from "@/components/ArticleTitle";
import MdxLink from "@/components/MdxLink";
import SearchMeta from "@/components/SearchMeta";
import * as Viz from "@/components/VizComponents";

type FigureProps = ComponentPropsWithoutRef<"figure">;
type FigcaptionProps = ComponentPropsWithoutRef<"figcaption">;
type FigcaptionWithAltProps = FigcaptionProps & { "data-figure-alt"?: string };
type ImgProps = ComponentPropsWithoutRef<"img">;

function textFromNode(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textFromNode).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textFromNode(node.props.children);
  return "";
}

function Figure({ children, className = "", ...props }: FigureProps) {
  const childArray = Children.toArray(children);
  const image = childArray.find(
    (child): child is React.ReactElement<ImgProps> => isValidElement(child) && child.type === "img",
  );
  const alt = typeof image?.props.alt === "string" ? image.props.alt : undefined;

  return (
    <figure className={className} {...props}>
      {childArray.map((child) => {
        if (!isValidElement<FigcaptionWithAltProps>(child) || child.type !== "figcaption") return child;
        return cloneElement(child, { "data-figure-alt": alt });
      })}
    </figure>
  );
}

function FigureCaption({ children, className = "", ...props }: FigcaptionWithAltProps) {
  const text = textFromNode(children).trim();
  const alt = props["data-figure-alt"];
  const sourceOnly = /^图源[:：]/.test(text) || /^图片来源[:：]/.test(text) || /^来源[:：]/.test(text);

  return (
    <figcaption className={`${className} figure-caption !mt-3 mx-auto max-w-2xl text-center text-zinc-500 dark:text-zinc-500`} {...props}>
      {sourceOnly && alt ? (
        <span className="figure-caption-main block !text-[13px] !leading-5">{alt}</span>
      ) : (
        children
      )}
      {sourceOnly ? (
        <span className="figure-caption-source mt-1 block !text-[11px] !leading-4 text-zinc-400 dark:text-zinc-600">
          {children}
        </span>
      ) : null}
    </figcaption>
  );
}

// 在所有 MDX 文件中全局可用的组件。
// 这样教程作者无需 import,直接写 <CodeRunner /> / <LinePlayground /> 等即可。
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    LinePlayground: Viz.LinePlayground,
    GradientDescentViz: Viz.GradientDescentViz,
    ScatterClassifier: Viz.ScatterClassifier,
    KMeansViz: Viz.KMeansViz,
    GMMViz: Viz.GMMViz,
    DBSCANViz: Viz.DBSCANViz,
    HDBSCANViz: Viz.HDBSCANViz,
    HierarchyViz: Viz.HierarchyViz,
    SpectralViz: Viz.SpectralViz,
    MeanShiftViz: Viz.MeanShiftViz,
    DPCViz: Viz.DPCViz,
    ClusterPicker: Viz.ClusterPicker,
    KMedoidsViz: Viz.KMedoidsViz,
    FuzzyCMeansViz: Viz.FuzzyCMeansViz,
    AffinityPropagationViz: Viz.AffinityPropagationViz,
    BIRCHViz: Viz.BIRCHViz,
    EntropyExplorer: Viz.EntropyExplorer,
    CrossEntropyExplorer: Viz.CrossEntropyExplorer,
    SigmoidExplorer: Viz.SigmoidExplorer,
    SplitGainExplorer: Viz.SplitGainExplorer,
    NeuralNetViz: Viz.NeuralNetViz,
    PCAExplorer: Viz.PCAExplorer,
    ConfusionMatrixExplorer: Viz.ConfusionMatrixExplorer,
    OverfittingExplorer: Viz.OverfittingExplorer,
    KFoldExplorer: Viz.KFoldExplorer,
    SVMMarginExplorer: Viz.SVMMarginExplorer,
    ProbabilityExplorer: Viz.ProbabilityExplorer,
    NaiveBayesExplorer: Viz.NaiveBayesExplorer,
    EnsembleExplorer: Viz.EnsembleExplorer,
    KLDirectionExplorer: Viz.KLDirectionExplorer,
    JointEntropyExplorer: Viz.JointEntropyExplorer,
    EntropyRelationDiagram: Viz.EntropyRelationDiagram,
    NLLCurveExplorer: Viz.NLLCurveExplorer,
    RLGridWorld: Viz.RLGridWorld,
    DistillTemperature: Viz.DistillTemperature,
    DecodingSampler: Viz.DecodingSampler,
    BatchingSimulator: Viz.BatchingSimulator,
    ChunkedPrefillDemo: Viz.ChunkedPrefillDemo,
    GrammarGraph: Viz.GrammarGraph,
    BanditExplorer: Viz.BanditExplorer,
    CliffCompare: Viz.CliffCompare,
    PolicyGradientViz: Viz.PolicyGradientViz,
    PPOClipExplorer: Viz.PPOClipExplorer,
    DiscountFactorViz: Viz.DiscountFactorViz,
    ValueIterationHeatmap: Viz.ValueIterationHeatmap,
    AsyncDPSweepViz: Viz.AsyncDPSweepViz,
    RandomWalkTDMC: Viz.RandomWalkTDMC,
    ActionDiscretizationViz: Viz.ActionDiscretizationViz,
    ReparamGradientViz: Viz.ReparamGradientViz,
    SquashedGaussianViz: Viz.SquashedGaussianViz,
    GAELambdaViz: Viz.GAELambdaViz,
    BanditStrategyCompare: Viz.BanditStrategyCompare,
    BanditRegretViz: Viz.BanditRegretViz,
    OfflineExtrapolationViz: Viz.OfflineExtrapolationViz,
    ExpectileViz: Viz.ExpectileViz,
    DoublyRobustViz: Viz.DoublyRobustViz,
    DQNBiasViz: Viz.DQNBiasViz,
    AdvantageEstimatorViz: Viz.AdvantageEstimatorViz,
    MCTSExplorer: Viz.MCTSExplorer,
    DynaQPlanningViz: Viz.DynaQPlanningViz,
    DistributionalReturnViz: Viz.DistributionalReturnViz,
    EligibilityTraceViz: Viz.EligibilityTraceViz,
    LambdaReturnMixtureViz: Viz.LambdaReturnMixtureViz,
    ExpertIterationViz: Viz.ExpertIterationViz,
    OrmPrmCompareViz: Viz.OrmPrmCompareViz,
    CovariateShiftViz: Viz.CovariateShiftViz,
    OptionsHorizonViz: Viz.OptionsHorizonViz,
    FeudalGoalViz: Viz.FeudalGoalViz,
    QMixMonotonicViz: Viz.QMixMonotonicViz,
    SuccessorFeatureViz: Viz.SuccessorFeatureViz,
    LolaTitForTatViz: Viz.LolaTitForTatViz,
    BootstrappedDqnViz: Viz.BootstrappedDqnViz,
    ExplorationSpectrumViz: Viz.ExplorationSpectrumViz,
    CreditPropagationViz: Viz.CreditPropagationViz,
    NoveltyExplorationViz: Viz.NoveltyExplorationViz,
    LLNConvergenceViz: Viz.LLNConvergenceViz,
    ImportanceSamplingViz: Viz.ImportanceSamplingViz,
    BlackjackPolicyViz: Viz.BlackjackPolicyViz,
    FloatOverflowViz: Viz.FloatOverflowViz,
    CEKLDecompositionViz: Viz.CEKLDecompositionViz,
    PerplexityViz: Viz.PerplexityViz,
    OnPolicyDistillLoop: Viz.OnPolicyDistillLoop,
    ExposureBiasWalk: Viz.ExposureBiasWalk,
    ReverseKLBar: Viz.ReverseKLBar,
    EfficiencyCompare: Viz.EfficiencyCompare,
    DistanceMetricExplorer: Viz.DistanceMetricExplorer,
    MixedDistillDial: Viz.MixedDistillDial,
    GRPOAdvantageViz: Viz.GRPOAdvantageViz,
    BornAgainCurve: Viz.BornAgainCurve,
    WeakToStrongBar: Viz.WeakToStrongBar,
    ConfidenceReweightViz: Viz.ConfidenceReweightViz,
    LoRAExplorer: Viz.LoRAExplorer,
    figure: Figure,
    figcaption: FigureCaption,
    a: MdxLink,
    h1: ArticleTitle,
    SearchMeta,
    CodeRunner,
    CodeTabs,
    PaperHeader,
    References,
    Cite,
    ...components,
  };
}
