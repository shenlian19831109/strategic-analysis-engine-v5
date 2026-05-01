/**
 * AnalysisProgressCard - 单一统一的分析进度卡片
 * 
 * 显示：
 * - 整体分析进度（6 个智能体的完成度）
 * - 当前正在执行的智能体
 * - 当前环节的具体工作内容
 * - 实时进度条
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Loader2, CheckCircle2, AlertCircle, Clock } from 'lucide-react';

interface AgentProgress {
  agentId: string;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  overallProgress: number;
  currentStep: number;
  totalSteps: number;
  steps?: Array<{
    stepNumber: number;
    stepName: string;
    description: string;
    status: 'pending' | 'running' | 'completed' | 'failed';
  }>;
}

interface AnalysisProgressCardProps {
  agents: AgentProgress[];
  isAnalyzing: boolean;
}

const AGENT_NAMES: Record<string, string> = {
  M1: '市场与客户洞察',
  M2: '宏观环境与行业趋势',
  M3: '价值链与内部能力',
  M4: '竞争与标杆研究',
  M5: '战略选择与生成',
  M6: '战略落地与解码',
};

export function AnalysisProgressCard({ agents, isAnalyzing }: AnalysisProgressCardProps) {
  // 计算整体进度
  const completedAgents = agents.filter(a => a.status === 'completed').length;
  const totalAgents = agents.length;
  const overallProgress = (completedAgents / totalAgents) * 100;

  // 找到当前正在运行的智能体
  const runningAgent = agents.find(a => a.status === 'running');
  const currentAgent = runningAgent || agents.find(a => a.status === 'pending');

  // 获取当前智能体的当前步骤信息
  const getCurrentStepInfo = () => {
    if (!currentAgent || !currentAgent.steps || currentAgent.steps.length === 0) {
      return {
        stepName: '准备中...',
        description: `正在初始化 ${AGENT_NAMES[currentAgent?.agentId || 'M1']} 分析`,
      };
    }

      const currentStep = currentAgent.steps[currentAgent.currentStep - 1];
      if (!currentStep) {
        return {
          stepName: '完成中...',
          description: `正在完成 ${AGENT_NAMES[currentAgent.agentId]} 的分析`,
        };
    }

    return {
      stepName: currentStep.stepName,
      description: currentStep.description,
    };
  };

  const stepInfo = getCurrentStepInfo();

  // 获取状态图标
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'running':
        return <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />;
      case 'failed':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  // 获取状态颜色
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'running':
        return 'bg-blue-100 text-blue-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return '已完成';
      case 'running':
        return '运行中';
      case 'failed':
        return '失败';
      default:
        return '待处理';
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              {isAnalyzing ? (
                <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              ) : completedAgents === totalAgents ? (
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              ) : (
                <Clock className="w-5 h-5 text-gray-400" />
              )}
              分析进度
            </CardTitle>
            <CardDescription className="mt-1">
              {completedAgents} / {totalAgents} 个智能体已完成
            </CardDescription>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-600">
              {Math.round(overallProgress)}%
            </div>
            <div className="text-xs text-muted-foreground">
              {isAnalyzing ? '分析中' : '已完成'}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* 整体进度条 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">整体进度</span>
            <span className="text-muted-foreground">{Math.round(overallProgress)}%</span>
          </div>
          <Progress value={overallProgress} className="h-3" />
        </div>

        {/* 当前环节信息 */}
        {currentAgent && (
          <div className="space-y-3 p-4 bg-muted/50 rounded-lg border border-muted">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {getStatusIcon(currentAgent.status)}
                <div>
                  <p className="font-medium text-sm">
                    {AGENT_NAMES[currentAgent.agentId] || currentAgent.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {stepInfo.stepName}
                  </p>
                </div>
              </div>
              <Badge className={getStatusColor(currentAgent.status)}>
                {getStatusText(currentAgent.status)}
              </Badge>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed">
              {stepInfo.description}
            </p>

            {/* 当前智能体的进度条 */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  步骤 {currentAgent.currentStep} / {currentAgent.totalSteps}
                </span>
                <span className="font-medium">
                  {Math.round(currentAgent.overallProgress)}%
                </span>
              </div>
              <Progress value={currentAgent.overallProgress} className="h-2" />
            </div>
          </div>
        )}

        {/* 智能体完成状态列表 */}
        <div className="space-y-2">
          <p className="text-sm font-medium">智能体执行状态</p>
          <div className="grid grid-cols-2 gap-2">
            {agents.map((agent) => (
              <div
                key={agent.agentId}
                className="flex items-center gap-2 p-2 rounded border border-muted text-sm"
              >
                {getStatusIcon(agent.status)}
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{agent.agentId}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {Math.round(agent.overallProgress)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 完成提示 */}
        {!isAnalyzing && completedAgents === totalAgents && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-800 font-medium">
              ✅ 分析已完成！所有智能体已成功执行。
            </p>
          </div>
        )}

        {/* 失败提示 */}
        {agents.some(a => a.status === 'failed') && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800 font-medium">
              ⚠️ 部分智能体执行失败，请检查错误信息。
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
