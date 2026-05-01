/**
 * Report Generation tRPC Router
 * 
 * Provides API endpoints for generating and exporting analysis reports
 */

import { router, protectedProcedure } from '../_core/trpc';
import { z } from 'zod';
import { ReportGenerator } from '../services/ReportGenerator';
import { getGlobalMemory } from '../services/GlobalMemory';
import { getAnalysisOrchestrator } from '../services/AnalysisOrchestrator';

const reportGenerator = new ReportGenerator();
const globalMemory = getGlobalMemory();

export const reportRouter = router({
  /**
   * Execute analysis and generate report
   */
  executeAnalysis: protectedProcedure
    .input(
      z.object({
        taskId: z.string(),
        strategicQuestion: z.string(),
        industry: z.string().optional(),
        competitors: z.array(z.string()).optional(),
        geographies: z.array(z.string()).optional(),
        timeRange: z.string().optional(),
        context: z.record(z.any()).optional(),
      })
    )
    .mutation(async ({ input }) => {
      console.log(`[ReportRouter] Executing analysis for task: ${input.taskId}`);
      const orchestrator = getAnalysisOrchestrator();
      
      const analysisResult = await orchestrator.executeAnalysis({
        taskId: input.taskId,
        strategicQuestion: input.strategicQuestion,
        industry: input.industry,
        competitors: input.competitors,
        geographies: input.geographies,
        timeRange: input.timeRange,
        context: input.context,
      });
      
      console.log(`[ReportRouter] Analysis completed with status: ${analysisResult.status}`);
      return analysisResult;
    }),

  /**
   * Generate comprehensive analysis report
   */
  generateReport: protectedProcedure
    .input(
      z.object({
        taskId: z.string(),
        m1Analysis: z.any().optional(),
        m2Analysis: z.any().optional(),
        m3Analysis: z.any().optional(),
        m4Analysis: z.any().optional(),
        m5Analysis: z.any().optional(),
        m6Analysis: z.any().optional(),
        humanFeedback: z.array(z.any()).optional(),
      })
    )
    .mutation(async ({ input }) => {
      // Fetch analysis results from GlobalMemory if not provided
      console.log(`[ReportRouter] Generating report for task: ${input.taskId}`);
      
      let m1 = input.m1Analysis || await globalMemory.getSessionContext(`task_result_${input.taskId}_M1`);
      let m2 = input.m2Analysis || await globalMemory.getSessionContext(`task_result_${input.taskId}_M2`);
      let m3 = input.m3Analysis || await globalMemory.getSessionContext(`task_result_${input.taskId}_M3`);
      let m4 = input.m4Analysis || await globalMemory.getSessionContext(`task_result_${input.taskId}_M4`);
      let m5 = input.m5Analysis || await globalMemory.getSessionContext(`task_result_${input.taskId}_M5`);
      let m6 = input.m6Analysis || await globalMemory.getSessionContext(`task_result_${input.taskId}_M6`);
      
      console.log(`[ReportRouter] Retrieved data - M1: ${m1 ? 'yes' : 'no'}, M2: ${m2 ? 'yes' : 'no'}, M3: ${m3 ? 'yes' : 'no'}, M4: ${m4 ? 'yes' : 'no'}, M5: ${m5 ? 'yes' : 'no'}, M6: ${m6 ? 'yes' : 'no'}`);

      const report = await reportGenerator.generateReport(
        input.taskId,
        m1,
        m2,
        m3,
        m4,
        m5,
        m6,
        input.humanFeedback
      );
      return report;
    }),

  /**
   * Export report to Markdown
   */
  exportMarkdown: protectedProcedure
    .input(
      z.object({
        reportId: z.string(),
        markdown: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return {
        id: input.reportId,
        format: 'markdown',
        content: input.markdown,
        filename: `report_${input.reportId}.md`,
      };
    }),

  /**
   * Export report to HTML
   */
  exportHTML: protectedProcedure
    .input(
      z.object({
        reportId: z.string(),
        markdown: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return {
        id: input.reportId,
        format: 'html',
        content: input.markdown,
        filename: `report_${input.reportId}.html`,
      };
    }),



  /**
   * Share report
   */
  shareReport: protectedProcedure
    .input(
      z.object({
        reportId: z.string(),
        shareWith: z.array(z.string()),
        expiresIn: z.number().optional(), // seconds
      })
    )
    .mutation(async ({ input }) => {
      const shareToken = `share_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const expiresAt = input.expiresIn
        ? Date.now() + input.expiresIn * 1000
        : Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days default

      return {
        shareToken,
        reportId: input.reportId,
        sharedWith: input.shareWith,
        expiresAt,
        shareUrl: `/reports/shared/${shareToken}`,
      };
    }),

  /**
   * Get report history
   */
  getReportHistory: protectedProcedure
    .input(
      z.object({
        taskId: z.string().optional(),
        limit: z.number().optional(),
      })
    )
    .query(async ({ input }) => {
      // In production, fetch from database
      return {
        reports: [
          {
            id: 'report_1',
            taskId: input.taskId || 'task_1',
            title: '战略分析报告 - 2026-04-30',
            generatedAt: Date.now(),
            summary: '基于多智能体分析的战略建议...',
          },
        ],
        total: 1,
      };
    }),

  /**
   * Archive report
   */
  archiveReport: protectedProcedure
    .input(
      z.object({
        reportId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return {
        success: true,
        reportId: input.reportId,
        archivedAt: Date.now(),
      };
    }),
});
