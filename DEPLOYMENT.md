# 战略分析引擎 V5.0 - 部署与使用指南

## 1. 快速开始

### 1.1 系统要求

- **Node.js**：v22.13.0+
- **pnpm**：v9.0+
- **MySQL/TiDB**：5.7+
- **浏览器**：Chrome/Safari/Firefox 最新版本

### 1.2 本地开发环境搭建

```bash
# 1. 克隆项目
gh repo clone strategic-analysis-engine-v5

# 2. 进入项目目录
cd strategic-analysis-engine-v5

# 3. 安装依赖
pnpm install

# 4. 配置环境变量
cp .env.example .env
# 编辑 .env 文件，填入以下必要信息：
# - DATABASE_URL: 数据库连接字符串
# - JWT_SECRET: JWT 签名密钥
# - VITE_APP_ID: OAuth 应用 ID
# - OAUTH_SERVER_URL: OAuth 服务器地址

# 5. 初始化数据库
pnpm drizzle-kit generate
# 在 Manus 管理界面执行生成的 SQL 迁移

# 6. 启动开发服务器
pnpm dev

# 7. 打开浏览器
# 访问 http://localhost:3000
```

## 2. 系统使用指南

### 2.1 首次登录

1. 打开应用首页
2. 点击"登录"按钮
3. 使用 Manus 账号进行 OAuth 认证
4. 系统自动创建用户账户

### 2.2 创建新分析

1. 进入 Dashboard
2. 点击"新建分析"标签页
3. 填写以下信息：
   - **命题描述**：描述你的战略问题或业务挑战
   - **行业分类**：选择相关行业（SaaS、制造业、零售等）
   - **市场规模**（可选）：输入目标市场规模（如 $1B、¥100M）

4. 点击"开始分析"按钮

### 2.3 监控分析进度

1. 在"分析进度"标签页查看实时进度
2. 六大智能体面板显示各自的分析状态：
   - **M1 市场与客户洞察**：客户需求、市场机会
   - **M2 宏观环境与行业趋势**：环境威胁、行业趋势
   - **M3 价值链分析**：内部能力、竞争优势
   - **M4 竞争分析**：竞争对手评估、相对地位
   - **M5 战略选择**：战略方案、可行性评估
   - **M6 实施路线图**：实施阶段、行动计划

3. 点击各面板查看详细分析结果

### 2.4 人类仲裁（可选）

如果系统检测到多个智能体的意见冲突：

1. 在"仲裁面板"中查看待处理的仲裁请求
2. 阅读各智能体的观点与理由
3. 选择支持的方案或提交自己的意见
4. 点击"提交决策"

### 2.5 生成与导出报告

1. 分析完成后，进入"报告"标签页
2. 点击"生成报告"按钮
3. 选择导出格式：
   - **Markdown**：用于编辑和版本控制
   - **HTML**：用于网页浏览和分享

4. 点击"下载报告"
5. （可选）点击"分享"生成分享链接

### 2.6 查看分析历史

1. 进入"分析历史"标签页
2. 查看所有历史分析记录
3. 点击任何记录查看详细结果
4. 支持按日期、行业、状态筛选

## 3. 高级功能

### 3.1 知识图谱可视化

1. 在任何分析页面点击"知识图谱"按钮
2. 查看实体和关系的网络图
3. 支持的交互：
   - **拖拽**：移动节点位置
   - **缩放**：鼠标滚轮放大/缩小
   - **点击**：查看节点详细信息
   - **搜索**：快速定位特定实体

### 3.2 协作日志

1. 在分析进度页面查看"协作日志"
2. 实时查看六大智能体的协作过程：
   - 任务分配
   - 分析进度
   - 冲突检测
   - 协商投票
   - 共识达成

### 3.3 质量反馈

1. 分析完成后，在"质量评估"面板提交反馈
2. 评分维度：
   - **完整性**：分析是否涵盖所有关键维度
   - **准确性**：分析结果与实际情况的符合度
   - **可用性**：分析结果对决策的帮助程度

3. 提交的反馈用于持续优化系统

## 4. 部署到生产环境

### 4.1 Manus 云平台部署

#### 步骤 1：准备代码仓库

```bash
# 确保代码已提交到 GitHub
git add .
git commit -m "Prepare for production deployment"
git push origin main
```

#### 步骤 2：在 Manus 管理界面创建项目

1. 登录 Manus 管理界面
2. 点击"创建新项目"
3. 选择"Web 应用"模板
4. 连接 GitHub 仓库
5. 选择分支（通常是 main）

#### 步骤 3：配置环境变量

1. 进入项目设置 → 环境变量
2. 添加以下必要的环境变量：
   - `DATABASE_URL`：生产数据库连接字符串
   - `JWT_SECRET`：生产 JWT 密钥
   - `VITE_APP_ID`：OAuth 应用 ID
   - `OAUTH_SERVER_URL`：OAuth 服务器地址
   - `BUILT_IN_FORGE_API_KEY`：Manus API 密钥

#### 步骤 4：配置自定义域名（可选）

1. 进入项目设置 → 域名
2. 点击"添加自定义域名"
3. 输入你的域名（如 analysis.example.com）
4. 按照提示配置 DNS 记录

#### 步骤 5：部署

1. 点击"Publish"按钮
2. 系统自动构建和部署
3. 等待部署完成（通常 2-5 分钟）
4. 访问生成的 URL 或自定义域名

### 4.2 自托管部署（Docker）

```dockerfile
# Dockerfile
FROM node:22-alpine

WORKDIR /app

# 安装依赖
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

# 复制源代码
COPY . .

# 构建
RUN pnpm build

# 暴露端口
EXPOSE 3000

# 启动
CMD ["pnpm", "start"]
```

```bash
# 构建和运行 Docker 镜像
docker build -t strategic-analysis-engine .
docker run -p 3000:3000 \
  -e DATABASE_URL="mysql://..." \
  -e JWT_SECRET="..." \
  strategic-analysis-engine
```

### 4.3 环境变量配置清单

| 变量名 | 说明 | 示例 |
|--------|------|------|
| `DATABASE_URL` | 数据库连接字符串 | `mysql://user:pass@host:3306/db` |
| `JWT_SECRET` | JWT 签名密钥 | `your-secret-key-here` |
| `VITE_APP_ID` | OAuth 应用 ID | `app_xxxxx` |
| `OAUTH_SERVER_URL` | OAuth 服务器地址 | `https://api.manus.im` |
| `VITE_OAUTH_PORTAL_URL` | OAuth 门户 URL | `https://oauth.manus.im` |
| `BUILT_IN_FORGE_API_URL` | Manus API 地址 | `https://api.manus.im` |
| `BUILT_IN_FORGE_API_KEY` | Manus API 密钥 | `key_xxxxx` |
| `NODE_ENV` | 环境（development/production） | `production` |

## 5. 监控与维护

### 5.1 健康检查

```bash
# 检查 API 健康状态
curl https://your-domain.com/api/health

# 预期响应
{
  "status": "ok",
  "timestamp": "2026-04-30T15:00:00Z"
}
```

### 5.2 查看日志

```bash
# 在 Manus 管理界面
1. 进入项目 → Dashboard
2. 点击"日志"标签
3. 选择日志类型：
   - 服务器日志（devserver.log）
   - 浏览器日志（browserConsole.log）
   - 网络请求日志（networkRequests.log）
```

### 5.3 性能监控

1. 进入项目 → Dashboard → 分析
2. 查看关键指标：
   - 日活跃用户数 (DAU)
   - API 平均响应时间
   - 错误率
   - 数据库查询耗时

### 5.4 备份与恢复

```bash
# 备份数据库
mysqldump -u user -p database_name > backup.sql

# 恢复数据库
mysql -u user -p database_name < backup.sql
```

## 6. 故障排查

### 问题 1：无法连接数据库

**症状**：应用启动失败，显示"Database connection error"

**解决方案**：
1. 检查 `DATABASE_URL` 环境变量是否正确
2. 确认数据库服务器是否运行
3. 验证网络连接和防火墙设置
4. 检查数据库用户权限

### 问题 2：OAuth 登录失败

**症状**：登录页面显示"OAuth error"

**解决方案**：
1. 验证 `VITE_APP_ID` 和 `OAUTH_SERVER_URL` 是否正确
2. 检查 OAuth 应用的回调 URL 配置
3. 确认 OAuth 服务器是否可访问
4. 查看浏览器控制台的详细错误信息

### 问题 3：分析任务超时

**症状**：分析进度卡住，最终显示"Timeout"

**解决方案**：
1. 检查服务器日志中的错误信息
2. 尝试重新启动分析任务
3. 检查数据库性能（查询耗时）
4. 增加任务超时时间（在 `server/agents/BaseAgent.ts` 中配置）

### 问题 4：报告导出失败

**症状**：点击"下载报告"无反应或显示错误

**解决方案**：
1. 检查浏览器控制台的错误信息
2. 确认报告已完全生成
3. 检查服务器磁盘空间
4. 尝试使用不同的浏览器

## 7. 性能优化建议

### 7.1 前端优化

- 启用浏览器缓存：在 `client/index.html` 中设置 Cache-Control 头
- 使用 CDN 分发静态资源
- 实现图片懒加载
- 使用代码分割减少初始加载体积

### 7.2 后端优化

- 启用数据库查询缓存
- 实现 API 响应缓存（Redis）
- 优化知识图谱查询性能
- 使用数据库连接池

### 7.3 数据库优化

- 为频繁查询的字段添加索引
- 定期清理过期数据
- 使用分区表处理大数据集
- 定期执行数据库维护任务

## 8. 安全最佳实践

### 8.1 数据保护

- 启用 HTTPS/TLS
- 使用强密码和 JWT 密钥
- 定期备份数据
- 实现数据加密存储

### 8.2 访问控制

- 使用强认证机制（OAuth 2.0）
- 实现基于角色的访问控制 (RBAC)
- 定期审计用户权限
- 监控异常登录活动

### 8.3 API 安全

- 实现 API 速率限制
- 使用 API 密钥管理
- 验证所有输入数据
- 记录所有 API 调用

## 9. 常见问题 (FAQ)

**Q: 系统支持多少个并发用户？**
A: 当前配置支持 100+ 并发用户。如需更高并发，可通过增加服务器资源或使用负载均衡来扩展。

**Q: 分析通常需要多长时间？**
A: 平均分析时间为 10-30 秒，具体取决于命题复杂度和数据可用性。

**Q: 可以自定义分析维度吗？**
A: 目前系统提供的六大智能体（M1-M6）覆盖了标准的战略分析维度。未来版本将支持自定义分析模块。

**Q: 如何导出分析历史？**
A: 在"分析历史"页面选择要导出的记录，点击"导出"按钮即可下载为 CSV 或 JSON 格式。

**Q: 系统是否支持团队协作？**
A: 当前版本支持单用户分析。多用户协作功能计划在下一个版本实现。

## 10. 获取帮助

- **文档**：查看项目 README.md 和 ARCHITECTURE.md
- **问题反馈**：提交 GitHub Issue
- **邮件支持**：contact@example.com
- **社区论坛**：https://community.example.com

---

**文档版本**：1.0  
**最后更新**：2026-04-30  
**维护者**：战略分析引擎团队
