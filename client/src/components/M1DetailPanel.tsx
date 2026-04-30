/**
 * M1 Detailed Analysis Panel
 * 
 * Displays detailed market and customer insights from M1 agent
 */

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertCircle, TrendingUp, Users, Lightbulb } from 'lucide-react';

interface M1AnalysisData {
  jobsToBeDone?: string[];
  kanoAnalysis?: {
    mustHaves?: string[];
    performers?: string[];
    delighters?: string[];
  };
  painPoints?: string[];
  delightPoints?: string[];
  customerSegments?: {
    name: string;
    size: string;
    characteristics: string[];
  }[];
  insights?: string[];
}

interface M1DetailPanelProps {
  data?: M1AnalysisData;
  isLoading?: boolean;
}

export const M1DetailPanel: React.FC<M1DetailPanelProps> = ({
  data,
  isLoading = false,
}) => {
  const [selectedSegment, setSelectedSegment] = useState<number>(0);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">加载中...</p>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">暂无数据</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5" />
            M1: 市场与客户洞察
          </CardTitle>
          <CardDescription>
            深度分析客户需求、市场机会和竞争格局
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="jtbd" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="jtbd">待完成工作</TabsTrigger>
          <TabsTrigger value="kano">Kano 模型</TabsTrigger>
          <TabsTrigger value="pain">痛点/爽点</TabsTrigger>
          <TabsTrigger value="segments">客户分段</TabsTrigger>
        </TabsList>

        {/* JTBD Tab */}
        <TabsContent value="jtbd" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">待完成工作 (Jobs to be Done)</CardTitle>
              <CardDescription>
                客户真正想要完成的核心工作
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.jobsToBeDone && data.jobsToBeDone.length > 0 ? (
                data.jobsToBeDone.map((job, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                    <TrendingUp className="w-4 h-4 mt-1 text-blue-500 flex-shrink-0" />
                    <p className="text-sm">{job}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">暂无数据</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Kano Tab */}
        <TabsContent value="kano" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Kano 模型分析</CardTitle>
              <CardDescription>
                按功能类型分类客户需求
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.kanoAnalysis ? (
                <>
                  {data.kanoAnalysis.mustHaves && data.kanoAnalysis.mustHaves.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                        <Badge variant="destructive">必需</Badge>
                        必须具备的功能
                      </h4>
                      <div className="space-y-2">
                        {data.kanoAnalysis.mustHaves.map((item, idx) => (
                          <p key={idx} className="text-sm text-muted-foreground">• {item}</p>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.kanoAnalysis.performers && data.kanoAnalysis.performers.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                        <Badge variant="secondary">性能</Badge>
                        性能型功能
                      </h4>
                      <div className="space-y-2">
                        {data.kanoAnalysis.performers.map((item, idx) => (
                          <p key={idx} className="text-sm text-muted-foreground">• {item}</p>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.kanoAnalysis.delighters && data.kanoAnalysis.delighters.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                        <Badge variant="default">惊喜</Badge>
                        惊喜型功能
                      </h4>
                      <div className="space-y-2">
                        {data.kanoAnalysis.delighters.map((item, idx) => (
                          <p key={idx} className="text-sm text-muted-foreground">• {item}</p>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">暂无数据</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pain/Delight Tab */}
        <TabsContent value="pain" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                  痛点
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {data.painPoints && data.painPoints.length > 0 ? (
                  data.painPoints.map((point, idx) => (
                    <div key={idx} className="text-sm p-2 bg-red-50 rounded border border-red-200">
                      {point}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">暂无数据</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-yellow-500" />
                  爽点
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {data.delightPoints && data.delightPoints.length > 0 ? (
                  data.delightPoints.map((point, idx) => (
                    <div key={idx} className="text-sm p-2 bg-yellow-50 rounded border border-yellow-200">
                      {point}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">暂无数据</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Customer Segments Tab */}
        <TabsContent value="segments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="w-4 h-4" />
                客户分段
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.customerSegments && data.customerSegments.length > 0 ? (
                <>
                  <div className="flex gap-2 flex-wrap">
                    {data.customerSegments.map((segment, idx) => (
                      <Badge
                        key={idx}
                        variant={selectedSegment === idx ? 'default' : 'outline'}
                        className="cursor-pointer"
                        onClick={() => setSelectedSegment(idx)}
                      >
                        {segment.name}
                      </Badge>
                    ))}
                  </div>

                  {data.customerSegments[selectedSegment] && (
                    <div className="p-4 bg-muted rounded-lg space-y-3">
                      <div>
                        <h4 className="font-semibold text-sm mb-1">分段名称</h4>
                        <p className="text-sm">{data.customerSegments[selectedSegment].name}</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm mb-1">市场规模</h4>
                        <p className="text-sm">{data.customerSegments[selectedSegment].size}</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm mb-2">特征</h4>
                        <div className="space-y-1">
                          {data.customerSegments[selectedSegment].characteristics.map((char, idx) => (
                            <p key={idx} className="text-sm text-muted-foreground">• {char}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">暂无数据</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Key Insights */}
      {data.insights && data.insights.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">关键洞察</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.insights.map((insight, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <Lightbulb className="w-4 h-4 mt-1 text-blue-600 flex-shrink-0" />
                <p className="text-sm">{insight}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
