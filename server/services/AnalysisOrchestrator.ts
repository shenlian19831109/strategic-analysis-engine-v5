/**
 * Analysis Orchestrator
 * 
 * Coordinates execution of all M1-M6 analysis agents in sequence
 * Stores results in GlobalMemory and provides comprehensive analysis output
 */

import { MessageBus } from './MessageBus';
import { GlobalMemory, getGlobalMemory } from './GlobalMemory';
import { M1Agent } from '../agents/M1Agent';
import { M2Agent } from '../agents/M2Agent';
import { M3Agent } from '../agents/M3Agent';
import { M4Agent } from '../agents/M4Agent';
import { M5Agent } from '../agents/M5Agent';
import { M6Agent } from '../agents/M6Agent';
import { M7Agent } from '../agents/M7Agent';
import { M8Agent } from '../agents/M8Agent';

interface AnalysisInput {
  taskId: string;
  strategicQuestion: string;
  industry?: string;
  competitors?: string[];
  geographies?: string[];
  timeRange?: string;
  context?: Record<string, any>;
}

interface AnalysisResult {
  taskId: string;
  status: 'success' | 'partial' | 'failed';
  results: {
    m1?: any;
    m2?: any;
    m3?: any;
    m4?: any;
    m5?: any;
    m6?: any;
    m7?: any;
    m8?: any;
  };
  errors: Record<string, string>;
  executionTime: number;
  timestamp: number;
}

export class AnalysisOrchestrator {
  private messageBus: MessageBus;
  private globalMemory: GlobalMemory;
  private m1Agent: M1Agent;
  private m2Agent: M2Agent;
  private m3Agent: M3Agent;
  private m4Agent: M4Agent;
  private m5Agent: M5Agent;
  private m6Agent: M6Agent;
  private m7Agent: M7Agent;
  private m8Agent: M8Agent;

  constructor() {
    this.messageBus = new MessageBus();
    this.globalMemory = getGlobalMemory();
    this.m1Agent = new M1Agent(this.messageBus, this.globalMemory);
    this.m2Agent = new M2Agent(this.messageBus, this.globalMemory);
    this.m3Agent = new M3Agent(this.messageBus, this.globalMemory);
    this.m4Agent = new M4Agent(this.messageBus, this.globalMemory);
    this.m5Agent = new M5Agent(this.messageBus, this.globalMemory);
    this.m6Agent = new M6Agent(this.messageBus, this.globalMemory);
    this.m7Agent = new M7Agent(this.messageBus, this.globalMemory);
    this.m8Agent = new M8Agent(this.messageBus, this.globalMemory);
  }

  /**
   * Execute complete analysis workflow
   */
  async executeAnalysis(input: AnalysisInput): Promise<AnalysisResult> {
    const startTime = Date.now();
    const results: AnalysisResult['results'] = {};
    const errors: Record<string, string> = {};
    let status: 'success' | 'partial' | 'failed' = 'success';

    console.log(`[AnalysisOrchestrator] Starting analysis for task: ${input.taskId}`);
    console.log(`[AnalysisOrchestrator] Strategic question: ${input.strategicQuestion}`);

    // Create task object for agents
    const task = {
      id: input.taskId,
      type: 'analysis',
      input,
    };

    try {
      // M1: Market & Customer Insights
      console.log(`[AnalysisOrchestrator] Executing M1 Agent...`);
      try {
        const m1Result = await this.m1Agent.executeAnalysis(task);
        results.m1 = m1Result;
        await this.globalMemory.setSessionContext(`task_result_${input.taskId}_M1`, m1Result);
        console.log(`[AnalysisOrchestrator] M1 completed successfully`);
      } catch (error) {
        errors.M1 = `M1 execution failed: ${error}`;
        console.error(`[AnalysisOrchestrator] M1 error:`, error);
        status = 'partial';
      }

      // M2: Macro Environment & Industry Trends
      console.log(`[AnalysisOrchestrator] Executing M2 Agent...`);
      try {
        const m2Result = await this.m2Agent.executeAnalysis(task);
        results.m2 = m2Result;
        await this.globalMemory.setSessionContext(`task_result_${input.taskId}_M2`, m2Result);
        console.log(`[AnalysisOrchestrator] M2 completed successfully`);
      } catch (error) {
        errors.M2 = `M2 execution failed: ${error}`;
        console.error(`[AnalysisOrchestrator] M2 error:`, error);
        status = 'partial';
      }

      // M3: Value Chain Analysis
      console.log(`[AnalysisOrchestrator] Executing M3 Agent...`);
      try {
        const m3Result = await this.m3Agent.executeAnalysis(task);
        results.m3 = m3Result;
        await this.globalMemory.setSessionContext(`task_result_${input.taskId}_M3`, m3Result);
        console.log(`[AnalysisOrchestrator] M3 completed successfully`);
      } catch (error) {
        errors.M3 = `M3 execution failed: ${error}`;
        console.error(`[AnalysisOrchestrator] M3 error:`, error);
        status = 'partial';
      }

      // M4: Competitive Analysis
      console.log(`[AnalysisOrchestrator] Executing M4 Agent...`);
      try {
        const m4Result = await this.m4Agent.executeAnalysis(task);
        results.m4 = m4Result;
        await this.globalMemory.setSessionContext(`task_result_${input.taskId}_M4`, m4Result);
        console.log(`[AnalysisOrchestrator] M4 completed successfully`);
      } catch (error) {
        errors.M4 = `M4 execution failed: ${error}`;
        console.error(`[AnalysisOrchestrator] M4 error:`, error);
        status = 'partial';
      }

      // M5: Strategic Choices
      console.log(`[AnalysisOrchestrator] Executing M5 Agent...`);
      try {
        const m5Result = await this.m5Agent.executeAnalysis(task);
        results.m5 = m5Result;
        await this.globalMemory.setSessionContext(`task_result_${input.taskId}_M5`, m5Result);
        console.log(`[AnalysisOrchestrator] M5 completed successfully`);
      } catch (error) {
        errors.M5 = `M5 execution failed: ${error}`;
        console.error(`[AnalysisOrchestrator] M5 error:`, error);
        status = 'partial';
      }

      // M6: Strategic Implementation & Execution Plan
      console.log(`[AnalysisOrchestrator] Executing M6 Agent...`);
      try {
        const m6Result = await this.m6Agent.executeAnalysis(task);
        results.m6 = m6Result;
        await this.globalMemory.setSessionContext(`task_result_${input.taskId}_M6`, m6Result);
        console.log(`[AnalysisOrchestrator] M6 completed successfully`);
      } catch (error) {
        errors.M6 = `M6 execution failed: ${error}`;
        console.error(`[AnalysisOrchestrator] M6 error:`, error);
        status = 'partial';
      }

      // M7: Synthesis Analysis (optional, requires M1-M6 results)
      if (Object.keys(results).length > 0) {
        console.log(`[AnalysisOrchestrator] Executing M7 Agent...`);
        try {
          const m7Result = await this.m7Agent.executeAnalysis(task);
          results.m7 = m7Result;
          await this.globalMemory.setSessionContext(`task_result_${input.taskId}_M7`, m7Result);
          console.log(`[AnalysisOrchestrator] M7 completed successfully`);
        } catch (error) {
          errors.M7 = `M7 execution failed: ${error}`;
          console.error(`[AnalysisOrchestrator] M7 error:`, error);
          // M7 failure doesn't affect overall status as it's optional
        }
      }

      // M8: Narrative Weaving (optional, requires M1-M6 results)
      if (Object.keys(results).length > 0) {
        console.log(`[AnalysisOrchestrator] Executing M8 Agent...`);
        try {
          const m8Result = await this.m8Agent.executeAnalysis(task);
          results.m8 = m8Result;
          await this.globalMemory.setSessionContext(`task_result_${input.taskId}_M8`, m8Result);
          console.log(`[AnalysisOrchestrator] M8 completed successfully`);
        } catch (error) {
          errors.M8 = `M8 execution failed: ${error}`;
          console.error(`[AnalysisOrchestrator] M8 error:`, error);
          // M8 failure doesn't affect overall status as it's optional
        }
      }

      // Check if all core agents failed
      if (Object.keys(results).length === 0) {
        status = 'failed';
        console.error(`[AnalysisOrchestrator] All agents failed`);
      }
    } catch (error) {
      console.error(`[AnalysisOrchestrator] Orchestration error:`, error);
      status = 'failed';
    }

    const executionTime = Date.now() - startTime;
    console.log(`[AnalysisOrchestrator] Analysis completed in ${executionTime}ms with status: ${status}`);

    return {
      taskId: input.taskId,
      status,
      results,
      errors,
      executionTime,
      timestamp: Date.now(),
    };
  }

  /**
   * Get analysis results from GlobalMemory
   */
  async getResults(taskId: string) {
    return {
      m1: await this.globalMemory.getSessionContext(`task_result_${taskId}_M1`),
      m2: await this.globalMemory.getSessionContext(`task_result_${taskId}_M2`),
      m3: await this.globalMemory.getSessionContext(`task_result_${taskId}_M3`),
      m4: await this.globalMemory.getSessionContext(`task_result_${taskId}_M4`),
      m5: await this.globalMemory.getSessionContext(`task_result_${taskId}_M5`),
      m6: await this.globalMemory.getSessionContext(`task_result_${taskId}_M6`),
      m7: await this.globalMemory.getSessionContext(`task_result_${taskId}_M7`),
      m8: await this.globalMemory.getSessionContext(`task_result_${taskId}_M8`),
    };
  }
}

// Singleton instance
let orchestratorInstance: AnalysisOrchestrator | null = null;

export function getAnalysisOrchestrator(): AnalysisOrchestrator {
  if (!orchestratorInstance) {
    orchestratorInstance = new AnalysisOrchestrator();
  }
  return orchestratorInstance;
}
