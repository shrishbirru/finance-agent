import { Annotation, END, START, StateGraph } from "@langchain/langgraph";
import type {
  AgentStep,
  Anomaly,
  AnalysisResult,
  CategorizedTransaction,
  Insight,
  RawTransaction,
  Summary,
  TrendReport,
} from "../types";
import { categorizeTransactions } from "./categorize";
import { detectAnomalies } from "./anomalies";
import { buildSummary, buildTrends } from "./trends";
import { buildHeuristicInsights, buildLLMInsights } from "./insights";

const AgentState = Annotation.Root({
  transactions: Annotation<RawTransaction[]>(),
  categorized: Annotation<CategorizedTransaction[]>(),
  anomalies: Annotation<Anomaly[]>(),
  trends: Annotation<TrendReport>(),
  summary: Annotation<Summary>(),
  insights: Annotation<Insight[]>(),
  engine: Annotation<"llm" | "heuristic">(),
  steps: Annotation<AgentStep[]>({
    reducer: (left, right) => left.concat(right),
    default: () => [],
  }),
});

type State = typeof AgentState.State;

function timed<T>(fn: () => T): [T, number] {
  const start = performance.now();
  const result = fn();
  return [result, Math.round(performance.now() - start)];
}

async function categorizeNode(state: State): Promise<Partial<State>> {
  const [categorized, durationMs] = timed(() =>
    categorizeTransactions(state.transactions)
  );
  return {
    categorized,
    steps: [
      {
        id: "categorize",
        label: "Categorize transactions",
        description: `Classified ${categorized.length} transactions into spending categories.`,
        durationMs,
      },
    ],
  };
}

async function anomalyNode(state: State): Promise<Partial<State>> {
  const [anomalies, durationMs] = timed(() =>
    detectAnomalies(state.categorized)
  );
  return {
    anomalies,
    steps: [
      {
        id: "anomalies",
        label: "Detect anomalies",
        description: `Flagged ${anomalies.length} statistical outlier${
          anomalies.length === 1 ? "" : "s"
        } using per-category z-scores.`,
        durationMs,
      },
    ],
  };
}

async function trendsNode(state: State): Promise<Partial<State>> {
  const [result, durationMs] = timed(() => {
    const trends = buildTrends(state.categorized);
    const summary = buildSummary(
      state.categorized,
      trends,
      state.anomalies.length
    );
    return { trends, summary };
  });
  return {
    trends: result.trends,
    summary: result.summary,
    steps: [
      {
        id: "trends",
        label: "Analyze trends",
        description: `Computed monthly totals across ${result.trends.monthly.length} months and ranked ${result.trends.categoryBreakdown.length} categories.`,
        durationMs,
      },
    ],
  };
}

async function insightsNode(state: State): Promise<Partial<State>> {
  const start = performance.now();
  const llm = await buildLLMInsights(
    state.summary,
    state.trends,
    state.anomalies
  );
  const insights =
    llm ??
    buildHeuristicInsights(state.summary, state.trends, state.anomalies);
  const durationMs = Math.round(performance.now() - start);
  const engine: "llm" | "heuristic" = llm ? "llm" : "heuristic";
  return {
    insights,
    engine,
    steps: [
      {
        id: "insights",
        label: "Generate insights",
        description: `Produced ${insights.length} insights via the ${
          engine === "llm" ? "LLM reasoner" : "heuristic reasoner"
        }.`,
        durationMs,
      },
    ],
  };
}

const workflow = new StateGraph(AgentState)
  .addNode("categorizer", categorizeNode)
  .addNode("detector", anomalyNode)
  .addNode("analyzer", trendsNode)
  .addNode("reasoner", insightsNode)
  .addEdge(START, "categorizer")
  .addEdge("categorizer", "detector")
  .addEdge("detector", "analyzer")
  .addEdge("analyzer", "reasoner")
  .addEdge("reasoner", END);

const app = workflow.compile();

export async function runFinanceAgent(
  transactions: RawTransaction[]
): Promise<AnalysisResult> {
  const final = await app.invoke({ transactions });

  return {
    summary: final.summary,
    categorized: final.categorized,
    anomalies: final.anomalies,
    trends: final.trends,
    insights: final.insights,
    steps: final.steps,
    engine: final.engine ?? "heuristic",
    generatedAt: new Date().toISOString(),
  };
}
