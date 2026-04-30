/**
 * Collaboration Logs Page
 * 
 * Displays real-time collaboration between agents
 */

import { useState, useEffect } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import DashboardLayout from '@/components/DashboardLayout';
import { AgentCollaborationLog } from '@/components/AgentCollaborationLog';
import { MessageCircle, RefreshCw } from 'lucide-react';

interface CollaborationMessage {
  id: string;
  timestamp: number;
  fromAgent: string;
  toAgent: string;
  messageType: 'proposal' | 'negotiation' | 'agreement' | 'conflict' | 'feedback';
  content: string;
  status: 'pending' | 'processed' | 'resolved';
  metadata?: Record<string, any>;
}

export default function CollaborationLogs() {
  const { user } = useAuth();
  const [taskId, setTaskId] = useState<string>('');
  const [messages, setMessages] = useState<CollaborationMessage[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Mock data for demonstration
  const mockMessages: CollaborationMessage[] = [
    {
      id: '1',
      timestamp: Date.now() - 10000,
      fromAgent: 'M1',
      toAgent: 'M2',
      messageType: 'proposal',
      content: '市场分析完成，发现欧洲市场规模为 $5B，增长率 15% CAGR',
      status: 'processed',
      metadata: { marketSize: '$5B', growthRate: '15% CAGR' },
    },
    {
      id: '2',
      timestamp: Date.now() - 8000,
      fromAgent: 'M2',
      toAgent: 'M3',
      messageType: 'negotiation',
      content: '行业趋势表明 AI 自动化是关键驱动力，需要评估内部能力',
      status: 'processed',
      metadata: { trend: 'AI Automation', priority: 'high' },
    },
    {
      id: '3',
      timestamp: Date.now() - 6000,
      fromAgent: 'M3',
      toAgent: 'M4',
      messageType: 'proposal',
      content: '内部能力评估：数据分析能力 8/10，但缺乏 AI 专家',
      status: 'processed',
      metadata: { capability: 'Data Analytics', score: 8, gap: 'AI Expertise' },
    },
    {
      id: '4',
      timestamp: Date.now() - 4000,
      fromAgent: 'M4',
      toAgent: 'M5',
      messageType: 'conflict',
      content: '竞争对手 A 已占据 40% 市场份额，建议差异化策略',
      status: 'pending',
      metadata: { competitor: 'A', marketShare: '40%' },
    },
    {
      id: '5',
      timestamp: Date.now() - 2000,
      fromAgent: 'M5',
      toAgent: 'M6',
      messageType: 'agreement',
      content: '同意差异化策略，建议重点投资 AI 驱动的数据分析工具',
      status: 'processed',
      metadata: { strategy: 'Differentiation', focus: 'AI Analytics' },
    },
  ];

  useEffect(() => {
    setMessages(mockMessages);
  }, []);

  // Auto-refresh simulation
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      // In a real app, this would fetch from the server
      setMessages(prev => [...prev]);
    }, 5000);

    return () => clearInterval(interval);
  }, [autoRefresh]);

  const handleRefresh = () => {
    setMessages([...mockMessages]);
  };

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-8 p-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">智能体协作日志</h1>
          <p className="text-muted-foreground">
            实时监控六大智能体间的协商和协作过程
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant={isLive ? 'default' : 'outline'}>
              {isLive ? '实时监听中' : '离线'}
            </Badge>
            <Badge variant={autoRefresh ? 'default' : 'outline'}>
              {autoRefresh ? '自动刷新' : '手动刷新'}
            </Badge>
          </div>
          <Button
            onClick={handleRefresh}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            刷新
          </Button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">总消息数</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{messages.length}</div>
              <p className="text-xs text-muted-foreground">条消息</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">已处理</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {messages.filter(m => m.status === 'processed').length}
              </div>
              <p className="text-xs text-muted-foreground">条消息</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">冲突</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {messages.filter(m => m.messageType === 'conflict').length}
              </div>
              <p className="text-xs text-muted-foreground">条冲突</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">协议</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {messages.filter(m => m.messageType === 'agreement').length}
              </div>
              <p className="text-xs text-muted-foreground">项协议</p>
            </CardContent>
          </Card>
        </div>

        {/* Collaboration Log */}
        <AgentCollaborationLog
          taskId={taskId}
          messages={messages}
          isLive={isLive}
        />

        {/* Agent Network Visualization */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              智能体通信网络
            </CardTitle>
            <CardDescription>
              展示各智能体间的通信关系
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              {['M1', 'M2', 'M3', 'M4', 'M5', 'M6'].map((agent) => {
                const outgoing = messages.filter(m => m.fromAgent === agent).length;
                const incoming = messages.filter(m => m.toAgent === agent).length;
                return (
                  <Card key={agent} className="bg-muted">
                    <CardContent className="pt-4 space-y-2">
                      <h4 className="font-semibold text-center">{agent}</h4>
                      <div className="text-sm text-muted-foreground">
                        <p>发送: {outgoing} 条</p>
                        <p>接收: {incoming} 条</p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
