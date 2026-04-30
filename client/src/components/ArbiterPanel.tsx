/**
 * HumanArbiter Panel Component
 * 
 * Displays pending arbitration requests and allows human decision-making
 */

import React, { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle, XCircle, Clock } from 'lucide-react';

interface PendingRequest {
  id: string;
  taskId: string;
  type: 'negotiation_conflict' | 'quality_assessment' | 'fact_verification' | 'decision_point';
  agentIds: string[];
  proposedOutputs: Record<string, any>;
  context: string;
  timestamp: number;
  status: 'pending' | 'resolved' | 'escalated';
}

interface ArbiterPanelProps {
  taskId?: string;
}

export const ArbiterPanel: React.FC<ArbiterPanelProps> = ({ taskId }) => {
  const [selectedRequest, setSelectedRequest] = useState<PendingRequest | null>(null);
  const [decision, setDecision] = useState<'accept' | 'reject' | 'modify' | 'escalate'>('accept');
  const [selectedAgent, setSelectedAgent] = useState<string>('');
  const [reasoning, setReasoning] = useState('');
  const [confidence, setConfidence] = useState(0.8);

  // Queries
  const { data: pendingRequests, isLoading: loadingRequests, refetch: refetchRequests } = 
    trpc.arbiter.getPendingRequests.useQuery({ taskId });
  
  const { data: stats } = trpc.arbiter.getArbitrationStats.useQuery();

  // Mutations
  const submitDecisionMutation = trpc.arbiter.submitDecision.useMutation({
    onSuccess: () => {
      setSelectedRequest(null);
      setReasoning('');
      setConfidence(0.8);
      refetchRequests();
    },
  });

  const handleSubmitDecision = async () => {
    if (!selectedRequest) return;

    await submitDecisionMutation.mutateAsync({
      requestId: selectedRequest.id,
      decision,
      selectedOutput: decision === 'accept' ? selectedAgent : undefined,
      reasoning,
      confidence,
    });
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'negotiation_conflict':
        return <AlertCircle className="w-4 h-4 text-orange-500" />;
      case 'quality_assessment':
        return <CheckCircle className="w-4 h-4 text-blue-500" />;
      case 'fact_verification':
        return <Clock className="w-4 h-4 text-purple-500" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'negotiation_conflict': '协商冲突',
      'quality_assessment': '质量评估',
      'fact_verification': '事实验证',
      'decision_point': '决策点',
    };
    return labels[type] || type;
  };

  return (
    <div className="w-full space-y-6">
      {/* Statistics */}
      {stats && (
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                总请求数
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalRequests}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                待处理
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-500">{stats.pendingRequests}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                已解决
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">{stats.resolvedRequests}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                接受率
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(stats.acceptanceRate * 100).toFixed(0)}%
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <Tabs defaultValue="pending" className="w-full">
        <TabsList>
          <TabsTrigger value="pending">
            待处理请求 ({pendingRequests?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="decisions">决策历史</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {loadingRequests ? (
            <div className="text-center py-8 text-muted-foreground">
              加载中...
            </div>
          ) : !pendingRequests || pendingRequests.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              没有待处理的仲裁请求
            </div>
          ) : (
            <div className="space-y-4">
              {pendingRequests.map((request) => (
                <Card
                  key={request.id}
                  className={`cursor-pointer transition-all ${
                    selectedRequest?.id === request.id
                      ? 'ring-2 ring-primary'
                      : 'hover:shadow-md'
                  }`}
                  onClick={() => setSelectedRequest(request)}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getTypeIcon(request.type)}
                        <div>
                          <CardTitle className="text-base">
                            {getTypeLabel(request.type)}
                          </CardTitle>
                          <CardDescription>
                            任务: {request.taskId}
                          </CardDescription>
                        </div>
                      </div>
                      <Badge variant="outline">
                        {new Date(request.timestamp).toLocaleTimeString()}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-2">
                      {request.context}
                    </p>
                    <div className="flex gap-2">
                      {request.agentIds.map((agentId) => (
                        <Badge key={agentId} variant="secondary">
                          {agentId}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="decisions">
          <Card>
            <CardHeader>
              <CardTitle>决策历史</CardTitle>
              <CardDescription>
                已提交的仲裁决策记录
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                决策历史功能开发中...
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Decision Panel */}
      {selectedRequest && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle>提交决策</CardTitle>
            <CardDescription>
              请求 ID: {selectedRequest.id}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Decision Type */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                决策类型
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['accept', 'reject', 'modify', 'escalate'] as const).map((type) => (
                  <Button
                    key={type}
                    variant={decision === type ? 'default' : 'outline'}
                    onClick={() => setDecision(type)}
                    className="w-full"
                  >
                    {type === 'accept' && '接受'}
                    {type === 'reject' && '拒绝'}
                    {type === 'modify' && '修改'}
                    {type === 'escalate' && '升级'}
                  </Button>
                ))}
              </div>
            </div>

            {/* Agent Selection (for accept decision) */}
            {decision === 'accept' && selectedRequest.agentIds.length > 0 && (
              <div>
                <label className="text-sm font-medium mb-2 block">
                  选择智能体
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {selectedRequest.agentIds.map((agentId) => (
                    <Button
                      key={agentId}
                      variant={selectedAgent === agentId ? 'default' : 'outline'}
                      onClick={() => setSelectedAgent(agentId)}
                      className="w-full"
                    >
                      {agentId}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Reasoning */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                决策理由
              </label>
              <textarea
                value={reasoning}
                onChange={(e) => setReasoning(e.target.value)}
                placeholder="请输入您的决策理由..."
                className="w-full px-3 py-2 border border-input rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                rows={4}
              />
            </div>

            {/* Confidence */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                置信度: {(confidence * 100).toFixed(0)}%
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={confidence}
                onChange={(e) => setConfidence(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Button
                onClick={handleSubmitDecision}
                disabled={submitDecisionMutation.isPending}
                className="flex-1"
              >
                {submitDecisionMutation.isPending ? '提交中...' : '提交决策'}
              </Button>
              <Button
                variant="outline"
                onClick={() => setSelectedRequest(null)}
                className="flex-1"
              >
                取消
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
