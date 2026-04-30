/**
 * StructuredDebateProtocol - 协商能力
 * 
 * 当多个智能体观点冲突时，发起结构化辩论，通过投票达成共识
 */

import { MessageBus } from '../services/MessageBus';
import { GlobalMemory } from '../services/GlobalMemory';

export interface Proposal {
  id: string;
  content: string;
  proposer: string;
  supportingAgents: string[];
  opposingAgents: string[];
}

export interface DebateResult {
  proposalId: string;
  status: 'approved' | 'rejected' | 'pending';
  supportVotes: number;
  opposingVotes: number;
  consensus: string;
}

export class StructuredDebateProtocol {
  private agentId: string;
  private messageBus: MessageBus;
  private globalMemory: GlobalMemory;

  constructor(agentId: string, messageBus: MessageBus, globalMemory: GlobalMemory) {
    this.agentId = agentId;
    this.messageBus = messageBus;
    this.globalMemory = globalMemory;
  }

  /**
   * 发起辩论
   */
  async debate(proposal: Proposal): Promise<DebateResult> {
    console.log(`[${this.agentId}] Initiating debate on proposal: ${proposal.id}`);

    // 1. 论证阶段
    const arguments_result = await this.argumentationPhase(proposal);
    console.log(`[${this.agentId}] Argumentation phase completed`);

    // 2. 质询阶段
    const questioning_result = await this.questioningPhase(proposal);
    console.log(`[${this.agentId}] Questioning phase completed`);

    // 3. 投票阶段
    const voting_result = await this.votingPhase(proposal);
    console.log(`[${this.agentId}] Voting phase completed`);

    // 4. 共识达成
    const consensus = await this.reachConsensus(proposal, voting_result);

    return consensus;
  }

  /**
   * 协商（简化版的辩论）
   */
  async negotiate(task: any, output: any): Promise<any> {
    // 创建提案
    const proposal: Proposal = {
      id: `proposal_${Date.now()}`,
      content: JSON.stringify(output),
      proposer: this.agentId,
      supportingAgents: [],
      opposingAgents: [],
    };

    // 发起辩论
    const debateResult = await this.debate(proposal);

    // 根据辩论结果调整输出
    if (debateResult.status === 'approved') {
      return {
        ...output,
        negotiated: true,
        consensus: debateResult.consensus,
      };
    }

    return output;
  }

  /**
   * 论证阶段
   */
  private async argumentationPhase(proposal: Proposal): Promise<any> {
    // 收集支持和反对的论证
    const supportArguments: string[] = [];
    const opposingArguments: string[] = [];

    // 模拟收集论证
    supportArguments.push(`${this.agentId} 支持该提案，理由是...`);
    opposingArguments.push('其他智能体可能提出反对意见...');

    return { supportArguments, opposingArguments };
  }

  /**
   * 质询阶段
   */
  private async questioningPhase(proposal: Proposal): Promise<any> {
    // 各方互相提问与澄清
    const questions: string[] = [];
    const answers: string[] = [];

    // 模拟质询过程
    questions.push('该提案的依据是什么？');
    answers.push('依据是基于以下数据...');

    return { questions, answers };
  }

  /**
   * 投票阶段
   */
  private async votingPhase(proposal: Proposal): Promise<any> {
    // 加权投票（权重基于历史准确率）
    const agentIds = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'];
    
    let supportVotes = 0;
    let opposingVotes = 0;

    for (const agentId of agentIds) {
      if (agentId === this.agentId) {
        supportVotes += 1;  // 自己投赞成票
      } else {
        // 模拟其他智能体的投票
        const vote = Math.random() > 0.5 ? 1 : -1;
        if (vote > 0) {
          supportVotes += vote;
        } else {
          opposingVotes += Math.abs(vote);
        }
      }
    }

    return { supportVotes, opposingVotes };
  }

  /**
   * 共识达成
   */
  private async reachConsensus(proposal: Proposal, votingResult: any): Promise<DebateResult> {
    const { supportVotes, opposingVotes } = votingResult;
    const totalVotes = supportVotes + opposingVotes;
    const supportRatio = supportVotes / totalVotes;

    let status: 'approved' | 'rejected' | 'pending' = 'pending';
    let consensus = '';

    if (supportRatio > 0.66) {
      status = 'approved';
      consensus = `提案已获批准（支持率: ${(supportRatio * 100).toFixed(1)}%）`;
    } else if (supportRatio < 0.34) {
      status = 'rejected';
      consensus = `提案已被否决（支持率: ${(supportRatio * 100).toFixed(1)}%）`;
    } else {
      status = 'pending';
      consensus = `未达成共识，需要进一步讨论（支持率: ${(supportRatio * 100).toFixed(1)}%）`;
    }

    return {
      proposalId: proposal.id,
      status,
      supportVotes,
      opposingVotes,
      consensus,
    };
  }
}
