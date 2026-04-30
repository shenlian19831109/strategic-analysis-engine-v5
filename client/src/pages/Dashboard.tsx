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

      // Simulate progress updates (in production, use WebSocket or polling)
      for (let i = 0; i < 6; i++) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        setAgentStatuses(prev => {
          const updated = [...prev];
          updated[i] = { ...updated[i], status: 'running', progress: 50 };
          return updated;
        });

        await new Promise(resolve => setTimeout(resolve, 2000));
        
        setAgentStatuses(prev => {
          const updated = [...prev];
          updated[i] = { ...updated[i], status: 'completed', progress: 100 };
          return updated;
        });
      }

      // Generate report (analysis results will be fetched from backend storage)
      try {
        const report = await generateReportMutation.mutateAsync({ 
          taskId: analysisResult.taskId,
        });
        setReportMarkdown(report.markdown);
      } catch (error) {
        console.error('Report generation failed:', error);
        // Use fallback report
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
                <div className="space-y-2">
                  <label className="text-sm font-medium">命题描述</label>
                  <Textarea
                    placeholder="例如：我们是一家SaaS公司，想要进入欧洲市场。请分析这个战略的可行性和风险..."
                    value={proposition}
                    onChange={(e) => setProposition(e.target.value)}
                    disabled={isAnalyzing}
                    className="min-h-32"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">行业分类</label>
                  <Input
                    placeholder="例如：SaaS、制造业、零售等"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    disabled={isAnalyzing}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">市场规模（可选）</label>
                  <Input
                    placeholder="例如：$1B、¥100M 等"
                    value={marketSize}
                    onChange={(e) => setMarketSize(e.target.value)}
                    disabled={isAnalyzing}
                  />
                </div>

                <Button
                  onClick={handleStartAnalysis}
                  disabled={!proposition.trim() || isAnalyzing}
                  size="lg"
                  className="w-full"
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
              <div className="space-y-4">
                {/* Task Info */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>分析任务</CardTitle>
                        <CardDescription className="mt-2">
                          {currentTask.proposition}
                        </CardDescription>
                      </div>
                      <Badge
                        variant={
                          currentTask.status === 'completed'
                            ? 'default'
                            : currentTask.status === 'failed'
                            ? 'destructive'
                            : 'secondary'
                        }
                      >
                        {currentTask.status === 'running' && '进行中'}
                        {currentTask.status === 'completed' && '已完成'}
                        {currentTask.status === 'failed' && '失败'}
                        {currentTask.status === 'pending' && '待处理'}
                      </Badge>
                    </div>
                  </CardHeader>
                </Card>

                {/* Agent Progress */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {agentStatuses.map(agent => (
                    <Card key={agent.id}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {agent.icon}
                            <div>
                              <CardTitle className="text-base">{agent.name}</CardTitle>
                              <CardDescription className="text-xs">
                                {agent.id}
                              </CardDescription>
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
                            {agent.status === 'running' && '运行中'}
                            {agent.status === 'completed' && '完成'}
                            {agent.status === 'pending' && '待处理'}
                            {agent.status === 'failed' && '失败'}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <p className="text-sm text-muted-foreground">
                          {agent.description}
                        </p>
                        <div className="w-full bg-secondary rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all duration-300"
                            style={{ width: `${agent.progress}%` }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground text-right">
                          {agent.progress}%
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground">
                    暂无进行中的分析任务
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Report Tab */}
          <TabsContent value="report" className="space-y-4">
            {currentTask && currentTask.status === 'completed' && reportMarkdown ? (
              <ReportPreview 
                reportId={currentTask.id}
                markdown={reportMarkdown}
                title={currentTask.proposition}
                generatedAt={Date.now()}
              />
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground">
                    {currentTask ? '分析进行中，请等待完成后查看报告' : '暂无已完成的分析任务'}
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-4">
            {analysisHistory.length > 0 ? (
              <div className="space-y-2">
                {analysisHistory.map(task => (
                  <Card key={task.id} className="cursor-pointer hover:bg-accent transition-colors">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="font-medium">{task.proposition}</p>
                          <p className="text-sm text-muted-foreground">
                            {task.createdAt.toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {task.completedAt && (
                            <p className="text-sm text-muted-foreground">
                              耗时 {Math.round((task.completedAt.getTime() - task.createdAt.getTime()) / 1000)}s
                            </p>
                          )}
                          <Badge
                            variant={
                              task.status === 'completed'
                                ? 'default'
                                : task.status === 'failed'
                                ? 'destructive'
                                : 'secondary'
                            }
                          >
                            {task.status === 'completed' && '已完成'}
                            {task.status === 'failed' && '失败'}
                            {task.status === 'pending' && '待处理'}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground">
                    暂无分析历史
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
