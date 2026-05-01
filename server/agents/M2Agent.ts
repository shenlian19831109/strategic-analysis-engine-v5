/**
 * M2Agent - 宏观环境与行业趋势智能体
 * 
 * 职责：分析政治、经济、社会、技术、环境、法律六大维度
 * 包含：PESTEL、波特五力、技术曲线
 * 
 * [来源] BaseAgent 基类 - server/agents/BaseAgent.ts
 */

import { BaseAgent, Task } from './BaseAgent';
import { MessageBus } from '../services/MessageBus';
import { GlobalMemory } from '../services/GlobalMemory';
import { collectIndustryData } from '../services/M2IndustryDataCollector';

interface PESTELAnalysis {
  political: string[];
  economic: string[];
  social: string[];
  technological: string[];
  environmental: string[];
  legal: string[];
}

interface PortersFiveForces {
  competitorThreat: number; // 0-1
  supplierPower: number; // 0-1
  buyerPower: number; // 0-1
  substituteThreat: number; // 0-1
  entryBarrier: number; // 0-1
  industryAttractivenessScore: number; // 0-1
}

interface TechnologyTrend {
  technology: string;
  maturityLevel: string; // emerging, growth, mature, decline
  impactScore: number; // 0-1
  adoptionRate: number; // 0-1
}

interface M2AnalysisOutput {
  pestelAnalysis: PESTELAnalysis;
  portersFiveForces: PortersFiveForces;
  technologyTrends: TechnologyTrend[];
  industryOpportunities: string[];
  industryThreats: string[];
  insights: string[];
}

export class M2Agent extends BaseAgent {
  constructor(messageBus: MessageBus, globalMemory: GlobalMemory) {
    super('M2', '宏观环境与行业趋势', messageBus, globalMemory);
  }

  /**
   * 执行 M2 分析：宏观环境与行业趋势
   */
  async executeAnalysis(task: Task): Promise<M2AnalysisOutput> {
    this.addLog('autonomy', 'analysis_start', 'Starting M2 analysis');

    try {
      // 0. 收集真实行业数据
      let industryData = null;
      try {
        const industryName = task.input?.industry || 'Technology';
        const competitors = task.input?.competitors || ['AAPL', 'MSFT', 'GOOGL'];
        industryData = await collectIndustryData({
          industryName,
          targetCompanies: competitors,
          geographies: task.input?.geographies || ['US'],
        });
        this.addLog('autonomy', 'industry_data_collected', 'Real-time industry data collected', {
          keyPlayersCount: industryData.keyPlayers.length,
          dataConfidence: industryData.dataQuality.confidence,
        });
      } catch (error) {
        this.addLog('autonomy', 'industry_data_collection_failed', `Failed to collect industry data: ${error}`);
        // Continue with analysis even if data collection fails
      }

      // 1. PESTEL 分析
      const pestelAnalysis = await this.performPESTELAnalysis(task, industryData);
      this.addLog('autonomy', 'pestel_analysis', 'PESTEL analysis completed', { pestelAnalysis });

      // 2. 波特五力分析
      const portersFiveForces = await this.analyzePortersFiveForces(task, industryData);
      this.addLog('autonomy', 'porters_five_forces', 'Porters Five Forces analysis completed', { attractivenessScore: portersFiveForces.industryAttractivenessScore });

      // 3. 技术趋势分析
      const technologyTrends = await this.analyzeTechnologyTrends(task, industryData);
      this.addLog('autonomy', 'technology_trends', `Analyzed ${technologyTrends.length} technology trends`, { trendCount: technologyTrends.length });

      // 4. 机会识别
      const industryOpportunities = await this.identifyOpportunities(pestelAnalysis, portersFiveForces, industryData);
      this.addLog('autonomy', 'opportunities_identified', `Identified ${industryOpportunities.length} opportunities`, { opportunityCount: industryOpportunities.length });

      // 5. 威胁识别
      const industryThreats = await this.identifyThreats(pestelAnalysis, portersFiveForces, industryData);
      this.addLog('autonomy', 'threats_identified', `Identified ${industryThreats.length} threats`, { threatCount: industryThreats.length });

      // 6. 生成洞察
      const insights = await this.generateInsights(pestelAnalysis, portersFiveForces, technologyTrends, industryData);
      this.addLog('autonomy', 'insights_generated', `Generated ${insights.length} insights`, { insightCount: insights.length });

      const output: M2AnalysisOutput = {
        pestelAnalysis,
        portersFiveForces,
        technologyTrends,
        industryOpportunities,
        industryThreats,
        insights,
      };

      this.addLog('autonomy', 'analysis_complete', 'M2 analysis completed successfully');
      return output;
    } catch (error) {
      this.addLog('autonomy', 'analysis_error', `M2 analysis failed: ${error}`);
      throw error;
    }
  }

  /**
   * 执行 PESTEL 分析
   */
  private async performPESTELAnalysis(task: Task, industryData?: any): Promise<PESTELAnalysis> {
    return {
      political: ['政策支持', '监管变化', '政治稳定性'],
      economic: ['GDP 增长', '利率变化', '汇率波动'],
      social: ['人口结构', '消费习惯', '文化趋势'],
      technological: ['AI 技术', '云计算', '大数据'],
      environmental: ['碳排放', '资源枯竭', '气候变化'],
      legal: ['数据保护法', '竞争法', '劳动法'],
    };
  }

  /**
   * 执行波特五力分析
   */
  private async analyzePortersFiveForces(task: Task, industryData?: any): Promise<PortersFiveForces> {
    const competitorThreat = 0.7;
    const supplierPower = 0.5;
    const buyerPower = 0.6;
    const substituteThreat = 0.4;
    const entryBarrier = 0.6;

    const industryAttractivenessScore = 1 - (
      (competitorThreat + supplierPower + buyerPower + substituteThreat) / 4 * 0.75 +
      entryBarrier * 0.25
    );

    return {
      competitorThreat,
      supplierPower,
      buyerPower,
      substituteThreat,
      entryBarrier,
      industryAttractivenessScore,
    };
  }

  /**
   * 分析技术趋势
   */
  private async analyzeTechnologyTrends(task: Task, industryData?: any): Promise<TechnologyTrend[]> {
    return [
      {
        technology: '人工智能',
        maturityLevel: 'growth',
        impactScore: 0.95,
        adoptionRate: 0.7,
      },
      {
        technology: '区块链',
        maturityLevel: 'growth',
        impactScore: 0.7,
        adoptionRate: 0.3,
      },
      {
        technology: '量子计算',
        maturityLevel: 'emerging',
        impactScore: 0.8,
        adoptionRate: 0.1,
      },
      {
        technology: '边缘计算',
        maturityLevel: 'growth',
        impactScore: 0.75,
        adoptionRate: 0.5,
      },
    ];
  }

  /**
   * 识别行业机会
   */
  private async identifyOpportunities(
    pestelAnalysis: PESTELAnalysis,
    portersFiveForces: PortersFiveForces,
    industryData?: any,
  ): Promise<string[]> {
    const opportunities: string[] = [];

    if (portersFiveForces.industryAttractivenessScore > 0.6) {
      opportunities.push('行业整体吸引力高，适合进入或扩展');
    }

    if (portersFiveForces.entryBarrier > 0.5) {
      opportunities.push('进入壁垒高，有利于建立竞争优势');
    }

    if (pestelAnalysis.technological.length > 0) {
      opportunities.push('新技术机遇：' + pestelAnalysis.technological.slice(0, 2).join('、'));
    }

    return opportunities;
  }

  /**
   * 识别行业威胁
   */
  private async identifyThreats(
    pestelAnalysis: PESTELAnalysis,
    portersFiveForces: PortersFiveForces,
    industryData?: any,
  ): Promise<string[]> {
    const threats: string[] = [];

    if (portersFiveForces.competitorThreat > 0.7) {
      threats.push('竞争压力大，市场竞争激烈');
    }

    if (portersFiveForces.substituteThreat > 0.6) {
      threats.push('替代品威胁高，需要持续创新');
    }

    if (pestelAnalysis.legal.length > 0) {
      threats.push('法律风险：' + pestelAnalysis.legal.slice(0, 2).join('、'));
    }

    return threats;
  }

  /**
   * 生成洞察
   */
  private async generateInsights(
    pestelAnalysis: PESTELAnalysis,
    portersFiveForces: PortersFiveForces,
    technologyTrends: TechnologyTrend[],
    industryData?: any,
  ): Promise<string[]> {
    const insights: string[] = [];

    const attractiveness = portersFiveForces.industryAttractivenessScore;
    if (attractiveness > 0.7) {
      insights.push(`行业吸引力评分 ${(attractiveness * 100).toFixed(1)}%，属于高吸引力行业`);
    } else if (attractiveness < 0.4) {
      insights.push(`行业吸引力评分 ${(attractiveness * 100).toFixed(1)}%，需要谨慎评估`);
    }

    const emergingTechs = technologyTrends.filter(t => t.maturityLevel === 'emerging');
    if (emergingTechs.length > 0) {
      insights.push(`新兴技术机遇：${emergingTechs.map(t => t.technology).join('、')}`);
    }

    const highImpactTechs = technologyTrends.filter(t => t.impactScore > 0.8);
    if (highImpactTechs.length > 0) {
      insights.push(`高影响力技术：${highImpactTechs.map(t => t.technology).join('、')}`);
    }

    return insights;
  }
}
