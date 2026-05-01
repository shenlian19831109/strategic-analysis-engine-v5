/**
 * Strategic Analysis Engine - Main Dashboard
 * 
 * Features:
 * - Proposition input interface
 * - Six-agent analysis panel display
 * - Real-time analysis progress tracking
 * - Analysis history management
 */

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { retryWithBackoff, CircuitBreaker } from '@/lib/retryUtils';
import { getWebSocketClient } from '@/lib/websocketClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Loader2, Plus, History, BarChart3, Brain, Target, Zap } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import { AgentProgressPanel } from '@/components/AgentProgressPanel';
import { ReportPreview } from '@/components/ReportPreview';
import { AnalysisProgressCard } from '@/components/AnalysisProgressCard';

interface AnalysisTask {
  id: string;
  proposition: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  createdAt: Date;
  completedAt?: Date;
}

interface AgentStatus {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  icon: React.ReactNode;
}

const AGENTS: AgentStatus[] = [
  {
    id: 'M1',
    name: '市场与客户洞察',
    description: '分析客户需求、市场机会',
    status: 'pending',
    progress: 0,
    icon: <Brain className="w-5 h-5" />,
  },
  {
    id: 'M2',
    name: '宏观环境与行业趋势',
    description: '分析市场环境、行业动态',
    status: 'pending',
    progress: 0,
    icon: <BarChart3 className="w-5 h-5" />,
  },
  {
    id: 'M3',
    name: '价值链与内部能力',
    description: '分析内部能力、价值链',
    status: 'pending',
    progress: 0,
    icon: <Target className="w-5 h-5" />,
  },
  {
    id: 'M4',
    name: '竞争与标杆研究',
    description: '分析竞争格局、标杆企业',
    status: 'pending',
    progress: 0,
    icon: <Zap className="w-5 h-5" />,
  },
  {
    id: 'M5',
    name: '战略选择与生成',
    description: '生成战略选择方案',
    status: 'pending',
    progress: 0,
    icon: <Brain className="w-5 h-5" />,
  },
  {
    id: 'M6',
    name: '战略落地与解码',
    description: '生成实施路线图',
    status: 'pending',
    progress: 0,
    icon: <Target className="w-5 h-5" />,
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('analysis');
  const [proposition, setProposition] = useState('');
  const [industry, setIndustry] = useState('');
  const [marketSize, setMarketSize] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentTask, setCurrentTask] = useState<AnalysisTask | null>(null);
  const [analysisHistory, setAnalysisHistory] = useState<AnalysisTask[]>([]);
  const [agentStatuses, setAgentStatuses] = useState<AgentStatus[]>(AGENTS);
  const [agentProgress, setAgentProgress] = useState<any[]>([]);
  const [reportMarkdown, setReportMarkdown] = useState<string>('');
  
  const startAnalysisMutation = trpc.analysis.startAnalysis.useMutation();
  
  // Use tRPC client for imperative queries
  const trpcUtils = trpc.useUtils();
  
  // Circuit breaker for API calls
  const circuitBreakerRef = useRef(new CircuitBreaker(5, 60000));
  
  // Reference for retry utilities
  const retryOptionsRef = useRef({
    maxAttempts: 3,
    initialDelayMs: 1000,
    maxDelayMs: 10000,
    backoffMultiplier: 2,
  });
  
  const generateReportMutation = trpc.report.generateReport.useMutation();

  const handleStartAnalysis = async () => {
    if (!proposition.trim()) {
      return;
    }

    const newTask: AnalysisTask = {
      id: `task-${Date.now()}`,
      proposition,
      status: 'running',
      createdAt: new Date(),
    };

    setCurrentTask(newTask);
    setIsAnalyzing(true);
    setAgentStatuses(AGENTS.map(agent => ({ ...agent, status: 'pending', progress: 0 })));
    setReportMarkdown('');

    try {
      // Start analysis via backend API
      const analysisResult = await startAnalysisMutation.mutateAsync({
        proposition,
        industry: industry || 'General',
        marketSize: marketSize ? parseInt(marketSize) : undefined
      });

      // Use the taskId returned from server, not client-generated one
      const serverTaskId = analysisResult.taskId;

      // Use WebSocket for real-time progress updates
      const wsClient = getWebSocketClient();
      let analysisCompleted = false;
      const maxWaitTime = 120000; // 120 seconds max
      const startTime = Date.now();

      try {
        // Connect to WebSocket
        await wsClient.connect();
        console.log('[Dashboard] WebSocket connected');

        // Subscribe to progress updates
        const unsubscribe = wsClient.subscribeToProgress(serverTaskId, (update) => {
          console.log('[Dashboard] Progress update:', update);
          
          // Update agent status based on WebSocket update
          setAgentStatuses(prev => prev.map((agent) => {
            if (agent.id === update.agentId) {
              return {
                ...agent,
                status: update.status as any,
                progress: update.progress,
              };
            }
            return agent;
          }));
        });

        // Request progress updates from server
        wsClient.requestProgressUpdate(serverTaskId);

        // Wait for analysis to complete or timeout
        while (!analysisCompleted && Date.now() - startTime < maxWaitTime) {
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Fallback: Check via REST API periodically
          try {
            const status = await retryWithBackoff(
              () => trpcUtils.client.analysis.getAnalysis.query({ taskId: serverTaskId }),
              { maxAttempts: 2, initialDelayMs: 500, maxDelayMs: 5000, backoffMultiplier: 2 }
            );
            
            const completedCount = [status?.m1Result, status?.m2Result, status?.m3Result, status?.m5Result, status?.m6Result].filter(r => r).length;
            
            if (completedCount === 6) {
              analysisCompleted = true;
              break;
            }
          } catch (error) {
            console.warn('[Dashboard] Fallback REST API check failed:', error);
          }
        }

        // Cleanup
        unsubscribe();
      } catch (error) {
        console.error('[Dashboard] WebSocket error, falling back to REST API:', error);
        
        // Fallback to polling if WebSocket fails
        const pollInterval = 2000;
        while (Date.now() - startTime < maxWaitTime) {
          await new Promise(resolve => setTimeout(resolve, pollInterval));
          
          try {
            const status = await retryWithBackoff(
              () => trpcUtils.client.analysis.getAnalysis.query({ taskId: serverTaskId }),
              retryOptionsRef.current
            );

            const completedCount = [status?.m1Result, status?.m2Result, status?.m3Result, status?.m5Result, status?.m6Result].filter(r => r).length;

            setAgentStatuses(prev => prev.map((agent, idx) => {
              if (idx < completedCount) {
                return { ...agent, status: 'completed' as const, progress: 100 };
              } else if (idx === completedCount) {
                return { ...agent, status: 'running' as const, progress: 50 };
              }
              return agent;
            }));

            if (completedCount === 6) {
              break;
            }
          } catch (error) {
            console.error('[Dashboard] Fallback polling failed:', error);
          }
        }
      }

      // Generate report
      try {
        const result = await generateReportMutation.mutateAsync({ 
          taskId: serverTaskId,
          strategicQuestion: proposition,
          industry: industry || 'Technology',
        });
        if (result.status === 'success' && (result as any).report) {
          const reportText = typeof (result as any).report === 'string' ? (result as any).report : JSON.stringify((result as any).report, null, 2);
          setReportMarkdown(reportText);
        } else {
          setReportMarkdown(`# 分析报告\n\n## 执行摘要\n\n分析已完成。`);
        }
        setActiveTab('report');
      } catch (error) {
        console.error('Report generation failed:', error);
        setReportMarkdown(`# 分析报告\n\n## 执行摘要\n\n分析已完成。\n\n## 分析结果\n\n任务ID: ${serverTaskId}\n命题: ${proposition}`);
      }

      // Update current task with server taskId
      setCurrentTask(prev => prev ? { ...prev, id: serverTaskId, status: 'completed', completedAt: new Date() } : null);
      setAnalysisHistory(prev => [{ ...newTask, id: serverTaskId }, ...prev]);
    } catch (error) {
      console.error('Analysis failed:', error);
      setCurrentTask(prev => prev ? { ...prev, status: 'failed' } : null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-8 p-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">战略分析引擎</h1>
          <p className="text-muted-foreground">
            多智能体协作的战略决策支持系统
          </p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="analysis">新建分析</TabsTrigger>
            <TabsTrigger value="progress">分析进度</TabsTrigger>
            <TabsTrigger value="report">分析报告</TabsTrigger>
            <TabsTrigger value="history">分析历史</TabsTrigger>
          </TabsList>

          {/* New Analysis Tab */}
          <TabsContent value="analysis" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>输入战略命题</CardTitle>
                <CardDescription>
                  描述您的业务命题或战略问题，系统将由六个专业智能体进行深度分析
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">战略命题 *</label>
                  <Textarea
                    placeholder="例如：我们是一家SaaS公司，想要进入欧洲市场，请分析这个战略的可行性和风险..."
                    value={proposition}
                    onChange={(e) => setProposition(e.target.value)}
                    className="mt-1"
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">行业分类</label>
                    <Input
                      placeholder="例如：SaaS、制造业、零售等"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">市场规模（可选）</label>
                    <Input
                      placeholder="例如：$1B、¥100M 等"
                      value={marketSize}
                      onChange={(e) => setMarketSize(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <Button
                  onClick={handleStartAnalysis}
                  disabled={isAnalyzing || !proposition.trim()}
                  className="w-full"
                  size="lg"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      分析中...
                    </>
                  ) : (
                    <>
                      <Plus className="mr-2 h-4 w-4" />
                      开始分析
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analysis Progress Tab */}
          <TabsContent value="progress" className="space-y-4">
            {currentTask ? (
              <AnalysisProgressCard agents={agentProgress} isAnalyzing={isAnalyzing} />
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground">
                    请先创建一个分析任务来查看进度
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Report Tab */}
          <TabsContent value="report" className="space-y-4">
            {reportMarkdown ? (
              <ReportPreview markdown={reportMarkdown} reportId={currentTask?.id || ''} title="战略分析报告" generatedAt={Date.now()} />
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground">
                    {isAnalyzing ? '分析进行中，报告生成后将显示在此...' : '暂无报告，请先进行分析'}
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>分析历史</CardTitle>
                <CardDescription>
                  您之前的分析记录
                </CardDescription>
              </CardHeader>
              <CardContent>
                {analysisHistory.length === 0 ? (
                  <p className="text-center text-muted-foreground">暂无分析历史</p>
                ) : (
                  <div className="space-y-4">
                    {analysisHistory.map((task) => (
                      <div key={task.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <p className="font-medium">{task.proposition.substring(0, 50)}...</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(task.createdAt).toLocaleString('zh-CN')}
                          </p>
                        </div>
                        <Badge
                          variant={
                            task.status === 'completed'
                              ? 'default'
                              : task.status === 'failed'
                              ? 'destructive'
                              : 'secondary'
                          }
                        >
                          {task.status === 'completed'
                            ? '已完成'
                            : task.status === 'failed'
                            ? '失败'
                            : '运行中'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
