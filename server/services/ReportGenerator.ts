/**
 * Report Generator Service
 * 
 * Generates comprehensive strategic analysis reports in Markdown format
 * Aggregates insights from all M1-M6 agents and human feedback
 */

export interface AnalysisReport {
  id: string;
  taskId: string;
  title: string;
  summary: string;
  generatedAt: number;
  markdown: string;
  sections: ReportSection[];
}

export interface ReportSection {
  title: string;
  content: string;
  agentId?: string;
  confidence?: number;
}

export class ReportGenerator {
  /**
   * Generate comprehensive analysis report
   */
  async generateReport(
    taskId: string,
    m1Analysis: any,
    m2Analysis: any,
    m3Analysis: any,
    m4Analysis: any,
    m5Analysis: any,
    m6Analysis: any,
    m7Analysis?: any,
    m8Analysis?: any,
    humanFeedback?: any[]
  ): Promise<AnalysisReport> {
    const reportId = `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const sections: ReportSection[] = [];
    
    console.log(`[ReportGenerator] Generating report for task ${taskId}`);
    console.log(`[ReportGenerator] Data present - M1: ${!!m1Analysis}, M2: ${!!m2Analysis}, M3: ${!!m3Analysis}, M4: ${!!m4Analysis}, M5: ${!!m5Analysis}, M6: ${!!m6Analysis}`);

    // Debug section - show data status
    const debugStatus = `M1: ${m1Analysis ? 'YES' : 'NO'} | M2: ${m2Analysis ? 'YES' : 'NO'} | M3: ${m3Analysis ? 'YES' : 'NO'} | M4: ${m4Analysis ? 'YES' : 'NO'} | M5: ${m5Analysis ? 'YES' : 'NO'} | M6: ${m6Analysis ? 'YES' : 'NO'}`;
    const m1Sample = m1Analysis ? JSON.stringify(m1Analysis).substring(0, 300) : '无数据';
    sections.push({
      title: '[DEBUG] 数据诊断',
      content: `**数据接收状态**: ${debugStatus}\n\n**M1 样本**: ${m1Sample}`,
    });

    // Executive Summary - Use M7 synthesis if available
    sections.push({
      title: '执行摘要',
      content: m7Analysis 
        ? this.generateExecutiveSummaryFromM7(m7Analysis)
        : this.generateExecutiveSummary(m1Analysis, m2Analysis, m5Analysis, m6Analysis),
    });

    // Market & Customer Insights (M1)
    if (m1Analysis) {
      sections.push({
        title: '市场与客户洞察',
        content: this.generateM1Section(m1Analysis),
        agentId: 'M1',
        confidence: m1Analysis.confidence || 0.8,
      });
    } else {
      sections.push({
        title: '市场与客户洞察',
        content: '**[缺失]** M1 分析数据未收到',
        agentId: 'M1',
        confidence: 0,
      });
    }

    // Macro Environment & Industry Trends (M2)
    if (m2Analysis) {
      sections.push({
        title: '宏观环境与行业趋势',
        content: this.generateM2Section(m2Analysis),
        agentId: 'M2',
        confidence: m2Analysis.confidence || 0.8,
      });
    } else {
      sections.push({
        title: '宏观环境与行业趋势',
        content: '**[缺失]** M2 分析数据未收到',
        agentId: 'M2',
        confidence: 0,
      });
    }

    // Value Chain Analysis (M3)
    if (m3Analysis) {
      sections.push({
        title: '价值链分析',
        content: this.generateM3Section(m3Analysis),
        agentId: 'M3',
        confidence: m3Analysis.confidence || 0.8,
      });
    } else {
      sections.push({
        title: '价值链分析',
        content: '**[缺失]** M3 分析数据未收到',
        agentId: 'M3',
        confidence: 0,
      });
    }

    // Competitive Analysis (M4)
    if (m4Analysis) {
      sections.push({
        title: '竞争分析',
        content: this.generateM4Section(m4Analysis),
        agentId: 'M4',
        confidence: m4Analysis.confidence || 0.8,
      });
    } else {
      sections.push({
        title: '竞争分析',
        content: '**[缺失]** M4 分析数据未收到',
        agentId: 'M4',
        confidence: 0,
      });
    }

    // Strategic Options (M5)
    if (m5Analysis) {
      sections.push({
        title: '战略选择',
        content: this.generateM5Section(m5Analysis),
        agentId: 'M5',
        confidence: m5Analysis.confidence || 0.8,
      });
    } else {
      sections.push({
        title: '战略选择',
        content: '**[缺失]** M5 分析数据未收到',
        agentId: 'M5',
        confidence: 0,
      });
    }

    // Implementation Roadmap (M6)
    if (m6Analysis) {
      sections.push({
        title: '战略落地与执行计划',
        content: this.generateM6Section(m6Analysis),
        agentId: 'M6',
        confidence: m6Analysis.confidence || 0.8,
      });
    } else {
      sections.push({
        title: '战略落地与执行计划',
        content: '**[缺失]** M6 分析数据未收到',
        agentId: 'M6',
        confidence: 0,
      });
    }

    // Human Feedback (if available)
    if (humanFeedback && humanFeedback.length > 0) {
      sections.push({
        title: '人类反馈与仲裁',
        content: this.generateHumanFeedbackSection(humanFeedback),
      });
    }

    // Generate markdown
    const markdown = this.generateMarkdown(sections);

    // Add narrative structure if M8 is available
    if (m8Analysis) {
      sections.splice(2, 0, {
        title: '战略故事线',
        content: this.generateNarrativeStructure(m8Analysis),
        agentId: 'M8',
        confidence: m8Analysis.narrativeConfidence || 0.85,
      });
    }

    // Regenerate markdown after adding narrative
    const finalMarkdown = this.generateMarkdown(sections);

    const report: AnalysisReport = {
      id: reportId,
      taskId,
      title: '战略分析报告',
      summary: m7Analysis 
        ? this.generateExecutiveSummaryFromM7(m7Analysis)
        : this.generateExecutiveSummary(m1Analysis, m2Analysis, m5Analysis, m6Analysis),
      generatedAt: Date.now(),
      markdown: finalMarkdown,
      sections,
    };

    return report;
  }

  /**
   * Generate executive summary
   */
  private generateExecutiveSummary(
    m1: any,
    m2: any,
    m5: any,
    m6: any
  ): string {
    const lines: string[] = [];

    lines.push('本报告基于多智能体战略分析系统的综合分析，融合了市场洞察、环境分析、战略规划和实施建议。');
    lines.push('');

    if (m1) {
      lines.push(`**市场机会**：${m1.opportunities?.[0] || '待分析'}`);
    }

    if (m2) {
      lines.push(`**行业趋势**：${m2.trends?.[0] || '待分析'}`);
    }

    if (m5) {
      lines.push(`**推荐战略**：${m5.strategies?.[0]?.name || '待分析'}`);
    }

    if (m6) {
      lines.push(`**关键行动**：${m6.phases?.[0]?.name || '待分析'}`);
    }

    return lines.join('\n');
  }

  /**
   * Generate M1 section
   */
  private generateM1Section(m1: any): string {
    const lines: string[] = [];

    lines.push('### 客户需求分析');
    if (m1.jtbd) {
      lines.push(`- **核心工作**：${m1.jtbd.job}`);
      lines.push(`- **痛点**：${m1.jtbd.pains?.join('、') || '未识别'}`);
      lines.push(`- **爽点**：${m1.jtbd.gains?.join('、') || '未识别'}`);
    }

    lines.push('');
    lines.push('### Kano 模型分析');
    if (m1.kano) {
      lines.push(`- **基础需求**：${m1.kano.basic?.join('、') || '未识别'}`);
      lines.push(`- **性能需求**：${m1.kano.performance?.join('、') || '未识别'}`);
      lines.push(`- **兴奋需求**：${m1.kano.excitement?.join('、') || '未识别'}`);
    }

    lines.push('');
    lines.push('### 市场机会');
    if (m1.opportunities) {
      m1.opportunities.forEach((opp: string, idx: number) => {
        lines.push(`${idx + 1}. ${opp}`);
      });
    }

    return lines.join('\n');
  }

  /**
   * Generate M2 section
   */
  private generateM2Section(m2: any): string {
    const lines: string[] = [];

    lines.push('### PESTEL 分析');
    if (m2.pestelAnalysis) {
      const labels: Record<string, string> = {
        political: '政治',
        economic: '经济',
        social: '社会',
        technological: '技术',
        environmental: '环保',
        legal: '法律',
      };
      Object.entries(m2.pestelAnalysis).forEach(([key, values]: [string, any]) => {
        if (Array.isArray(values) && values.length > 0) {
          lines.push(`- **${labels[key] || key}**：${values.join('、')}`);
        }
      });
    }

    lines.push('');
    lines.push('### 波特五力分析');
    if (m2.portersFiveForces) {
      const forces = m2.portersFiveForces;
      lines.push(`- **竞争对手威胁**：${(forces.competitorThreat * 100).toFixed(0)}%`);
      lines.push(`- **供应商议价能力**：${(forces.supplierPower * 100).toFixed(0)}%`);
      lines.push(`- **买方议价能力**：${(forces.buyerPower * 100).toFixed(0)}%`);
      lines.push(`- **替代品威胁**：${(forces.substituteThreat * 100).toFixed(0)}%`);
      lines.push(`- **进入壁垒**：${(forces.entryBarrier * 100).toFixed(0)}%`);
      lines.push(`- **行业吸引力**：${(forces.industryAttractivenessScore * 100).toFixed(0)}%`);
    }

    lines.push('');
    lines.push('### 技术趋势');
    if (m2.technologyTrends && m2.technologyTrends.length > 0) {
      m2.technologyTrends.forEach((trend: any, idx: number) => {
        lines.push(`**${idx + 1}. ${trend.technology}**`);
        lines.push(`- 成熟度：${trend.maturityLevel}`);
        lines.push(`- 影响力：${(trend.impactScore * 100).toFixed(0)}%`);
        lines.push(`- 采纳率：${(trend.adoptionRate * 100).toFixed(0)}%`);
      });
    }

    lines.push('');
    lines.push('### 行业机会');
    if (m2.industryOpportunities && m2.industryOpportunities.length > 0) {
      m2.industryOpportunities.forEach((opp: string, idx: number) => {
        lines.push(`${idx + 1}. ${opp}`);
      });
    }

    lines.push('');
    lines.push('### 行业威胁');
    if (m2.industryThreats && m2.industryThreats.length > 0) {
      m2.industryThreats.forEach((threat: string, idx: number) => {
        lines.push(`${idx + 1}. ${threat}`);
      });
    }

    return lines.join('\n');
  }

  /**
   * Generate M3 section
   */
  private generateM3Section(m3: any): string {
    const lines: string[] = [];

    lines.push('### 价值链活动');
    if (m3.valueChainActivities && m3.valueChainActivities.length > 0) {
      m3.valueChainActivities.forEach((activity: any, idx: number) => {
        lines.push(`**${idx + 1}. ${activity.name}**`);
        lines.push(`- 类别：${activity.category}`);
        lines.push(`- 成本占比：${activity.costPercentage.toFixed(1)}%`);
        lines.push(`- 价值贡献：${(activity.valueContribution * 100).toFixed(1)}%`);
        lines.push(`- 效率：${(activity.efficiency * 100).toFixed(1)}%`);
      });
    }

    lines.push('');
    lines.push('### 核心竞争力');
    if (m3.coreCompetencies && m3.coreCompetencies.length > 0) {
      m3.coreCompetencies.forEach((comp: any, idx: number) => {
        if (typeof comp === 'string') {
          lines.push(`- ${comp}`);
        } else {
          lines.push(`**${idx + 1}. ${comp.name || comp}**`);
          if (comp.description) {
            lines.push(`- 描述：${comp.description}`);
          }
          if (comp.vrioScore) {
            lines.push(`- 价值：${(comp.vrioScore.value * 100).toFixed(0)}%`);
            lines.push(`- 稀有性：${(comp.vrioScore.rarity * 100).toFixed(0)}%`);
            lines.push(`- 竞争优势：${comp.vrioScore.competitiveAdvantage}`);
          }
        }
      });
    }

    lines.push('');
    lines.push('### 优势领域');
    if (m3.strengthAreas && m3.strengthAreas.length > 0) {
      m3.strengthAreas.forEach((strength: string, idx: number) => {
        lines.push(`${idx + 1}. ${strength}`);
      });
    }

    lines.push('');
    lines.push('### 劣势领域');
    if (m3.weaknessAreas && m3.weaknessAreas.length > 0) {
      m3.weaknessAreas.forEach((weakness: string, idx: number) => {
        lines.push(`${idx + 1}. ${weakness}`);
      });
    }

    lines.push('');
    lines.push('### 能力缺口');
    if (m3.capabilityGaps && m3.capabilityGaps.length > 0) {
      m3.capabilityGaps.forEach((gap: string, idx: number) => {
        lines.push(`${idx + 1}. ${gap}`);
      });
    }

    return lines.join('\n');
  }

  /**
   * Generate M4 section
   */
  private generateM4Section(m4: any): string {
    const lines: string[] = [];

    lines.push('### 竞争对手分析');
    if (m4.competitorProfiles && m4.competitorProfiles.length > 0) {
      m4.competitorProfiles.forEach((comp: any, idx: number) => {
        lines.push(`**${idx + 1}. ${comp.name}**`);
        lines.push(`- 市场份额：${(comp.marketShare * 100).toFixed(1)}%`);
        lines.push(`- 财务健康：${comp.financialHealth}`);
        lines.push(`- 战略重点：${comp.strategicFocus}`);
        if (comp.strengths && comp.strengths.length > 0) {
          lines.push(`- 优势：${comp.strengths.join('、')}`);
        }
        if (comp.weaknesses && comp.weaknesses.length > 0) {
          lines.push(`- 劣势：${comp.weaknesses.join('、')}`);
        }
      });
    }

    lines.push('');
    lines.push('### 基准指标');
    if (m4.benchmarkMetrics && m4.benchmarkMetrics.length > 0) {
      m4.benchmarkMetrics.forEach((metric: any, idx: number) => {
        lines.push(`**${idx + 1}. ${metric.metric}**`);
        lines.push(`- 我们的表现：${metric.ourPerformance}`);
        lines.push(`- 行业最佳：${metric.bestInClass}`);
        lines.push(`- 差距：${metric.gap}`);
        lines.push(`- 重要性：${metric.importance}`);
      });
    }

    lines.push('');
    lines.push('### 竞争威胁');
    if (m4.competitiveThreats && m4.competitiveThreats.length > 0) {
      m4.competitiveThreats.forEach((threat: string, idx: number) => {
        lines.push(`${idx + 1}. ${threat}`);
      });
    }

    lines.push('');
    lines.push('### 竞争机会');
    if (m4.competitiveOpportunities && m4.competitiveOpportunities.length > 0) {
      m4.competitiveOpportunities.forEach((opp: string, idx: number) => {
        lines.push(`${idx + 1}. ${opp}`);
      });
    }

    return lines.join('\n');
  }

  /**
   * Generate M5 section
   */
  private generateM5Section(m5: any): string {
    const lines: string[] = [];

    lines.push('### 战略选项');
    
    // Offensive strategies
    if (m5.offensiveStrategies && m5.offensiveStrategies.length > 0) {
      lines.push('**进攻型战略**');
      m5.offensiveStrategies.forEach((strategy: any, idx: number) => {
        lines.push(`${idx + 1}. ${strategy.name}`);
        lines.push(`   - 描述：${strategy.description}`);
        lines.push(`   - 预期ROI：${(strategy.expectedROI * 100).toFixed(0)}%`);
        lines.push(`   - 实施难度：${(strategy.implementationDifficulty * 100).toFixed(0)}%`);
        lines.push(`   - 上市时间：${strategy.timeToMarket}`);
        lines.push(`   - 风险等级：${(strategy.riskLevel * 100).toFixed(0)}%`);
      });
      lines.push('');
    }
    
    // Defensive strategies
    if (m5.defensiveStrategies && m5.defensiveStrategies.length > 0) {
      lines.push('**防守型战略**');
      m5.defensiveStrategies.forEach((strategy: any, idx: number) => {
        lines.push(`${idx + 1}. ${strategy.name}`);
        lines.push(`   - 描述：${strategy.description}`);
        lines.push(`   - 预期ROI：${(strategy.expectedROI * 100).toFixed(0)}%`);
        lines.push(`   - 实施难度：${(strategy.implementationDifficulty * 100).toFixed(0)}%`);
        lines.push(`   - 上市时间：${strategy.timeToMarket}`);
        lines.push(`   - 风险等级：${(strategy.riskLevel * 100).toFixed(0)}%`);
      });
      lines.push('');
    }
    
    // Transformation strategies
    if (m5.transformationStrategies && m5.transformationStrategies.length > 0) {
      lines.push('**转型战略**');
      m5.transformationStrategies.forEach((strategy: any, idx: number) => {
        lines.push(`${idx + 1}. ${strategy.name}`);
        lines.push(`   - 描述：${strategy.description}`);
        lines.push(`   - 预期ROI：${(strategy.expectedROI * 100).toFixed(0)}%`);
        lines.push(`   - 实施难度：${(strategy.implementationDifficulty * 100).toFixed(0)}%`);
        lines.push(`   - 上市时间：${strategy.timeToMarket}`);
        lines.push(`   - 风险等级：${(strategy.riskLevel * 100).toFixed(0)}%`);
      });
      lines.push('');
    }

    lines.push('### 推荐战略');
    if (m5.recommendedScenario) {
      lines.push(`**${m5.recommendedScenario.name}**`);
      lines.push(`综合评分：${(m5.recommendedScenario.overallScore * 100).toFixed(0)}%`);
      if (m5.recommendedScenario.pros && m5.recommendedScenario.pros.length > 0) {
        lines.push('优势：');
        m5.recommendedScenario.pros.forEach((pro: string) => {
          lines.push(`- ${pro}`);
        });
      }
      if (m5.recommendedScenario.cons && m5.recommendedScenario.cons.length > 0) {
        lines.push('风险：');
        m5.recommendedScenario.cons.forEach((con: string) => {
          lines.push(`- ${con}`);
        });
      }
    }

    return lines.join('\n');
  }

  /**
   * Generate M6 section
   */
  private generateM6Section(m6: any): string {
    const lines: string[] = [];

    lines.push('### 行动计划');
    if (m6.actionPlan && m6.actionPlan.length > 0) {
      m6.actionPlan.forEach((action: any, idx: number) => {
        lines.push(`**${idx + 1}. ${action.title || action.description}**`);
        lines.push(`- 执行人：${action.owner}`);
        lines.push(`- 时间框架：${action.timeline}`);
        lines.push(`- 预算：${action.budget}`);
        lines.push(`- 优先级：${action.priority}`);
        if (action.dependencies && action.dependencies.length > 0) {
          lines.push(`- 依赖：${action.dependencies.join('、')}`);
        }
        lines.push('');
      });
    }

    lines.push('### 关键绩效指标');
    if (m6.keyPerformanceIndicators && m6.keyPerformanceIndicators.length > 0) {
      m6.keyPerformanceIndicators.forEach((kpi: any) => {
        lines.push(`- **${kpi.name}**`);
        lines.push(`  - 目标值：${kpi.target}`);
        lines.push(`  - 基线：${kpi.baseline}`);
        lines.push(`  - 测量单位：${kpi.unit}`);
        lines.push(`  - 测量频率：${kpi.frequency}`);
        lines.push(`  - 负责人：${kpi.owner}`);
      });
    }

    lines.push('');
    lines.push('### 风险缓解');
    if (m6.riskMitigations && m6.riskMitigations.length > 0) {
      m6.riskMitigations.forEach((risk: any) => {
        lines.push(`- **${risk.risk}**`);
        lines.push(`  - 概率：${(risk.probability * 100).toFixed(0)}%`);
        lines.push(`  - 影响：${(risk.impact * 100).toFixed(0)}%`);
        lines.push(`  - 缓解措施：${risk.mitigationStrategy}`);
        lines.push(`  - 负责人：${risk.owner}`);
      });
    }
    
    // Add milestones if present
    if (m6.milestones && m6.milestones.length > 0) {
      lines.push('');
      lines.push('### 项目里程碑');
      m6.milestones.forEach((milestone: any) => {
        lines.push(`- **${milestone.description}**：${milestone.date}`);
      });
    }
    
    // Add success criteria if present
    if (m6.successCriteria && m6.successCriteria.length > 0) {
      lines.push('');
      lines.push('### 成功标准');
      m6.successCriteria.forEach((criterion: string) => {
        lines.push(`- ${criterion}`);
      });
    }

    return lines.join('\n');
  }

  /**
   * Generate executive summary from M7 synthesis
   */
  private generateExecutiveSummaryFromM7(m7: any): string {
    const lines: string[] = [];
    const summary = m7.executiveSummary;

    if (summary) {
      if (summary.marketOpportunities && summary.marketOpportunities.length > 0) {
        lines.push('**市场机会**');
        summary.marketOpportunities.forEach((opp: string) => {
          lines.push(`- ${opp}`);
        });
        lines.push('');
      }

      if (summary.industryTrends && summary.industryTrends.length > 0) {
        lines.push('**行业趋势**');
        summary.industryTrends.forEach((trend: string) => {
          lines.push(`- ${trend}`);
        });
        lines.push('');
      }

      if (summary.recommendedStrategy) {
        lines.push('**推荐战略**');
        lines.push(`- ${summary.recommendedStrategy}`);
        lines.push('');
      }

      if (summary.keyActions && summary.keyActions.length > 0) {
        lines.push('**关键行动**');
        summary.keyActions.forEach((action: string) => {
          lines.push(`- ${action}`);
        });
        lines.push('');
      }

      if (summary.strategicRationale) {
        lines.push('**战略理由**');
        lines.push(summary.strategicRationale);
      }
    }

    return lines.length > 0 ? lines.join('\n') : '执行摘要正在生成中...';
  }

  /**
   * Generate narrative structure from M8
   */
  private generateNarrativeStructure(m8: any): string {
    const lines: string[] = [];
    const narrative = m8.narrative;

    if (narrative) {
      // Act One
      if (narrative.actOne) {
        lines.push(`### ${narrative.actOne.title}`);
        lines.push('');
        lines.push(`**客户痛点**：${narrative.actOne.customerPain}`);
        lines.push('');
        lines.push(`**市场挑战**：${narrative.actOne.marketChallenge}`);
        lines.push('');
        lines.push(`**价值链罫颈**：${narrative.actOne.valueChainBottleneck}`);
        lines.push('');
        lines.push(`**竞争威胁**：${narrative.actOne.competitiveThreats}`);
        lines.push('');
        lines.push(`汇总：${narrative.actOne.summary}`);
        lines.push('');
      }

      // Act Two
      if (narrative.actTwo) {
        lines.push(`### ${narrative.actTwo.title}`);
        lines.push('');
        lines.push(`**战略比较**：${narrative.actTwo.optionComparison}`);
        lines.push('');
        lines.push(`**推荐理由**：${narrative.actTwo.recommendationRationale}`);
        lines.push('');
        lines.push(`**权衡分析**：${narrative.actTwo.tradeoffAnalysis}`);
        lines.push('');
        lines.push(`汇总：${narrative.actTwo.summary}`);
        lines.push('');
      }

      // Act Three
      if (narrative.actThree) {
        lines.push(`### ${narrative.actThree.title}`);
        lines.push('');
        lines.push(`**阶段时间表**：${narrative.actThree.phaseTimeline}`);
        lines.push('');
        lines.push(`**风险管理**：${narrative.actThree.riskMitigation}`);
        lines.push('');
        lines.push(`**成功指标**：${narrative.actThree.successMetrics}`);
        lines.push('');
        lines.push(`汇总：${narrative.actThree.summary}`);
        lines.push('');
      }

      // Overall narrative and call to action
      if (narrative.overallNarrative) {
        lines.push('### 整体故事线');
        lines.push('');
        lines.push(narrative.overallNarrative);
        lines.push('');
      }

      if (narrative.callToAction) {
        lines.push('### 行动号召');
        lines.push('');
        lines.push(narrative.callToAction);
      }
    }

    return lines.length > 0 ? lines.join('\n') : '故事线正在生成中...';
  }

  /**
   * Generate human feedback section
   */
  private generateHumanFeedbackSection(feedback: any[]): string {
    const lines: string[] = [];

    lines.push('### 人类反馈');
    feedback.forEach((item: any, idx: number) => {
      lines.push(`**反馈 ${idx + 1}**：${item.content}`);
    });

    return lines.join('\n');
  }

  /**
   * Generate markdown from sections
   */
  private generateMarkdown(sections: ReportSection[]): string {
    const lines: string[] = [];

    lines.push('# 战略分析报告');
    lines.push(`生成时间：${new Date().toLocaleString('zh-CN')}`);
    lines.push('');

    // Table of contents
    lines.push('## 目录');
    lines.push('');
    sections.forEach((section, idx) => {
      lines.push(`${idx + 1}. [${section.title}](#)`);
    });
    lines.push('');

    // Content
    sections.forEach((section) => {
      lines.push(`## ${section.title}`);
      if (section.agentId) {
        lines.push(`*来自 ${section.agentId} 智能体 (置信度: ${(section.confidence || 0).toFixed(1)})*`);
      }
      lines.push('');
      lines.push(section.content);
      lines.push('');
    });

    lines.push('---');
    lines.push('');
    lines.push('本报告由战略分析引擎自动生成，基于多智能体协作分析。');

    return lines.join('\n');
  }

  /**
   * Export report to Markdown format
   */
  async exportToMarkdown(report: AnalysisReport): Promise<string> {
    return report.markdown;
  }

  /**
   * Export report to HTML format
   */
  async exportToHTML(report: AnalysisReport): Promise<string> {
    let html = report.markdown;
    
    // Convert markdown headings
    html = html.replace(/^### (.*?)$/gm, '<h3>$1</h3>');
    html = html.replace(/^## (.*?)$/gm, '<h2>$1</h2>');
    html = html.replace(/^# (.*?)$/gm, '<h1>$1</h1>');
    
    // Convert bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Convert italic
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Convert line breaks
    html = html.replace(/\n\n/g, '</p><p>');
    html = html.replace(/\n/g, '<br>');
    
    // Wrap in HTML template
    const htmlTemplate = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${report.title}</title>
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 900px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f5f5f5;
    }
    h1, h2, h3 {
      color: #2c3e50;
      margin-top: 20px;
      margin-bottom: 10px;
    }
    h1 {
      border-bottom: 3px solid #3498db;
      padding-bottom: 10px;
    }
    p {
      margin: 10px 0;
    }
    strong {
      color: #e74c3c;
      font-weight: bold;
    }
    em {
      font-style: italic;
      color: #27ae60;
    }
  </style>
</head>
<body>
  <p>${html}</p>
</body>
</html>`;
    
    return htmlTemplate;
  }
}
