/**
 * BaseAgent - 多智能体系统的基础模板
 * 
 * 所有战略分析智能体（M1-M6）都应继承此类，并实现 execute() 方法。
 * BaseAgent 提供了四大核心能力的接口预留和生命周期管理。
 */

import { MessageBus } from '../services/MessageBus';
import { GlobalMemory } from '../services/GlobalMemory';
import { MultiDimensionalGapDetector } from '../capabilities/MultiDimensionalGapDetector';
import { AutonomousSearchEngine } from '../capabilities/AutonomousSearchEngine';
import { MultiDimensionalAwareness } from '../capabilities/MultiDimensionalAwareness';
import { StructuredDebateProtocol } from '../capabilities/StructuredDebateProtocol';

export interface Task {
  id: string;
  propositionId: number;
  agentId: string;
  taskType: string;
  input: Record<string, any>;
  createdAt: Date;
}

export interface TaskResult {
  taskId: string;
  agentId: string;
  status: 'success' | 'failed';
  output: Record<string, any>;
  executionTime: number;
  logs: AgentLog[];
}

export interface AgentLog {
  capability: 'self_awareness' | 'autonomy' | 'perception' | 'negotiation';
  logType: string;
  message: string;
  metadata?: Record<string, any>;
  timestamp: Date;
}

export abstract class BaseAgent {
  // 基础属性
  protected agentId: string;
  protected agentName: string;
  protected messageBus: MessageBus;
  protected globalMemory: GlobalMemory;

  // 四大核心能力
  protected selfAwareness: MultiDimensionalGapDetector;
  protected autonomy: AutonomousSearchEngine;
  protected perception: MultiDimensionalAwareness;
  protected negotiation: StructuredDebateProtocol;

  // 执行日志
  protected executionLogs: AgentLog[] = [];

  constructor(
    agentId: string,
    agentName: string,
    messageBus: MessageBus,
    globalMemory: GlobalMemory,
  ) {
    this.agentId = agentId;
    this.agentName = agentName;
    this.messageBus = messageBus;
    this.globalMemory = globalMemory;

    // 初始化四大核心能力
    this.selfAwareness = new MultiDimensionalGapDetector(this.agentId, this.globalMemory);
    this.autonomy = new AutonomousSearchEngine(this.agentId, this.globalMemory);
    this.perception = new MultiDimensionalAwareness(this.agentId, this.messageBus, this.globalMemory);
    this.negotiation = new StructuredDebateProtocol(this.agentId, this.messageBus, this.globalMemory);
  }

  /**
   * 初始化智能体
   */
  async initialize(): Promise<void> {
    console.log(`[${this.agentId}] Initializing agent: ${this.agentName}`);
    
    // 订阅消息总线事件
    await this.messageBus.subscribe(`task.assigned.${this.agentId}`, this.onTaskAssigned.bind(this));
    await this.messageBus.subscribe('conflict.detected', this.onConflictDetected.bind(this));
    
    this.addLog('self_awareness', 'initialization', `Agent ${this.agentName} initialized successfully`);
  }

  /**
   * 执行任务（由子类实现）
   */
  abstract executeAnalysis(task: Task): Promise<Record<string, any>>;

  /**
   * 任务执行主流程
   */
  async execute(task: Task): Promise<TaskResult> {
    const startTime = Date.now();
    this.executionLogs = [];

    try {
      this.addLog('self_awareness', 'task_received', `Received task: ${task.id}`);

      // 1. 自知：检测能力缺口
      await this.detectGaps(task);

      // 2. 自驱：根据需要发起自主搜索
      await this.autonomousSearch(task);

      // 3. 感知：感知其他智能体的状态
      await this.perceiveCrossModule(task);

      // 4. 执行分析
      const analysisOutput = await this.executeAnalysis(task);

      // 5. 协商：与其他智能体协商
      const negotiatedOutput = await this.negotiate(task, analysisOutput);

      // 6. 保存结果到全局记忆（包含 agentId 以支持跨智能体感知）
      console.log(`[BaseAgent] ${this.agentId} storing result with key: task_result_${task.id}_${this.agentId}`);
      console.log(`[BaseAgent] ${this.agentId} negotiatedOutput type:`, typeof negotiatedOutput);
      
      await this.globalMemory.setSessionContext(`task_result_${task.id}_${this.agentId}`, negotiatedOutput);
      // 同时保存到任务级别的结果集合
      const taskResults = await this.globalMemory.getSessionContext(`task_results_${task.id}`) || {};
      taskResults[this.agentId] = negotiatedOutput;
      await this.globalMemory.setSessionContext(`task_results_${task.id}`, taskResults);
      
      console.log(`[BaseAgent] ${this.agentId} result stored successfully`);

      const executionTime = Date.now() - startTime;

      return {
        taskId: task.id,
        agentId: this.agentId,
        status: 'success',
        output: negotiatedOutput,
        executionTime,
        logs: this.executionLogs,
      };
    } catch (error) {
      const executionTime = Date.now() - startTime;
      this.addLog('self_awareness', 'error', `Task execution failed: ${error}`);

      return {
        taskId: task.id,
        agentId: this.agentId,
        status: 'failed',
        output: { error: String(error) },
        executionTime,
        logs: this.executionLogs,
      };
    }
  }

  /**
   * 自知：检测能力缺口
   */
  protected async detectGaps(task: Task): Promise<void> {
    try {
      const gaps = await this.selfAwareness.detectGaps(task);
      this.addLog('self_awareness', 'gap_detection', `Detected ${gaps.length} gaps`, { gaps });
    } catch (error) {
      this.addLog('self_awareness', 'gap_detection_error', `Gap detection failed: ${error}`);
    }
  }

  /**
   * 自驱：自主搜索与数据获取
   */
  protected async autonomousSearch(task: Task): Promise<void> {
    try {
      const searchResults = await this.autonomy.search(task);
      this.addLog('autonomy', 'search_completed', `Found ${searchResults.length} results`, { resultCount: searchResults.length });
    } catch (error) {
      this.addLog('autonomy', 'search_error', `Autonomous search failed: ${error}`);
    }
  }

  /**
   * 感知：跨模块感知
   */
  protected async perceiveCrossModule(task: Task): Promise<void> {
    try {
      const insights = await this.perception.perceive(task);
      this.addLog('perception', 'cross_awareness', `Perceived ${insights.length} cross-module insights`, { insightCount: insights.length });
    } catch (error) {
      this.addLog('perception', 'perception_error', `Cross-module perception failed: ${error}`);
    }
  }

  /**
   * 协商：与其他智能体协商
   */
  protected async negotiate(task: Task, output: Record<string, any>): Promise<Record<string, any>> {
    try {
      const negotiatedOutput = await this.negotiation.negotiate(task, output);
      this.addLog('negotiation', 'negotiation_completed', 'Negotiation completed successfully');
      return negotiatedOutput;
    } catch (error) {
      this.addLog('negotiation', 'negotiation_error', `Negotiation failed: ${error}`);
      return output; // 协商失败时返回原始输出
    }
  }

  /**
   * 终止智能体
   */
  async finalize(): Promise<void> {
    console.log(`[${this.agentId}] Finalizing agent: ${this.agentName}`);
    this.addLog('self_awareness', 'finalization', `Agent ${this.agentName} finalized`);
    
    // 取消订阅
    await this.messageBus.unsubscribe(`task.assigned.${this.agentId}`, this.onTaskAssigned.bind(this));
  }

  /**
   * 消息处理：任务分配
   */
  protected async onTaskAssigned(message: any): Promise<void> {
    console.log(`[${this.agentId}] Task assigned:`, message.payload);
    // 由子类或编排器处理
  }

  /**
   * 消息处理：冲突检测
   */
  protected async onConflictDetected(message: any): Promise<void> {
    console.log(`[${this.agentId}] Conflict detected:`, message.payload);
    this.addLog('perception', 'conflict_detected', 'Conflict detected in system', message.payload);
  }

  /**
   * 添加执行日志
   */
  protected addLog(
    capability: 'self_awareness' | 'autonomy' | 'perception' | 'negotiation',
    logType: string,
    message: string,
    metadata?: Record<string, any>,
  ): void {
    this.executionLogs.push({
      capability,
      logType,
      message,
      metadata,
      timestamp: new Date(),
    });
  }

  /**
   * 获取智能体信息
   */
  getInfo() {
    return {
      agentId: this.agentId,
      agentName: this.agentName,
    };
  }
}
