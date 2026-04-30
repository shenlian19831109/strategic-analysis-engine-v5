/**
 * Report Preview and Download Component
 * 
 * Displays analysis report with preview and export options
 */

import React, { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Download, Share2, Eye, FileText } from 'lucide-react';

interface ReportPreviewProps {
  reportId: string;
  markdown: string;
  title: string;
  generatedAt: number;
}

export const ReportPreview: React.FC<ReportPreviewProps> = ({
  reportId,
  markdown,
  title,
  generatedAt,
}) => {
  const [exportFormat, setExportFormat] = useState<'markdown' | 'html'>('markdown');
  const [isExporting, setIsExporting] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  // Mutations
  const shareReportMutation = trpc.report.shareReport.useMutation({
    onSuccess: (data) => {
      setShareUrl(data.shareUrl);
    },
  });

  const handleExport = async () => {
    setIsExporting(true);
    try {
      if (exportFormat === 'markdown') {
        // Direct export to Markdown
        const filename = `${title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.md`;
        downloadFile(markdown, filename, 'text/markdown');
      } else if (exportFormat === 'html') {
        // Convert Markdown to HTML
        let html = markdown;
        
        // Convert markdown headings
        html = html.replace(/^### (.*?)$/gm, '<h3>$1</h3>');
        html = html.replace(/^## (.*?)$/gm, '<h2>$1</h2>');
        html = html.replace(/^# (.*?)$/gm, '<h1>$1</h1>');
        
        // Convert bold
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        // Convert italic
        html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
        
        // Convert line breaks
        html = html.replace(/\n\n/g, '</p><p>');
        html = html.replace(/\n/g, '<br>');
        
        // Wrap in HTML template
        const htmlContent = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 900px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f5f5f5;
    }
    h1, h2, h3 {
      color: #2c3e50;
      margin-top: 20px;
      margin-bottom: 10px;
    }
    h1 {
      border-bottom: 3px solid #3498db;
      padding-bottom: 10px;
    }
    p {
      margin: 10px 0;
    }
    strong {
      color: #e74c3c;
      font-weight: bold;
    }
    em {
      font-style: italic;
      color: #27ae60;
    }
    code {
      background-color: #ecf0f1;
      padding: 2px 6px;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
    }
    pre {
      background-color: #2c3e50;
      color: #ecf0f1;
      padding: 15px;
      border-radius: 5px;
      overflow-x: auto;
    }
    table {
      border-collapse: collapse;
      width: 100%;
      margin: 15px 0;
    }
    table, th, td {
      border: 1px solid #ddd;
    }
    th, td {
      padding: 12px;
      text-align: left;
    }
    th {
      background-color: #3498db;
      color: white;
    }
  </style>
</head>
<body>
  <p>${html}</p>
</body>
</html>`;
        
        const filename = `${title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.html`;
        downloadFile(htmlContent, filename, 'text/html');
      }
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    try {
      await shareReportMutation.mutateAsync({
        reportId,
        shareWith: [],
        expiresIn: 7 * 24 * 60 * 60, // 7 days
      });
    } catch (error) {
      console.error('Share failed:', error);
      alert('分享失败，请重试');
    }
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  // Parse markdown to HTML for preview
  const renderMarkdown = (md: string) => {
    let html = md
      .replace(/^# (.*?)$/gm, '<h1 class="text-3xl font-bold mt-6 mb-4">$1</h1>')
      .replace(/^## (.*?)$/gm, '<h2 class="text-2xl font-bold mt-5 mb-3">$1</h2>')
      .replace(/^### (.*?)$/gm, '<h3 class="text-xl font-bold mt-4 mb-2">$1</h3>')
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
      .replace(/\n\n/g, '</p><p class="mb-4">')
      .replace(/\n/g, '<br>')
      .replace(/\| (.*?) \|/g, '<tr><td class="border px-2 py-1">$1</td></tr>');

    return `<div class="prose prose-sm max-w-none"><p class="mb-4">${html}</p></div>`;
  };

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                {title}
              </CardTitle>
              <CardDescription>
                生成于 {new Date(generatedAt).toLocaleString('zh-CN')}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleShare}
                disabled={shareReportMutation.isPending}
              >
                <Share2 className="w-4 h-4 mr-2" />
                分享
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Export Options */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">导出选项</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">
              选择导出格式
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['markdown', 'html'] as const).map((format) => (
                <Button
                  key={format}
                  variant={exportFormat === format ? 'default' : 'outline'}
                  onClick={() => setExportFormat(format)}
                  className="w-full"
                >
                  {format === 'markdown' && 'Markdown'}
                  {format === 'html' && 'HTML'}
                </Button>
              ))}
            </div>
          </div>

          <Button
            onClick={handleExport}
            disabled={isExporting}
            className="w-full"
          >
            <Download className="w-4 h-4 mr-2" />
            {isExporting ? '导出中...' : '下载报告'}
          </Button>
        </CardContent>
      </Card>

      {/* Share Link */}
      {shareUrl && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-base text-green-900">分享链接已生成</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={shareUrl}
                readOnly
                className="flex-1 px-3 py-2 border border-input rounded-md text-sm"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(shareUrl);
                }}
              >
                复制
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              链接将在 7 天后过期
            </p>
          </CardContent>
        </Card>
      )}

      {/* Report Preview */}
      <Tabs defaultValue="preview" className="w-full">
        <TabsList>
          <TabsTrigger value="preview">
            <Eye className="w-4 h-4 mr-2" />
            预览
          </TabsTrigger>
          <TabsTrigger value="markdown">
            <FileText className="w-4 h-4 mr-2" />
            Markdown
          </TabsTrigger>
        </TabsList>

        <TabsContent value="preview">
          <Card>
            <CardContent className="pt-6">
              <div
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(markdown) }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="markdown">
          <Card>
            <CardContent className="pt-6">
              <pre className="bg-muted p-4 rounded-lg overflow-auto max-h-96 text-xs">
                <code>{markdown}</code>
              </pre>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Report Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">报告统计</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">字符数</p>
              <p className="text-lg font-bold">{markdown.length}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">行数</p>
              <p className="text-lg font-bold">{markdown.split('\n').length}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">节数</p>
              <p className="text-lg font-bold">{(markdown.match(/^## /gm) || []).length}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
