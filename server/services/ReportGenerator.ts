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
    }

    // Macro Environment & Industry Trends (M2)
    if (m2Analysis) {
      sections.push({
        title: '宏观环境与行业趋势',
        content: this.generateM2Section(m2Analysis),
        agentId: 'M2',
        confidence: m2Analysis.confidence || 0.8,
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
    }

    // Competitive Analysis (M4)
    if (m4Analysis) {
      sections.push({
        title: '竞争分析',
        content: this.generateM4Section(m4Analysis),
        agentId: 'M4',
        confidence: m4Analysis.confidence || 0.8,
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
    }

    // Implementation Roadmap (M6)
    if (m6Analysis) {
      sections.push({
        title: '实施路线图',
        content: this.generateM6Section(m6Analysis),
        agentId: 'M6',
        confidence: m6Analysis.confidence || 0.8,
      });
    }

    // Human Feedback & Arbitration
    if (humanFeedback && humanFeedback.length > 0) {
      sections.push({
        title: '人类反馈与仲裁',
        content: this.generateFeedbackSection(humanFeedback),
      });
    }

    // Risk Assessment
    sections.push({
      title: '风险评估',
      content: this.generateRiskSection(m2Analysis, m4Analysis),
    });

    // Recommendations
    sections.push({
      title: '建议与行动计划',
      content: this.generateRecommendations(m5Analysis, m6Analysis),
    });

    // Generate Markdown
    const markdown = this.generateMarkdown(sections);
    const summary = this.extractSummary(markdown);

    return {
      id: reportId,
      taskId,
      title: `战略分析报告 - ${new Date().toLocaleDateString('zh-CN')}`,
      summary,
      generatedAt: Date.now(),
      markdown,
      sections,
    };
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

    lines.push('### 价值链组成');
    if (m3.valueChain) {
      m3.valueChain.forEach((activity: any, idx: number) => {
        lines.push(`${idx + 1}. **${activity.name}**：${activity.description || ''}`);
      });
    }

    lines.push('');
    lines.push('### 内部能力评估');
    if (m3.capabilities) {
      lines.push('| 能力 | 评分 | 说明 |');
      lines.push('|------|------|------|');
      m3.capabilities.forEach((cap: any) => {
        const score = Math.round((cap.score || 0) * 100);
        lines.push(`| ${cap.name} | ${score}% | ${cap.description || ''} |`);
      });
    }

    lines.push('');
    lines.push('### 竞争优势');
    if (m3.advantages) {
      m3.advantages.forEach((adv: string, idx: number) => {
        lines.push(`${idx + 1}. ${adv}`);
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
      m4.competitors.forEach((comp: any) => {
        lines.push(`#### ${comp.name}`);
        lines.push(`- **市场份额**：${comp.marketShare || '待分析'}`);
        lines.push(`- **优势**：${comp.strengths?.join('、') || '待分析'}`);
        lines.push(`- **劣势**：${comp.weaknesses?.join('、') || '待分析'}`);
        lines.push('');
      });
    }

    lines.push('### 竞争地位');
    if (m4.positioning) {
      lines.push(`- **当前位置**：${m4.positioning.current || '待分析'}`);
      lines.push(`- **目标位置**：${m4.positioning.target || '待分析'}`);
      lines.push(`- **差距分析**：${m4.positioning.gap || '待分析'}`);
    }

    return lines.join('\n');
  }

  /**
   * Generate M5 section
   */
  private generateM5Section(m5: any): string {
    const lines: string[] = [];

    lines.push('### 战略选择');
    if (m5.strategies) {
      m5.strategies.forEach((strategy: any, idx: number) => {
        lines.push(`#### 战略 ${idx + 1}：${strategy.name}`);
        lines.push(`**描述**：${strategy.description || ''}`);
        lines.push(`**预期收益**：${strategy.expectedBenefit || '待分析'}`);
        lines.push(`**所需资源**：${strategy.requiredResources?.join('、') || '待分析'}`);
        lines.push(`**风险**：${strategy.risks?.join('、') || '待分析'}`);
        lines.push('');
      });
    }

    lines.push('### 战略评估');
    if (m5.evaluation) {
      lines.push('| 维度 | 评分 |');
      lines.push('|------|------|');
      Object.entries(m5.evaluation).forEach(([key, value]: [string, any]) => {
        lines.push(`| ${key} | ${value} |`);
      });
    }

    return lines.join('\n');
  }

  /**
   * Generate M6 section
   */
  private generateM6Section(m6: any): string {
    const lines: string[] = [];

    lines.push('### 实施阶段');
    if (m6.phases) {
      m6.phases.forEach((phase: any, idx: number) => {
        lines.push(`#### 第 ${idx + 1} 阶段：${phase.name}`);
        lines.push(`**时间**：${phase.duration || '待定'}`);
        lines.push(`**关键行动**：${phase.actions?.join('、') || '待定'}`);
        lines.push(`**成功指标**：${phase.metrics?.join('、') || '待定'}`);
        lines.push('');
      });
    }

    lines.push('### 关键成功因素');
    if (m6.criticalFactors) {
      m6.criticalFactors.forEach((factor: string, idx: number) => {
        lines.push(`${idx + 1}. ${factor}`);
      });
    }

    return lines.join('\n');
  }

  /**
   * Generate feedback section
   */
  private generateFeedbackSection(feedback: any[]): string {
    const lines: string[] = [];

    lines.push('### 反馈汇总');
    lines.push(`- **总反馈数**：${feedback.length}`);
    lines.push(`- **平均评分**：${(feedback.reduce((sum, f) => sum + (f.rating || 0), 0) / feedback.length).toFixed(1)}`);

    lines.push('');
    lines.push('### 关键反馈');
    feedback.slice(0, 5).forEach((f, idx) => {
      lines.push(`${idx + 1}. ${f.comments || '无备注'}`);
    });

    return lines.join('\n');
  }

  /**
   * Generate risk section
   */
  private generateRiskSection(m2: any, m4: any): string {
    const lines: string[] = [];

    lines.push('### 外部风险');
    if (m2?.risks) {
      m2.risks.forEach((risk: string, idx: number) => {
        lines.push(`${idx + 1}. ${risk}`);
      });
    }

    lines.push('');
    lines.push('### 竞争风险');
    if (m4?.risks) {
      m4.risks.forEach((risk: string, idx: number) => {
        lines.push(`${idx + 1}. ${risk}`);
      });
    }

    lines.push('');
    lines.push('### 风险缓解策略');
    lines.push('- 定期监测市场变化');
    lines.push('- 建立应急预案');
    lines.push('- 保持战略灵活性');

    return lines.join('\n');
  }

  /**
   * Generate recommendations
   */
  private generateRecommendations(m5: any, m6: any): string {
    const lines: string[] = [];

    lines.push('### 优先行动');
    if (m6?.phases?.[0]) {
      const phase = m6.phases[0];
      lines.push(`1. **立即启动**：${phase.name}`);
      if (phase.actions) {
        phase.actions.forEach((action: string) => {
          lines.push(`   - ${action}`);
        });
      }
    }

    lines.push('');
    lines.push('### 成功指标');
    lines.push('- 市场份额增长');
    lines.push('- 客户满意度提升');
    lines.push('- 内部能力提升');
    lines.push('- 财务表现改善');

    return lines.join('\n');
  }

  /**
   * Generate Markdown document
   */
  private generateMarkdown(sections: ReportSection[]): string {
    const lines: string[] = [];

    lines.push('# 战略分析报告');
    lines.push('');
    lines.push(`生成时间：${new Date().toLocaleString('zh-CN')}`);
    lines.push('');

    // Table of Contents
    lines.push('## 目录');
    sections.forEach((section, idx) => {
      lines.push(`${idx + 1}. [${section.title}](#${this.slugify(section.title)})`);
    });
    lines.push('');

    // Sections
    sections.forEach((section) => {
      lines.push(`## ${section.title}`);
      if (section.agentId) {
        lines.push(`*由 ${section.agentId} 智能体生成 (置信度: ${((section.confidence || 0) * 100).toFixed(0)}%)*`);
        lines.push('');
      }
      lines.push(section.content);
      lines.push('');
    });

    // Footer
    lines.push('---');
    lines.push('');
    lines.push('*本报告由战略分析引擎自动生成，基于多智能体协作分析。*');

    return lines.join('\n');
  }

  /**
   * Extract summary from markdown
   */
  private extractSummary(markdown: string): string {
    const lines = markdown.split('\n');
    const summaryStart = lines.findIndex(l => l.includes('执行摘要'));
    if (summaryStart === -1) return '分析报告已生成';

    const summaryLines = [];
    for (let i = summaryStart + 1; i < lines.length && summaryLines.length < 5; i++) {
      const line = lines[i].trim();
      if (line && !line.startsWith('#')) {
        summaryLines.push(line);
      }
    }

    return summaryLines.join(' ').substring(0, 200);
  }

  /**
   * Convert to slug
   */
  private slugify(text: string): string {
    return text
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]/g, '');
  }

  /**
   * Export report to file
   */
  async exportToMarkdown(report: AnalysisReport): Promise<string> {
    return report.markdown;
  }

  /**
   * Export report to HTML
   */
  async exportToHTML(report: AnalysisReport): Promise<string> {
    // Simple markdown to HTML conversion
    let html = report.markdown
      .replace(/^# (.*?)$/gm, '<h1>$1</h1>')
      .replace(/^## (.*?)$/gm, '<h2>$1</h2>')
      .replace(/^### (.*?)$/gm, '<h3>$1</h3>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br>');

    html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${report.title}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
    h1 { color: #333; border-bottom: 2px solid #007bff; }
    h2 { color: #555; margin-top: 20px; }
    table { border-collapse: collapse; width: 100%; margin: 10px 0; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background-color: #f2f2f2; }
  </style>
</head>
<body>
  <p>${html}</p>
</body>
</html>`;

    return html;
  }
}
