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

    // Executive Summary
    sections.push({
      title: '执行摘要',
      content: this.generateExecutiveSummary(m1Analysis, m2Analysis, m5Analysis, m6Analysis),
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

    const report: AnalysisReport = {
      id: reportId,
      taskId,
      title: '战略分析报告',
      summary: this.generateExecutiveSummary(m1Analysis, m2Analysis, m5Analysis, m6Analysis),
      generatedAt: Date.now(),
      markdown,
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
    if (m2.pestel) {
      Object.entries(m2.pestel).forEach(([key, value]: [string, any]) => {
        const labels: Record<string, string> = {
          political: '政治',
          economic: '经济',
          social: '社会',
          technological: '技术',
          environmental: '环保',
          legal: '法律',
        };
        lines.push(`- **${labels[key] || key}**：${value}`);
      });
    }

    lines.push('');
    lines.push('### 波特五力分析');
    if (m2.porterForces) {
      lines.push(`- **供应商议价能力**：${m2.porterForces.supplierPower || '待分析'}`);
      lines.push(`- **买方议价能力**：${m2.porterForces.buyerPower || '待分析'}`);
      lines.push(`- **新进入者威胁**：${m2.porterForces.newEntrants || '待分析'}`);
      lines.push(`- **替代品威胁**：${m2.porterForces.substitutes || '待分析'}`);
      lines.push(`- **竞争对手竞争**：${m2.porterForces.rivalry || '待分析'}`);
    }

    lines.push('');
    lines.push('### 行业趋势');
    if (m2.trends) {
      m2.trends.forEach((trend: string, idx: number) => {
        lines.push(`${idx + 1}. ${trend}`);
      });
    }

    return lines.join('\n');
  }

  /**
   * Generate M3 section
   */
  private generateM3Section(m3: any): string {
    const lines: string[] = [];

    lines.push('### 价值链分析');
    if (m3.valueChain) {
      Object.entries(m3.valueChain).forEach(([key, value]: [string, any]) => {
        lines.push(`- **${key}**：${value}`);
      });
    }

    lines.push('');
    lines.push('### 内部能力评估');
    if (m3.capabilities) {
      m3.capabilities.forEach((cap: any) => {
        lines.push(`- ${cap.name}：${cap.level}`);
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
    if (m4.competitors) {
      m4.competitors.forEach((comp: any, idx: number) => {
        lines.push(`**${idx + 1}. ${comp.name}**`);
        lines.push(`- 优势：${comp.strengths?.join('、') || '待分析'}`);
        lines.push(`- 劣势：${comp.weaknesses?.join('、') || '待分析'}`);
      });
    }

    lines.push('');
    lines.push('### 竞争地位');
    if (m4.competitivePosition) {
      lines.push(`- **市场份额**：${m4.competitivePosition.marketShare || '待分析'}`);
      lines.push(`- **差异化**：${m4.competitivePosition.differentiation || '待分析'}`);
    }

    return lines.join('\n');
  }

  /**
   * Generate M5 section
   */
  private generateM5Section(m5: any): string {
    const lines: string[] = [];

    lines.push('### 战略选项');
    if (m5.strategies) {
      m5.strategies.forEach((strategy: any, idx: number) => {
        lines.push(`**${idx + 1}. ${strategy.name}**`);
        lines.push(`- 描述：${strategy.description}`);
        lines.push(`- 优势：${strategy.pros?.join('、') || '待分析'}`);
        lines.push(`- 风险：${strategy.risks?.join('、') || '待分析'}`);
        if (strategy.expectedBenefit) {
          lines.push(`- 预期效益：${strategy.expectedBenefit}`);
        }
      });
    }

    lines.push('');
    lines.push('### 推荐战略');
    if (m5.recommendedStrategy) {
      lines.push(`**${m5.recommendedStrategy.name}**`);
      lines.push(`${m5.recommendedStrategy.rationale}`);
    }

    return lines.join('\n');
  }

  /**
   * Generate M6 section
   */
  private generateM6Section(m6: any): string {
    const lines: string[] = [];

    lines.push('### 实施路线图');
    if (m6.phases) {
      m6.phases.forEach((phase: any, idx: number) => {
        lines.push(`**第${idx + 1}阶段：${phase.name}**`);
        lines.push(`- 时间：${phase.duration || phase.timeline || 'undefined'}`);
        lines.push(`- 关键行动：${phase.actions?.join('、') || '待定'}`);
        lines.push(`- 成功指标：${phase.metrics?.join('、') || '待定'}`);
      });
    }

    lines.push('');
    lines.push('### 关键风险与缓解');
    if (m6.risks) {
      m6.risks.forEach((risk: any) => {
        lines.push(`- **${risk.name}**：${risk.mitigation}`);
      });
    }
    
    // Add critical factors if present
    if (m6.criticalFactors && m6.criticalFactors.length > 0) {
      lines.push('');
      lines.push('### 关键成功因素');
      m6.criticalFactors.forEach((factor: string) => {
        lines.push(`- ${factor}`);
      });
    }

    return lines.join('\n');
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
