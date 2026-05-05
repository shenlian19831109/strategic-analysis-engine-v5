/**
 * EnhancedUnifiedAnalysisService - 增强的统一分析服务
 * 
 * 集成 6M 框架的验证查询和理论基础
 * 每个 Agent 都基于经过验证的战略理论（Porter、Christensen、Kim & Mauborgne）
 * 支持显式依赖关系和证据链完整性
 */

import { DeepSeekProvider } from '../_core/deepseek';

export interface ValidationQuery {
  question: string;
  description: string;
  theory: string;
}

export interface ValidationResult {
  query: string;
  passed: boolean;
  score: number;
  explanation: string;
}

export interface EvidenceChain {
  sources: Array<{
    url: string;
    title: string;
    retrievedAt: string;
    relevance: number;
  }>;
  rawData: Array<{
    dataType: string;
    content: string;
    source: string;
  }>;
  reasoning: Array<{
    step: number;
    description: string;
    inputs: string[];
    outputs: string[];
    confidence: number;
  }>;
}

export interface AgentAnalysisReport {
  analysis: Record<string, any>;
  sources: Array<{
    url: string;
    title: string;
    retrievedAt: string;
    relevance: number;
  }>;
  rawData: Array<{
    dataType: string;
    content: string;
    source: string;
  }>;
  reasoning: Array<{
    step: number;
    description: string;
    inputs: string[];
    outputs: string[];
    confidence: number;
  }>;
  quality: {
    dataCompleteness: number;
    logicalConsistency: number;
    sourceReliability: number;
    overallConfidence: number;
  };
}

export class EnhancedUnifiedAnalysisService {
  private deepseekProvider: DeepSeekProvider;

  // 验证查询集合 - 基于 6M 框架
  private validationQueries = {
    m1: [
      {
        question: "How to identify unmet customer needs?",
        description: "使用 JTBD 框架分解用户的'工作'，识别现有解决方案的痛点",
        theory: "Jobs-to-be-Done Framework (Christensen)"
      },
      {
        question: "What are the most valuable customer segments?",
        description: "按需求类型、支付意愿、增长潜力分段",
        theory: "Customer Segmentation (Porter)"
      },
      {
        question: "How to design a compelling value proposition?",
        description: "基于 JTBD、Kano 模型和竞争对手差异化",
        theory: "Value Proposition Design (Kim & Mauborgne)"
      }
    ],
    m2: [
      {
        question: "How to assess policy impact on our industry?",
        description: "将政策映射到 PESTEL 类别，量化影响",
        theory: "PESTEL Analysis (Porter)"
      },
      {
        question: "Which of Porter's Five Forces is strongest in our industry?",
        description: "对每个力量评分，识别战略含义",
        theory: "Porter's Five Forces Model (Porter)"
      },
      {
        question: "What are the key environmental opportunities?",
        description: "识别正面的 PESTEL 因素和低强度的竞争力量",
        theory: "Integrated Environmental Analysis (Porter)"
      }
    ],
    m3: [
      {
        question: "What are our core competencies and competitive advantages?",
        description: "使用 RBV 框架评估资源，识别稀有、难以模仿的能力",
        theory: "Resource-Based View (RBV)"
      },
      {
        question: "Where are the value chain bottlenecks?",
        description: "识别成本最高和价值创造最低的环节",
        theory: "Porter's Value Chain Analysis (Porter)"
      },
      {
        question: "How do we compare to competitors on key capabilities?",
        description: "基准测试关键能力，识别能力差距",
        theory: "Competitive Benchmarking (Porter)"
      }
    ],
    m4: [
      {
        question: "What are the key competitors in our market?",
        description: "识别直接、间接竞争对手和潜在进入者",
        theory: "Competitive Landscape Analysis (Porter)"
      },
      {
        question: "What are their strengths and weaknesses?",
        description: "资源、能力和战略定位评估",
        theory: "Competitor Analysis Framework (Porter)"
      },
      {
        question: "How might competitors respond to our strategy?",
        description: "假设不同的竞争动作，预测反应",
        theory: "Competitive Response Analysis (Porter)"
      }
    ],
    m5: [
      {
        question: "What are our strategic options?",
        description: "基于 SWOT、Ansoff 矩阵和蓝海战略生成选项",
        theory: "SWOT Analysis, Ansoff Matrix, Blue Ocean Strategy (Kim & Mauborgne)"
      },
      {
        question: "How do we evaluate and compare options?",
        description: "可行性、风险、收益、时间评估",
        theory: "Strategic Option Evaluation Framework"
      },
      {
        question: "What is the recommended strategy?",
        description: "选项排序、组合建议、资源分配",
        theory: "Strategic Choice Framework"
      }
    ],
    m6: [
      {
        question: "How to structure the execution plan?",
        description: "阶段划分、里程碑设置、依赖关系管理",
        theory: "Project Management Framework"
      },
      {
        question: "What organizational capabilities are required?",
        description: "组织结构、关键岗位、人才需求",
        theory: "Organizational Design Framework"
      },
      {
        question: "How to monitor and measure success?",
        description: "KPI 定义、成功标准、监控方法",
        theory: "Performance Management Framework"
      }
    ]
  };

  constructor(deepseekProvider: DeepSeekProvider) {
    this.deepseekProvider = deepseekProvider;
  }

  /**
   * 执行增强的统一分析
   * 包含验证查询和证据链
   */
  async analyzeStrategyWithValidation(
    input: Record<string, any>
  ): Promise<{
    analysis: Record<string, any>;
    validationResults: Record<string, ValidationResult[]>;
    evidenceChains: Record<string, EvidenceChain>;
  }> {
    // 第一阶段：执行 M1-M6 统一分析
    const systemPrompt = this.buildEnhancedSystemPrompt();
    const userPrompt = this.buildEnhancedUserPrompt(input);

    console.log("[EnhancedUnifiedAnalysisService] Starting enhanced analysis with validation queries...");

    const response = await this.deepseekProvider.thinkingCompleteWithSystem(
      systemPrompt,
      userPrompt,
      "high"
    );

    let analysisOutput: Record<string, any>;
    try {
      analysisOutput = JSON.parse(response.answer);
    } catch (error) {
      console.error("[EnhancedUnifiedAnalysisService] Failed to parse LLM response:", error);
      throw new Error("Failed to parse analysis output from DeepSeek");
    }

    // 第二阶段：执行验证查询
    const validationResults: Record<string, ValidationResult[]> = {};
    for (const [agentId, queries] of Object.entries(this.validationQueries)) {
      validationResults[agentId] = await this.executeValidationQueries(
        agentId,
        analysisOutput[agentId],
        queries as ValidationQuery[]
      );
    }

    // 第三阶段：提取证据链
    const evidenceChains: Record<string, EvidenceChain> = {};
    for (const agentId of Object.keys(analysisOutput)) {
      evidenceChains[agentId] = await this.extractEvidenceChain(
        agentId,
        analysisOutput[agentId],
        validationResults[agentId]
      );
    }

    return {
      analysis: analysisOutput,
      validationResults,
      evidenceChains
    };
  }

  /**
   * 执行验证查询
   */
  private async executeValidationQueries(
    agentId: string,
    agentOutput: Record<string, any>,
    queries: ValidationQuery[]
  ): Promise<ValidationResult[]> {
    const results: ValidationResult[] = [];

    for (const query of queries) {
      const validationPrompt = `
你是一个质量保证智能体。请评估以下分析是否充分回答了验证查询。

验证查询：${query.question}
理论基础：${query.theory}
分析输出：${JSON.stringify(agentOutput, null, 2)}

请评估：
1. 分析是否充分回答了验证查询？
2. 分析是否基于正确的理论基础？
3. 分析的逻辑是否一致？
4. 分析的证据是否充分？

返回 JSON 格式：
{
  "passed": boolean,
  "score": number (0-1),
  "explanation": string
}
      `;

      try {
        const response = await this.deepseekProvider.thinkingCompleteWithSystem(
          "你是一个质量保证智能体，评估战略分析的质量。",
          validationPrompt,
          "medium"
        );

        const validationResult = JSON.parse(response.answer);
        results.push({
          query: query.question,
          passed: validationResult.passed,
          score: validationResult.score,
          explanation: validationResult.explanation
        });
      } catch (error) {
        console.error(`[EnhancedUnifiedAnalysisService] Validation query failed for ${agentId}:`, error);
        results.push({
          query: query.question,
          passed: false,
          score: 0,
          explanation: `Validation failed: ${error}`
        });
      }
    }

    return results;
  }

  /**
   * 提取证据链
   */
  private async extractEvidenceChain(
    agentId: string,
    agentOutput: Record<string, any>,
    validationResults: ValidationResult[]
  ): Promise<EvidenceChain> {
    const evidencePrompt = `
基于以下分析输出和验证结果，提取证据链。

分析输出：${JSON.stringify(agentOutput, null, 2)}
验证结果：${JSON.stringify(validationResults, null, 2)}

请提取：
1. 数据源（sources）：列出所有引用的数据源
2. 原始数据（rawData）：列出关键的原始数据
3. 推理过程（reasoning）：列出分析的推理步骤

返回 JSON 格式：
{
  "sources": [
    {
      "url": string,
      "title": string,
      "retrievedAt": string,
      "relevance": number
    }
  ],
  "rawData": [
    {
      "dataType": string,
      "content": string,
      "source": string
    }
  ],
  "reasoning": [
    {
      "step": number,
      "description": string,
      "inputs": string[],
      "outputs": string[],
      "confidence": number
    }
  ]
}
    `;

    try {
      const response = await this.deepseekProvider.thinkingCompleteWithSystem(
        "你是一个证据链提取智能体，从分析输出中提取完整的证据链。",
        evidencePrompt,
        "medium"
      );

      return JSON.parse(response.answer);
    } catch (error) {
      console.error(`[EnhancedUnifiedAnalysisService] Evidence chain extraction failed for ${agentId}:`, error);
      return {
        sources: [],
        rawData: [],
        reasoning: []
      };
    }
  }

  /**
   * 构建增强的系统 prompt
   */
  private buildEnhancedSystemPrompt(): string {
    return `你是一个多智能体战略分析系统的协调者。
你需要同时扮演 M1-M6 六个角色，进行深度的相互协作分析。

分析角色定义（基于 6M 框架和经典战略理论）：

**M1（市场与客户洞察）**
- 理论基础：Jobs-to-be-Done (Christensen), Kano Model, Customer Segmentation
- 核心职责：分析市场需求、客户痛点、市场规模、增长机会
- 验证查询：
  1. How to identify unmet customer needs?
  2. What are the most valuable customer segments?
  3. How to design a compelling value proposition?

**M2（宏观环境与行业趋势）**
- 理论基础：PESTEL Analysis (Porter), Porter's Five Forces, Industry Trends
- 核心职责：分析 PESTEL、波特五力、行业趋势、机会与威胁
- 验证查询：
  1. How to assess policy impact on our industry?
  2. Which of Porter's Five Forces is strongest in our industry?
  3. What are the key environmental opportunities?
- 依赖关系：depends_on: ["m1"]

**M3（价值链分析）**
- 理论基础：Porter's Value Chain, Resource-Based View (RBV), Competitive Benchmarking
- 核心职责：分析价值链活动、核心竞争力、能力差距
- 验证查询：
  1. What are our core competencies and competitive advantages?
  2. Where are the value chain bottlenecks?
  3. How do we compare to competitors on key capabilities?
- 依赖关系：depends_on: ["m1", "m2"]

**M4（竞争分析）**
- 理论基础：Competitive Strategy (Porter), Competitor Response Analysis
- 核心职责：分析竞争对手、竞争格局、竞争威胁与机会
- 验证查询：
  1. What are the key competitors in our market?
  2. What are their strengths and weaknesses?
  3. How might competitors respond to our strategy?
- 依赖关系：depends_on: ["m1", "m3"]

**M5（战略选择）**
- 理论基础：SWOT Analysis, Ansoff Matrix, Blue Ocean Strategy (Kim & Mauborgne)
- 核心职责：综合 M1-M4 选择最优战略方案
- 验证查询：
  1. What are our strategic options?
  2. How do we evaluate and compare options?
  3. What is the recommended strategy?
- 依赖关系：depends_on: ["m1", "m2", "m3", "m4"]

**M6（执行计划）**
- 理论基础：Project Management, Organizational Design, Performance Management
- 核心职责：基于 M5 的战略制定具体执行计划
- 验证查询：
  1. How to structure the execution plan?
  2. What organizational capabilities are required?
  3. How to monitor and measure success?
- 依赖关系：depends_on: ["m5"]

分析规则：
1. 各部分必须逻辑一致，后续分析必须参考前序分析的结论
2. 如果发现矛盾，必须调整前序结论
3. 在 reasoning 字段中明确说明依赖关系和调整过程
4. 最终输出必须是一个自洽的整体
5. 每个分析都必须包含理论基础和验证查询的回答
6. 使用结构化的 JSON 格式返回结果`;
  }

  /**
   * 构建增强的用户 prompt
   */
  private buildEnhancedUserPrompt(input: Record<string, any>): string {
    return `请分析以下战略问题，返回完整的 M1-M6 分析结果。

战略问题：${input.strategicQuestion || ''}
行业：${input.industry || ''}
主要竞争对手：${input.competitors?.join("、") || ''}
${input.companyBackground ? `公司背景：${input.companyBackground}` : ""}
${input.marketData ? `市场数据：${JSON.stringify(input.marketData)}` : ""}

请返回以下 JSON 格式的分析结果，确保：
1. 所有分析都是相互关联的，体现多智能体协作
2. 每个分析都包含理论基础的应用
3. 每个分析都回答了相应的验证查询
4. 依赖关系明确标注在 depends_on 字段中
5. 推理过程详细说明，包括调整和协商过程`;
  }
}
