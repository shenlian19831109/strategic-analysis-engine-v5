/**
 * Knowledge Graph Page
 * 
 * Displays the strategic analysis knowledge graph
 */

import { useState } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import DashboardLayout from '@/components/DashboardLayout';
import { KnowledgeGraphVisualization } from '@/components/KnowledgeGraphVisualization';
import { Network, RefreshCw, Download } from 'lucide-react';

interface Entity {
  id: string;
  name: string;
  type: string;
  weight: number;
  description?: string;
}

interface Relation {
  source: string;
  target: string;
  type: string;
  weight: number;
  confidence: number;
}

export default function KnowledgeGraph() {
  const { user } = useAuth();
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Mock knowledge graph data
  const mockData = {
    entities: [
      { id: 'market_1', name: '欧洲市场', type: 'market', weight: 0.9, description: '欧洲 SaaS 市场' },
      { id: 'customer_1', name: '中型企业', type: 'customer', weight: 0.8, description: '100-500 员工' },
      { id: 'competitor_1', name: '竞争对手 A', type: 'competitor', weight: 0.7, description: '市场领导者' },
      { id: 'trend_1', name: 'AI 自动化', type: 'trend', weight: 0.85, description: '行业趋势' },
      { id: 'capability_1', name: '数据分析', type: 'capability', weight: 0.75, description: '内部能力' },
      { id: 'risk_1', name: '监管风险', type: 'risk', weight: 0.6, description: 'GDPR 合规' },
      { id: 'opportunity_1', name: '市场机会', type: 'opportunity', weight: 0.8, description: '新兴市场' },
      { id: 'strength_1', name: '技术优势', type: 'strength', weight: 0.85, description: '核心竞争力' },
    ],
    relations: [
      { source: 'market_1', target: 'customer_1', type: 'contains', weight: 0.9, confidence: 0.95 },
      { source: 'customer_1', target: 'competitor_1', type: 'competes_with', weight: 0.8, confidence: 0.85 },
      { source: 'trend_1', target: 'market_1', type: 'affects', weight: 0.85, confidence: 0.9 },
      { source: 'capability_1', target: 'trend_1', type: 'enables', weight: 0.7, confidence: 0.75 },
      { source: 'risk_1', target: 'market_1', type: 'threatens', weight: 0.6, confidence: 0.7 },
      { source: 'opportunity_1', target: 'market_1', type: 'in', weight: 0.8, confidence: 0.85 },
      { source: 'strength_1', target: 'capability_1', type: 'supports', weight: 0.85, confidence: 0.9 },
    ],
  };

  const handleRefresh = () => {
    // In a real app, this would fetch from the server
    console.log('Refreshing knowledge graph...');
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(mockData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `knowledge-graph-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const getEntityTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'market': 'bg-blue-100 text-blue-800',
      'customer': 'bg-green-100 text-green-800',
      'competitor': 'bg-red-100 text-red-800',
      'trend': 'bg-purple-100 text-purple-800',
      'capability': 'bg-yellow-100 text-yellow-800',
      'risk': 'bg-orange-100 text-orange-800',
      'opportunity': 'bg-cyan-100 text-cyan-800',
      'strength': 'bg-indigo-100 text-indigo-800',
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const getEntityTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'market': '市场',
      'customer': '客户',
      'competitor': '竞争对手',
      'trend': '趋势',
      'capability': '能力',
      'risk': '风险',
      'opportunity': '机会',
      'strength': '优势',
    };
    return labels[type] || type;
  };

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-8 p-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">知识图谱</h1>
          <p className="text-muted-foreground">
            战略分析中的实体、关系和权重可视化
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant={autoRefresh ? 'default' : 'outline'}>
              {autoRefresh ? '自动更新' : '手动更新'}
            </Badge>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleRefresh}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              刷新
            </Button>
            <Button
              onClick={handleExport}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              导出
            </Button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">实体总数</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockData.entities.length}</div>
              <p className="text-xs text-muted-foreground">个实体</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">关系总数</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockData.relations.length}</div>
              <p className="text-xs text-muted-foreground">条关系</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">平均权重</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(
                  mockData.entities.reduce((sum, e) => sum + e.weight, 0) /
                  mockData.entities.length
                ).toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">实体权重</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">平均置信度</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(
                  mockData.relations.reduce((sum, r) => sum + r.confidence, 0) /
                  mockData.relations.length
                ).toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">关系置信度</p>
            </CardContent>
          </Card>
        </div>

        {/* Knowledge Graph Visualization */}
        <KnowledgeGraphVisualization data={mockData} />

        {/* Entity Details */}
        <div className="grid grid-cols-2 gap-4">
          {/* Entity List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">实体列表</CardTitle>
              <CardDescription>
                点击选择实体查看详情
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {mockData.entities.map((entity) => (
                <div
                  key={entity.id}
                  onClick={() => setSelectedEntity(entity)}
                  className={`p-3 rounded-lg cursor-pointer border-2 transition-all ${
                    selectedEntity?.id === entity.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-transparent hover:bg-muted'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm">{entity.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {entity.description}
                      </p>
                    </div>
                    <Badge className={getEntityTypeColor(entity.type)}>
                      {getEntityTypeLabel(entity.type)}
                    </Badge>
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">
                    权重: {entity.weight.toFixed(2)}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Entity Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">实体详情</CardTitle>
              <CardDescription>
                {selectedEntity ? `${selectedEntity.name}` : '选择实体查看详情'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedEntity ? (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-sm mb-1">名称</h4>
                    <p className="text-sm text-muted-foreground">{selectedEntity.name}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-1">类型</h4>
                    <Badge className={getEntityTypeColor(selectedEntity.type)}>
                      {getEntityTypeLabel(selectedEntity.type)}
                    </Badge>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-1">权重</h4>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${selectedEntity.weight * 100}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {(selectedEntity.weight * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-1">描述</h4>
                    <p className="text-sm text-muted-foreground">
                      {selectedEntity.description || '无描述'}
                    </p>
                  </div>

                  {/* Related Relations */}
                  <div>
                    <h4 className="font-semibold text-sm mb-2">相关关系</h4>
                    <div className="space-y-2">
                      {mockData.relations
                        .filter(
                          (r) =>
                            r.source === selectedEntity.id ||
                            r.target === selectedEntity.id
                        )
                        .map((relation, idx) => {
                          const isSource = relation.source === selectedEntity.id;
                          const otherEntity = mockData.entities.find(
                            (e) =>
                              e.id ===
                              (isSource ? relation.target : relation.source)
                          );
                          return (
                            <div
                              key={idx}
                              className="p-2 bg-muted rounded text-xs"
                            >
                              <p className="font-semibold">
                                {isSource ? '→' : '←'} {relation.type}
                              </p>
                              <p className="text-muted-foreground">
                                {otherEntity?.name}
                              </p>
                              <p className="text-muted-foreground">
                                权重: {relation.weight.toFixed(2)}, 置信度:{' '}
                                {relation.confidence.toFixed(2)}
                              </p>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  选择左侧实体查看详情
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
