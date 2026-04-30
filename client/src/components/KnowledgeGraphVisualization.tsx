/**
 * Knowledge Graph Visualization Component
 * 
 * Displays the strategic analysis knowledge graph with entities and relationships
 */

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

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

interface KnowledgeGraphData {
  entities: Entity[];
  relations: Relation[];
}

interface KnowledgeGraphVisualizationProps {
  data?: KnowledgeGraphData;
  isLoading?: boolean;
}

export const KnowledgeGraphVisualization: React.FC<KnowledgeGraphVisualizationProps> = ({
  data,
  isLoading = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
  const [hoveredEntity, setHoveredEntity] = useState<string | null>(null);

  // Mock data for demonstration
  const mockData: KnowledgeGraphData = {
    entities: [
      { id: 'market_1', name: '欧洲市场', type: 'market', weight: 0.9, description: '欧洲 SaaS 市场' },
      { id: 'customer_1', name: '中型企业', type: 'customer', weight: 0.8, description: '100-500 员工' },
      { id: 'competitor_1', name: '竞争对手 A', type: 'competitor', weight: 0.7, description: '市场领导者' },
      { id: 'trend_1', name: 'AI 自动化', type: 'trend', weight: 0.85, description: '行业趋势' },
      { id: 'capability_1', name: '数据分析', type: 'capability', weight: 0.75, description: '内部能力' },
      { id: 'risk_1', name: '监管风险', type: 'risk', weight: 0.6, description: 'GDPR 合规' },
    ],
    relations: [
      { source: 'market_1', target: 'customer_1', type: 'contains', weight: 0.9, confidence: 0.95 },
      { source: 'customer_1', target: 'competitor_1', type: 'competes_with', weight: 0.8, confidence: 0.85 },
      { source: 'trend_1', target: 'market_1', type: 'affects', weight: 0.85, confidence: 0.9 },
      { source: 'capability_1', target: 'trend_1', type: 'enables', weight: 0.7, confidence: 0.75 },
      { source: 'risk_1', target: 'market_1', type: 'threatens', weight: 0.6, confidence: 0.7 },
    ],
  };

  const displayData = data || mockData;

  // Draw knowledge graph
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Apply transformations
    ctx.save();
    ctx.translate(panX, panY);
    ctx.scale(zoom, zoom);

    // Calculate positions using simple force-directed layout
    const positions: Record<string, { x: number; y: number }> = {};
    const centerX = canvas.width / (2 * zoom);
    const centerY = canvas.height / (2 * zoom);

    displayData.entities.forEach((entity, index) => {
      const angle = (index / displayData.entities.length) * Math.PI * 2;
      const radius = 150;
      positions[entity.id] = {
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius,
      };
    });

    // Draw relations
    ctx.strokeStyle = '#cccccc';
    ctx.lineWidth = 1;

    displayData.relations.forEach((relation) => {
      const from = positions[relation.source];
      const to = positions[relation.target];

      if (from && to) {
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();

        // Draw arrow
        const angle = Math.atan2(to.y - from.y, to.x - from.x);
        const arrowSize = 10;
        ctx.beginPath();
        ctx.moveTo(to.x, to.y);
        ctx.lineTo(to.x - arrowSize * Math.cos(angle - Math.PI / 6), to.y - arrowSize * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(to.x - arrowSize * Math.cos(angle + Math.PI / 6), to.y - arrowSize * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fillStyle = '#cccccc';
        ctx.fill();
      }
    });

    // Draw entities
    displayData.entities.forEach((entity) => {
      const pos = positions[entity.id];
      if (!pos) return;

      const radius = 25 + entity.weight * 15;
      const isSelected = selectedEntity?.id === entity.id;
      const isHovered = hoveredEntity === entity.id;

      // Draw circle
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = isSelected
        ? '#3b82f6'
        : isHovered
          ? '#60a5fa'
          : getEntityColor(entity.type);
      ctx.fill();

      // Draw border
      ctx.strokeStyle = isSelected ? '#1e40af' : '#999999';
      ctx.lineWidth = isSelected ? 3 : 1;
      ctx.stroke();

      // Draw text
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(entity.name, pos.x, pos.y);
    });

    ctx.restore();
  }, [displayData, zoom, panX, panY, selectedEntity, hoveredEntity]);

  const getEntityColor = (type: string): string => {
    const colors: Record<string, string> = {
      market: '#fbbf24',
      customer: '#60a5fa',
      competitor: '#ef4444',
      trend: '#8b5cf6',
      capability: '#10b981',
      risk: '#f87171',
    };
    return colors[type] || '#d1d5db';
  };

  const getTypeLabel = (type: string): string => {
    const labels: Record<string, string> = {
      market: '市场',
      customer: '客户',
      competitor: '竞争者',
      trend: '趋势',
      capability: '能力',
      risk: '风险',
    };
    return labels[type] || type;
  };

  return (
    <div className="w-full space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>知识图谱可视化</CardTitle>
              <CardDescription>
                战略分析的实体与关系网络
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setZoom(Math.max(0.5, zoom - 0.2))}
              >
                <ZoomOut className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setZoom(1)}
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setZoom(Math.min(2, zoom + 0.2))}
              >
                <ZoomIn className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="w-full h-96 flex items-center justify-center text-muted-foreground">
              加载知识图谱中...
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              width={800}
              height={400}
              className="w-full border border-input rounded-lg cursor-move"
              onMouseMove={(e) => {
                const canvas = canvasRef.current;
                if (!canvas) return;

                const rect = canvas.getBoundingClientRect();
                const x = (e.clientX - rect.left - panX) / zoom;
                const y = (e.clientY - rect.top - panY) / zoom;

                // Check if hovering over entity
                const hovered = displayData.entities.find((entity) => {
                  const pos = {
                    x: canvas.width / (2 * zoom) + Math.cos(displayData.entities.indexOf(entity) / displayData.entities.length * Math.PI * 2) * 150,
                    y: canvas.height / (2 * zoom) + Math.sin(displayData.entities.indexOf(entity) / displayData.entities.length * Math.PI * 2) * 150,
                  };
                  const distance = Math.sqrt((x - pos.x) ** 2 + (y - pos.y) ** 2);
                  return distance < 40;
                });

                setHoveredEntity(hovered?.id || null);
              }}
              onMouseLeave={() => setHoveredEntity(null)}
              onMouseDown={(e) => {
                const canvas = canvasRef.current;
                if (!canvas) return;

                const rect = canvas.getBoundingClientRect();
                const x = (e.clientX - rect.left - panX) / zoom;
                const y = (e.clientY - rect.top - panY) / zoom;

                // Check if clicked on entity
                const clicked = displayData.entities.find((entity) => {
                  const pos = {
                    x: canvas.width / (2 * zoom) + Math.cos(displayData.entities.indexOf(entity) / displayData.entities.length * Math.PI * 2) * 150,
                    y: canvas.height / (2 * zoom) + Math.sin(displayData.entities.indexOf(entity) / displayData.entities.length * Math.PI * 2) * 150,
                  };
                  const distance = Math.sqrt((x - pos.x) ** 2 + (y - pos.y) ** 2);
                  return distance < 40;
                });

                if (clicked) {
                  setSelectedEntity(clicked);
                } else {
                  setSelectedEntity(null);
                }
              }}
            />
          )}
        </CardContent>
      </Card>

      {/* Entity Details */}
      {selectedEntity && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: getEntityColor(selectedEntity.type) }}
              />
              {selectedEntity.name}
            </CardTitle>
            <CardDescription>
              类型: {getTypeLabel(selectedEntity.type)}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedEntity.description && (
              <div>
                <h4 className="text-sm font-medium mb-1">描述</h4>
                <p className="text-sm text-muted-foreground">
                  {selectedEntity.description}
                </p>
              </div>
            )}

            <div>
              <h4 className="text-sm font-medium mb-2">权重</h4>
              <div className="w-full bg-secondary rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full"
                  style={{ width: `${selectedEntity.weight * 100}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {(selectedEntity.weight * 100).toFixed(0)}%
              </p>
            </div>

            {/* Related Relations */}
            <div>
              <h4 className="text-sm font-medium mb-2">相关关系</h4>
              <div className="space-y-2">
                {displayData.relations
                  .filter(
                    (r) =>
                      r.source === selectedEntity.id || r.target === selectedEntity.id
                  )
                  .map((relation, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-sm p-2 bg-secondary rounded"
                    >
                      <span>
                        {relation.source === selectedEntity.id
                          ? `→ ${relation.target}`
                          : `← ${relation.source}`}
                      </span>
                      <Badge variant="outline">{relation.type}</Badge>
                    </div>
                  ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Legend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">图例</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries({
              market: '市场',
              customer: '客户',
              competitor: '竞争者',
              trend: '趋势',
              capability: '能力',
              risk: '风险',
            }).map(([type, label]) => (
              <div key={type} className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: getEntityColor(type) }}
                />
                <span className="text-sm">{label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
