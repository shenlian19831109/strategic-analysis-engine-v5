import { DeepSeekProvider } from "../_core/deepseek";

export interface UnifiedAnalysisInput {
  strategicQuestion: string;
  industry: string;
  competitors: string[];
  companyBackground?: string;
  marketData?: Record<string, any>;
}

export interface M1Analysis {
  customerPain: string[];
  marketSize: string;
  marketGrowth: string;
  targetSegments: string[];
  marketOpportunities: string[];
  reasoning: string;
}

export interface M2Analysis {
  pestelAnalysis: {
    political: string;
    economic: string;
    social: string;
    technological: string;
    environmental: string;
    legal: string;
  };
  porterForces: {
    threatOfNewEntrants: number;
    bargainingPowerOfSuppliers: number;
    bargainingPowerOfBuyers: number;
    threatOfSubstitutes: number;
    competitiveRivalry: number;
  };
  industryTrends: string[];
  industryOpportunities: string[];
  industryThreats: string[];
  reasoning: string;
  dependsOn: string[];
}

export interface M3Analysis {
  valueChainActivities: Array<{
    activity: string;
    description: string;
    costPercentage: number;
    valueContribution: string;
  }>;
  coreCompetencies: string[];
  strengthAreas: string[];
  weaknessAreas: string[];
  capabilityGaps: string[];
  reasoning: string;
  dependsOn: string[];
}

export interface M4Analysis {
  competitorProfiles: Array<{
    name: string;
    marketShare: string;
    strengths: string[];
    weaknesses: string[];
    strategy: string;
  }>;
  benchmarkMetrics: Record<string, string>;
  competitiveThreats: string[];
  competitiveOpportunities: string[];
  competitiveResponses: string[];
  reasoning: string;
  dependsOn: string[];
}

export interface M5Analysis {
  offensiveStrategies: Array<{
    name: string;
    description: string;
    roi: string;
    difficulty: number;
    risk: number;
  }>;
  defensiveStrategies: Array<{
    name: string;
    description: string;
    roi: string;
    difficulty: number;
    risk: number;
  }>;
  transformationStrategies: Array<{
    name: string;
    description: string;
    roi: string;
    difficulty: number;
    risk: number;
  }>;
  recommendedScenario: {
    name: string;
    rationale: string;
    expectedOutcome: string;
    timeframe: string;
    investmentRequired: string;
  };
  reasoning: string;
  dependsOn: string[];
}

export interface M6Analysis {
  actionPlan: Array<{
    phase: string;
    duration: string;
    actions: string[];
    owner: string;
  }>;
  keyPerformanceIndicators: Array<{
    metric: string;
    target: string;
    timeline: string;
  }>;
  riskMitigations: Array<{
    risk: string;
    probability: number;
    impact: number;
    mitigationStrategy: string;
  }>;
  milestones: Array<{
    description: string;
    timeline: string;
    successCriteria: string;
  }>;
  successCriteria: string[];
  reasoning: string;
  dependsOn: string[];
}

export interface UnifiedAnalysisOutput {
  m1: M1Analysis;
  m2: M2Analysis;
  m3: M3Analysis;
  m4: M4Analysis;
  m5: M5Analysis;
  m6: M6Analysis;
  thinkingProcess: string;
  timestamp: number;
}

export class UnifiedAnalysisService {
  private deepseekProvider: DeepSeekProvider;

  constructor(deepseekProvider: DeepSeekProvider) {
    this.deepseekProvider = deepseekProvider;
  }

  async analyzeStrategy(input: UnifiedAnalysisInput): Promise<UnifiedAnalysisOutput> {
    const systemPrompt = this.buildSystemPrompt();
    const userPrompt = this.buildUserPrompt(input);

    console.log("[UnifiedAnalysisService] Starting first LLM call for M1-M6 analysis...");

    const response = await this.deepseekProvider.thinkingCompleteWithSystem(
      systemPrompt,
      userPrompt,
      "high"
    );

    console.log("[UnifiedAnalysisService] First LLM call completed");

    try {
      const analysisOutput = JSON.parse(response.answer);
      return {
        ...analysisOutput,
        thinkingProcess: response.thinking || "",
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error("[UnifiedAnalysisService] Failed to parse LLM response:", error);
      throw new Error("Failed to parse analysis output from DeepSeek");
    }
  }

  private buildSystemPrompt(): string {
    return `你是一个多智能体战略分析系统的协调者。
你需要同时扮演 M1-M6 六个角色，进行深度的相互协作分析。

分析角色定义：
- M1（市场与客户洞察）：分析市场需求、客户痛点、市场规模、增长机会
- M2（宏观环境与行业趋势）：分析 PESTEL、波特五力、行业趋势、机会与威胁
- M3（价值链分析）：分析价值链活动、核心竞争力、能力差距
- M4（竞争分析）：分析竞争对手、竞争格局、竞争威胁与机会
- M5（战略选择）：综合 M1-M4 选择最优战略方案
- M6（执行计划）：基于 M5 的战略制定具体执行计划

分析规则：
1. M1 先分析市场需求和规模（不依赖其他分析）
2. M2 基于 M1 的结论分析行业趋势（depends_on: ["m1"]）
3. M3 基于 M1+M2 的结论分析价值链（depends_on: ["m1", "m2"]）
4. M4 基于 M1+M3 的结论分析竞争对手（depends_on: ["m1", "m3"]）
5. M5 基于 M1-M4 的所有结论选择战略（depends_on: ["m1", "m2", "m3", "m4"]）
6. M6 基于 M5 的战略制定执行计划（depends_on: ["m5"]）

关键要求：
- 各部分必须逻辑一致，后续分析必须参考前序分析的结论
- 如果发现矛盾，必须调整前序结论
- 在 reasoning 字段中明确说明依赖关系和调整过程
- 最终输出必须是一个自洽的整体
- 使用结构化的 JSON 格式返回结果`;
  }

  private buildUserPrompt(input: UnifiedAnalysisInput): string {
    return `请分析以下战略问题，返回完整的 M1-M6 分析结果：

战略问题：${input.strategicQuestion}
行业：${input.industry}
主要竞争对手：${input.competitors.join("、")}
${input.companyBackground ? `公司背景：${input.companyBackground}` : ""}
${input.marketData ? `市场数据：${JSON.stringify(input.marketData)}` : ""}

请返回以下 JSON 格式的分析结果，确保所有分析都是相互关联的，体现多智能体协作。`;
  }
}
