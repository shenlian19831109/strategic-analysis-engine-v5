/**
 * Strategic Analysis Engine - Main Dashboard
 * 
 * Features:
 * - Proposition input interface
 * - Six-agent analysis panel display
 * - Real-time analysis progress tracking
 * - Analysis history management
 */

import { useState, useEffect } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Loader2, Plus, History, BarChart3, Brain, Target, Zap } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import { ReportPreview } from '@/components/ReportPreview';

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
    description: 'PESTEL分析、行业趋势预测',
    status: 'pending',
    progress: 0,
    icon: <BarChart3 className="w-5 h-5" />,
  },
  {
    id: 'M3',
    name: '价值链与内部能力',
    description: '内部能力评估、竞争优势分析',
    status: 'pending',
    progress: 0,
    icon: <Target className="w-5 h-5" />,
  },
  {
    id: 'M4',
    name: '竞争与标杆研究',
    description: '竞争对手分析、相对地位评估',
    status: 'pending',
    progress: 0,
    icon: <Target className="w-5 h-5" />,
  },
  {
    id: 'M5',
    name: '战略选择与生成',
    description: '战略方案、可行性评估',
    status: 'pending',
    progress: 0,
    icon: <Zap className="w-5 h-5" />,
  },
  {
    id: 'M6',
    name: '战略落地与解码',
    description: '执行计划、KPI定义',
    status: 'pending',
    progress: 0,
    icon: <Zap className="w-5 h-5" />,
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
  const [reportMarkdown, setReportMarkdown] = useState<string>('');
  
  const startAnalysisMutation = trpc.analysis.startAnalysis.useMutation();
  const getAnalysisQuery = trpc.analysis.getAnalysis.useQuery;
  const getAnalysisAsync = async (taskId: string) => {
    try {
      const result = await fetch(`/api/trpc/analysis.getAnalysis?input=${JSON.stringify({taskId})}`);
      return await result.json();
    } catch (error) {
      console.error('Error fetching analysis:', error);
      return null;
    }
  };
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

      // Poll for analysis completion
      const maxWaitTime = 120000; // 120 seconds max
      const pollInterval = 2000; // 2 seconds
      const startTime = Date.now();
      let lastProgress = 0;

      while (Date.now() - startTime < maxWaitTime) {
        await new Promise(resolve => setTimeout(resolve, pollInterval));
        
        try {
          // Check analysis progress
          const status = await getAnalysisAsync(analysisResult.taskId);

          // Update agent statuses based on actual progress
          const progress = Math.round(status.progress || 0);
          const completedCount = [status.m1Result, status.m2Result, status.m3Result, status.m4Result, status.m5Result, status.m6Result].filter(r => r).length;

          setAgentStatuses(prev => prev.map((agent, idx) => {
            if (idx < completedCount) {
              return { ...agent, status: 'completed' as const, progress: 100 };
            } else if (idx === completedCount) {
              return { ...agent, status: 'running' as const, progress: 50 };
            }
            return agent;
          }));

          // If all agents completed, break the loop
          if (completedCount === 6) {
            break;
          }

          lastProgress = progress;
        } catch (error) {
          console.error('Error checking analysis progress:', error);
        }
      }

      // Generate report
      try {
        const report = await generateReportMutation.mutateAsync({ 
          taskId: analysisResult.taskId,
        });
        setReportMarkdown(report.markdown);
        setActiveTab('report');
      } catch (error) {
        console.error('Report generation failed:', error);
        setReportMarkdown(`# 分析报告\n\n## 执行摘要\n\n分析已完成。\n\n## 分析结果\n\n任务ID: ${analysisResult.taskId}\n命题: ${proposition}`);
      }

      setCurrentTask(prev => prev ? { ...prev, status: 'completed', completedAt: new Date() } : null);
      setAnalysisHistory(prev => [newTask, ...prev]);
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
            <Card>
              <CardHeader>
                <CardTitle>分析进度</CardTitle>
                <CardDescription>
                  实时显示六个智能体的分析进度
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {agentStatuses.map((agent) => (
                  <div key={agent.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {agent.icon}
                        <div>
                          <p className="font-medium">{agent.name}</p>
                          <p className="text-sm text-muted-foreground">{agent.description}</p>
                        </div>
                      </div>
                      <Badge
                        variant={
                          agent.status === 'completed'
                            ? 'default'
                            : agent.status === 'running'
                            ? 'secondary'
                            : 'outline'
                        }
                      >
                        {agent.status === 'completed'
                          ? '已完成'
                          : agent.status === 'running'
                          ? '运行中'
                          : '待处理'}
                      </Badge>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${agent.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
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
