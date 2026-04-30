import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Clock, AlertCircle, Loader2 } from 'lucide-react';

interface AgentProgress {
  agentId: string;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  overallProgress: number;
  currentStep: number;
  totalSteps: number;
  steps: ProgressStep[];
  startTime?: number;
  endTime?: number;
  error?: string;
}

interface ProgressStep {
  agentId: string;
  stepNumber: number;
  stepName: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  description: string;
  timestamp: number;
  data?: any;
  error?: string;
}

interface AgentProgressPanelProps {
  taskId: string;
  agents: AgentProgress[];
  isLoading?: boolean;
}

const AGENT_COLORS: Record<string, string> = {
  M1: 'bg-blue-50 border-blue-200',
  M2: 'bg-purple-50 border-purple-200',
  M3: 'bg-green-50 border-green-200',
  M4: 'bg-orange-50 border-orange-200',
  M5: 'bg-pink-50 border-pink-200',
  M6: 'bg-cyan-50 border-cyan-200',
};

const AGENT_BADGE_COLORS: Record<string, string> = {
  M1: 'bg-blue-100 text-blue-800',
  M2: 'bg-purple-100 text-purple-800',
  M3: 'bg-green-100 text-green-800',
  M4: 'bg-orange-100 text-orange-800',
  M5: 'bg-pink-100 text-pink-800',
  M6: 'bg-cyan-100 text-cyan-800',
};

export function AgentProgressPanel({ taskId, agents, isLoading }: AgentProgressPanelProps) {
  const [expandedAgent, setExpandedAgent] = useState<string | null>(null);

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

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, string> = {
      pending: '待处理',
      running: '运行中',
      completed: '已完成',
      failed: '失败',
    };
    return statusMap[status] || status;
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {agents.map((agent) => (
          <Card
            key={agent.agentId}
            className={`cursor-pointer transition-all hover:shadow-lg ${AGENT_COLORS[agent.agentId] || 'bg-gray-50 border-gray-200'}`}
            onClick={() => setExpandedAgent(expandedAgent === agent.agentId ? null : agent.agentId)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getStatusIcon(agent.status)}
                  <CardTitle className="text-lg">{agent.name}</CardTitle>
                </div>
                <Badge className={AGENT_BADGE_COLORS[agent.agentId] || 'bg-gray-100 text-gray-800'}>
                  {agent.agentId}
                </Badge>
              </div>
              <CardDescription>
                {agent.currentStep} / {agent.totalSteps} 步骤
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">进度</span>
                  <span className="font-semibold">{agent.overallProgress}%</span>
                </div>
                <Progress value={agent.overallProgress} className="h-2" />
              </div>

              <div className="text-sm">
                <span className="text-muted-foreground">状态: </span>
                <span className="font-semibold">{getStatusBadge(agent.status)}</span>
              </div>

              {agent.error && (
                <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
                  {agent.error}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Expanded Agent Details */}
      {expandedAgent && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>
              {agents.find((a) => a.agentId === expandedAgent)?.name} - 分析步骤详情
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {agents
                .find((a) => a.agentId === expandedAgent)
                ?.steps.map((step, index) => (
                  <div key={index} className="border-l-4 border-blue-400 pl-4 py-2">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(step.status)}
                        <span className="font-semibold">{step.stepName}</span>
                      </div>
                      <Badge variant="outline">{getStatusBadge(step.status)}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{step.description}</p>
                    {step.data && (
                      <div className="bg-gray-50 p-2 rounded text-xs font-mono overflow-auto max-h-32">
                        <pre>{JSON.stringify(step.data, null, 2).substring(0, 200)}...</pre>
                      </div>
                    )}
                    <div className="text-xs text-gray-400 mt-2">
                      {new Date(step.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
