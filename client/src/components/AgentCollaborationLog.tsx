/**
 * Agent Collaboration Log Component
 * 
 * Displays real-time message flows between agents
 */

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageCircle, Send, AlertCircle, CheckCircle } from 'lucide-react';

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

interface AgentCollaborationLogProps {
  taskId?: string;
  messages?: CollaborationMessage[];
  isLive?: boolean;
}

export const AgentCollaborationLog: React.FC<AgentCollaborationLogProps> = ({
  taskId,
  messages = [],
  isLive = false,
}) => {
  const [displayMessages, setDisplayMessages] = useState<CollaborationMessage[]>(messages);
  const [filter, setFilter] = useState<string>('all');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDisplayMessages(messages);
    // Auto-scroll to bottom
    if (scrollRef.current) {
      setTimeout(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [messages]);

  const getMessageIcon = (type: string) => {
    switch (type) {
      case 'proposal':
        return <Send className="w-4 h-4 text-blue-500" />;
      case 'negotiation':
        return <MessageCircle className="w-4 h-4 text-orange-500" />;
      case 'agreement':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'conflict':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'feedback':
        return <MessageCircle className="w-4 h-4 text-purple-500" />;
      default:
        return <MessageCircle className="w-4 h-4" />;
    }
  };

  const getMessageTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'proposal': '提议',
      'negotiation': '协商',
      'agreement': '同意',
      'conflict': '冲突',
      'feedback': '反馈',
    };
    return labels[type] || type;
  };

  const getMessageTypeColor = (type: string) => {
    switch (type) {
      case 'proposal':
        return 'bg-blue-50 border-blue-200';
      case 'negotiation':
        return 'bg-orange-50 border-orange-200';
      case 'agreement':
        return 'bg-green-50 border-green-200';
      case 'conflict':
        return 'bg-red-50 border-red-200';
      case 'feedback':
        return 'bg-purple-50 border-purple-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline">待处理</Badge>;
      case 'processed':
        return <Badge variant="secondary">已处理</Badge>;
      case 'resolved':
        return <Badge variant="default">已解决</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const filteredMessages = filter === 'all' 
    ? displayMessages 
    : displayMessages.filter(msg => msg.messageType === filter);

  const agentPairs = Array.from(new Set(
    displayMessages.map(msg => `${msg.fromAgent}-${msg.toAgent}`)
  ));

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            智能体协作日志
          </CardTitle>
          <CardDescription>
            实时显示六大智能体间的消息流转和协商过程
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        <Badge
          variant={filter === 'all' ? 'default' : 'outline'}
          className="cursor-pointer"
          onClick={() => setFilter('all')}
        >
          全部 ({displayMessages.length})
        </Badge>
        <Badge
          variant={filter === 'proposal' ? 'default' : 'outline'}
          className="cursor-pointer"
          onClick={() => setFilter('proposal')}
        >
          提议 ({displayMessages.filter(m => m.messageType === 'proposal').length})
        </Badge>
        <Badge
          variant={filter === 'negotiation' ? 'default' : 'outline'}
          className="cursor-pointer"
          onClick={() => setFilter('negotiation')}
        >
          协商 ({displayMessages.filter(m => m.messageType === 'negotiation').length})
        </Badge>
        <Badge
          variant={filter === 'conflict' ? 'default' : 'outline'}
          className="cursor-pointer"
          onClick={() => setFilter('conflict')}
        >
          冲突 ({displayMessages.filter(m => m.messageType === 'conflict').length})
        </Badge>
        <Badge
          variant={filter === 'agreement' ? 'default' : 'outline'}
          className="cursor-pointer"
          onClick={() => setFilter('agreement')}
        >
          同意 ({displayMessages.filter(m => m.messageType === 'agreement').length})
        </Badge>
      </div>

      {/* Messages Log */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">消息流转</CardTitle>
          {isLive && <Badge className="w-fit">实时更新中</Badge>}
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96 w-full border rounded-lg p-4">
            <div className="space-y-3">
              {filteredMessages.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">暂无消息</p>
              ) : (
                filteredMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-3 rounded-lg border ${getMessageTypeColor(msg.messageType)}`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        {getMessageIcon(msg.messageType)}
                        <span className="font-semibold text-sm">
                          {msg.fromAgent} → {msg.toAgent}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {new Date(msg.timestamp).toLocaleTimeString('zh-CN')}
                        </span>
                        {getStatusBadge(msg.status)}
                      </div>
                    </div>

                    <div className="mb-2">
                      <Badge variant="secondary" className="text-xs">
                        {getMessageTypeLabel(msg.messageType)}
                      </Badge>
                    </div>

                    <p className="text-sm text-foreground mb-2">{msg.content}</p>

                    {msg.metadata && Object.keys(msg.metadata).length > 0 && (
                      <div className="text-xs text-muted-foreground bg-white/50 p-2 rounded mt-2">
                        <details>
                          <summary className="cursor-pointer font-semibold">元数据</summary>
                          <pre className="mt-1 overflow-auto text-xs">
                            {JSON.stringify(msg.metadata, null, 2)}
                          </pre>
                        </details>
                      </div>
                    )}
                  </div>
                ))
              )}
              <div ref={scrollRef} />
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Agent Pairs Summary */}
      {agentPairs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">智能体交互对</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {agentPairs.map((pair) => {
                const [from, to] = pair.split('-');
                const count = displayMessages.filter(
                  m => m.fromAgent === from && m.toAgent === to
                ).length;
                return (
                  <div key={pair} className="p-2 bg-muted rounded text-sm">
                    <span className="font-semibold">{from}</span>
                    <span className="mx-1">→</span>
                    <span className="font-semibold">{to}</span>
                    <span className="text-muted-foreground ml-1">({count})</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
