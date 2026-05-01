/**
 * Report Generation tRPC Router
 * 
 * Provides API endpoints for generating and exporting analysis reports
 */

import { router, protectedProcedure } from '../_core/trpc';
import { z } from 'zod';
import { ReportGenerator } from '../services/ReportGenerator';
import { UnifiedAnalysisService } from '../services/UnifiedAnalysisService';
import { DeepSeekProvider } from '../_core/deepseek';

const reportGenerator = new ReportGenerator();
const deepseekProvider = new DeepSeekProvider();
const unifiedAnalysisService = new UnifiedAnalysisService(deepseekProvider);

export const reportRouter = router({
  /**
   * Execute unified analysis using DeepSeek
   */
  executeAnalysis: protectedProcedure
    .input(
      z.object({
        taskId: z.string(),
        strategicQuestion: z.string(),
        industry: z.string().optional(),
        competitors: z.array(z.string()).optional(),
        companyBackground: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      console.log(`[ReportRouter] Executing unified analysis for task: ${input.taskId}`);
      
      try {
        const analysisResult = await unifiedAnalysisService.analyzeStrategy({
          strategicQuestion: input.strategicQuestion,
          industry: input.industry || "Technology",
          competitors: input.competitors || [],
          companyBackground: input.companyBackground,
        });
        
        console.log(`[ReportRouter] Analysis completed successfully`);
        return {
          status: "success",
          data: analysisResult,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error("[ReportRouter] Analysis failed:", error);
        return {
          status: "error",
          error: error instanceof Error ? error.message : "Unknown error",
          timestamp: new Date().toISOString(),
        };
      }
    }),

  /**
   * Generate comprehensive analysis report
   */
  generateReport: protectedProcedure
    .input(
      z.object({
        taskId: z.string(),
        strategicQuestion: z.string(),
        industry: z.string().optional(),
        competitors: z.array(z.string()).optional(),
        companyBackground: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      console.log(`[ReportRouter] Generating report for task: ${input.taskId}`);
      
      try {
        // Execute unified analysis
        const analysisResult = await unifiedAnalysisService.analyzeStrategy({
          strategicQuestion: input.strategicQuestion,
          industry: input.industry || "Technology",
          competitors: input.competitors || [],
          companyBackground: input.companyBackground,
        });

        // Generate report with analysis results
        const report = await reportGenerator.generateReport(
          input.taskId,
          analysisResult.m1,
          analysisResult.m2,
          analysisResult.m3,
          analysisResult.m4,
          analysisResult.m5,
          analysisResult.m6,
          undefined, // m7
          undefined  // m8
        );

        console.log(`[ReportRouter] Report generated successfully`);
        return {
          status: "success",
          report,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error("[ReportRouter] Report generation failed:", error);
        return {
          status: "error",
          error: error instanceof Error ? error.message : "Unknown error",
          timestamp: new Date().toISOString(),
        };
      }
    }),

  /**
   * Get analysis history
   */
  getHistory: protectedProcedure
    .query(async () => {
      return {
        status: "success",
        history: [],
      };
    }),
});
