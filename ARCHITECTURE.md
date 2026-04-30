# 战略分析引擎 V5.0 - 阶段一核心框架设计说明书

## 1. 系统架构总体设计

战略分析引擎 V5.0 采用**微服务 + 事件驱动 + 多智能体协作**的架构模式，核心目标是实现六大战略分析智能体（M1-M6）的自主、协作、自进化能力。

### 1.1 架构分层

系统分为四层：**表现层、应用层、服务层、数据层**。

| 层级 | 组件 | 职责 |
| :--- | :--- | :--- |
| **表现层** | React 前端 + 可视化组件 | 命题输入、智能体面板、知识图谱可视化、HumanArbiter 仲裁界面 |
| **应用层** | tRPC 路由 + 业务逻辑 | 命题解析、任务分配、报告生成、权限管理 |
| **服务层** | BaseAgent、MessageBus、GlobalMemory、四大能力模块 | 智能体生命周期、消息分发、记忆管理、协作协议 |
| **数据层** | MySQL（业务数据）、Neo4j（知识图谱）、向量数据库（语义搜索） | 持久化存储、图谱查询、向量检索 |

### 1.2 核心组件交互

```
用户输入命题
    ↓
CommandParser（命题解析器）
    ↓
AgentOrchestrator（智能体编排器）
    ↓
MessageBus（消息总线）
    ↓
[M1] [M2] [M3] [M4] [M5] [M6]（六大智能体）
    ↓
GlobalMemory（全局记忆）+ 四大能力（自知、自驱、感知、协商）
    ↓
StructuredDebateProtocol（结构化辩论）
    ↓
ReportGenerator（报告生成器）
    ↓
HumanArbiter（人类仲裁）
    ↓
最终报告输出
```

---

## 2. 数据模型设计

### 2.1 核心表结构

#### users 表（用户与权限）
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  openId VARCHAR(64) UNIQUE NOT NULL,
  name TEXT,
  email VARCHAR(320),
  role ENUM('user', 'admin') DEFAULT 'user',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  lastSignedIn TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### propositions 表（战略命题）
```sql
CREATE TABLE propositions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  parsedIntents JSON,  -- 解析后的命题意图
  assignedAgents JSON,  -- 分配的智能体列表 [M1, M2, ...]
  status ENUM('pending', 'analyzing', 'completed', 'failed') DEFAULT 'pending',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id)
);
```

#### agent_tasks 表（智能体任务）
```sql
CREATE TABLE agent_tasks (
  id INT PRIMARY KEY AUTO_INCREMENT,
  propositionId INT NOT NULL,
  agentId VARCHAR(10),  -- M1, M2, ..., M6
  taskType VARCHAR(50),  -- 'analysis', 'debate', 'synthesis'
  status ENUM('pending', 'running', 'completed', 'failed') DEFAULT 'pending',
  input JSON,  -- 任务输入数据
  output JSON,  -- 任务输出结果
  executionTime INT,  -- 执行耗时（毫秒）
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (propositionId) REFERENCES propositions(id)
);
```

#### agent_logs 表（智能体执行日志）
```sql
CREATE TABLE agent_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  taskId INT NOT NULL,
  agentId VARCHAR(10),
  capability VARCHAR(50),  -- 'self_awareness', 'autonomy', 'perception', 'negotiation'
  logType VARCHAR(50),  -- 'gap_detection', 'search', 'cross_awareness', 'debate'
  message TEXT,
  metadata JSON,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (taskId) REFERENCES agent_tasks(id)
);
```

#### kg_entities 表（知识图谱实体）
```sql
CREATE TABLE kg_entities (
  id INT PRIMARY KEY AUTO_INCREMENT,
  entityId VARCHAR(100) UNIQUE NOT NULL,
  entityType VARCHAR(50),  -- 'market', 'competitor', 'technology', etc.
  name VARCHAR(255) NOT NULL,
  description TEXT,
  attributes JSON,
  weight FLOAT DEFAULT 1.0,  -- 权重，可学习更新
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### kg_relations 表（知识图谱关系）
```sql
CREATE TABLE kg_relations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  sourceEntityId VARCHAR(100) NOT NULL,
  targetEntityId VARCHAR(100) NOT NULL,
  relationType VARCHAR(100) NOT NULL,  -- 'competes_with', 'enables', 'threatens', etc.
  weight FLOAT DEFAULT 1.0,  -- 权重，可学习更新
  confidence FLOAT DEFAULT 0.5,  -- 置信度
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (sourceEntityId) REFERENCES kg_entities(entityId),
  FOREIGN KEY (targetEntityId) REFERENCES kg_entities(entityId)
);
```

#### analysis_reports 表（分析报告）
```sql
CREATE TABLE analysis_reports (
  id INT PRIMARY KEY AUTO_INCREMENT,
  propositionId INT NOT NULL,
  reportTitle VARCHAR(255) NOT NULL,
  reportContent LONGTEXT,  -- Markdown 格式
  agentContributions JSON,  -- 各智能体的贡献部分
  humanFeedback JSON,  -- HumanArbiter 的反馈
  status ENUM('draft', 'finalized', 'archived') DEFAULT 'draft',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (propositionId) REFERENCES propositions(id)
);
```

#### human_arbiter_feedback 表（人类仲裁反馈）
```sql
CREATE TABLE human_arbiter_feedback (
  id INT PRIMARY KEY AUTO_INCREMENT,
  taskId INT NOT NULL,
  userId INT NOT NULL,
  rating INT,  -- 1-5 评分
  feedback TEXT,  -- 修正意见
  correctedOutput JSON,  -- 修正后的输出
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (taskId) REFERENCES agent_tasks(id),
  FOREIGN KEY (userId) REFERENCES users(id)
);
```

---

## 3. BaseAgent 模板设计

### 3.1 BaseAgent 类结构

```typescript
abstract class BaseAgent {
  // 基础属性
  agentId: string;  // M1, M2, ..., M6
  agentName: string;
  knowledgeGraph: KnowledgeGraph;
  globalMemory: GlobalMemory;
  messageQueue: MessageQueue;

  // 四大核心能力
  selfAwareness: MultiDimensionalGapDetector;
  autonomy: AutonomousSearchEngine;
  perception: MultiDimensionalAwareness;
  negotiation: StructuredDebateProtocol;

  // 生命周期方法
  async initialize(): Promise<void>;
  async execute(task: Task): Promise<TaskResult>;
  async finalize(): Promise<void>;

  // 能力调用方法
  async detectGaps(): Promise<GapReport>;
  async autonomousSearch(query: string): Promise<SearchResult[]>;
  async perceiveCrossModule(): Promise<CrossModuleInsight[]>;
  async negotiateWithPeers(proposal: Proposal): Promise<NegotiationResult>;

  // 事件处理
  async onMessageReceived(message: Message): Promise<void>;
  async onTaskCompleted(result: TaskResult): Promise<void>;
  async onConflictDetected(conflict: Conflict): Promise<void>;
}
```

### 3.2 BaseAgent 生命周期

1. **初始化阶段**：加载知识图谱、连接消息总线、初始化四大能力模块。
2. **执行阶段**：接收任务 → 自知检测 → 自驱搜索 → 跨模块感知 → 协商投票 → 输出结果。
3. **终止阶段**：保存执行日志、更新全局记忆、释放资源。

---

## 4. 消息总线与事件驱动

### 4.1 MessageBus 设计

消息总线负责六大智能体之间的异步通信，采用**发布-订阅**模式。

```typescript
class MessageBus {
  // 消息类型
  enum MessageType {
    TASK_ASSIGNED = 'task.assigned',
    ANALYSIS_COMPLETED = 'analysis.completed',
    GAP_DETECTED = 'gap.detected',
    SEARCH_INITIATED = 'search.initiated',
    CROSS_AWARENESS_TRIGGERED = 'perception.triggered',
    DEBATE_PROPOSAL = 'debate.proposal',
    DEBATE_VOTE = 'debate.vote',
    CONFLICT_DETECTED = 'conflict.detected',
  }

  // 核心方法
  async publish(message: Message): Promise<void>;
  async subscribe(messageType: MessageType, handler: Handler): Promise<void>;
  async unsubscribe(messageType: MessageType, handler: Handler): Promise<void>;
  async getMessageHistory(propositionId: string): Promise<Message[]>;
}
```

### 4.2 事件流示例

当 M1 智能体完成"痛点+爽点"分析后：
1. M1 发布 `ANALYSIS_COMPLETED` 事件。
2. MessageBus 将事件转发给订阅了该事件的 M2、M3、M4、M5、M6。
3. 各智能体根据 M1 的输出，触发自身的 `CROSS_AWARENESS_TRIGGERED` 事件。
4. 若检测到冲突（如 M2 的行业趋势与 M1 的市场洞察不一致），触发 `CONFLICT_DETECTED` 事件。
5. StructuredDebateProtocol 介入，发起辩论投票。

---

## 5. 全局记忆系统

### 5.1 GlobalMemory 架构

全局记忆由三层组成：**短期记忆（Session）、中期记忆（Neo4j 知识图谱）、长期记忆（向量数据库）**。

| 记忆层 | 存储介质 | 用途 | 生命周期 |
| :--- | :--- | :--- | :--- |
| **短期记忆** | Redis | 当前任务的执行上下文、消息队列 | 任务完成后清空 |
| **中期记忆** | Neo4j | 实体-关系网络、知识图谱、权重 | 持久化，支持动态更新 |
| **长期记忆** | 向量数据库 | 历史分析结果、语义相似度检索 | 持久化，支持遗忘机制 |

### 5.2 GlobalMemory 接口

```typescript
class GlobalMemory {
  // 短期记忆
  async setSessionContext(key: string, value: any): Promise<void>;
  async getSessionContext(key: string): Promise<any>;
  async clearSessionContext(): Promise<void>;

  // 中期记忆（知识图谱）
  async addEntity(entity: Entity): Promise<void>;
  async addRelation(relation: Relation): Promise<void>;
  async queryEntities(query: string): Promise<Entity[]>;
  async queryRelations(sourceId: string, targetId: string): Promise<Relation[]>;
  async updateEntityWeight(entityId: string, newWeight: number): Promise<void>;
  async updateRelationWeight(relationId: string, newWeight: number): Promise<void>;

  // 长期记忆（向量数据库）
  async storeAnalysisResult(result: AnalysisResult): Promise<void>;
  async retrieveSimilarResults(query: string, topK: number): Promise<AnalysisResult[]>;
  async forgetOldMemories(retentionDays: number): Promise<void>;
}
```

---

## 6. 四大核心能力实现

### 6.1 自知（Self-Awareness）：MultiDimensionalGapDetector

**职责**：检测智能体自身的能力边界、知识缺口、执行偏差。

```typescript
class MultiDimensionalGapDetector {
  // 检测维度
  dimensions = [
    'knowledge_coverage',  // 知识覆盖度
    'execution_accuracy',  // 执行准确度
    'cross_module_alignment',  // 跨模块对齐度
    'temporal_consistency',  // 时间一致性
  ];

  async detectGaps(): Promise<GapReport> {
    // 对每个维度进行评估
    // 返回 { dimension, score, recommendation }
  }
}
```

### 6.2 自驱（Autonomy）：AutonomousSearchEngine

**职责**：在检测到知识缺口时，自主发起搜索、数据获取、工具调用。

五大组件：
1. **QueryFormulation**：根据缺口自动生成搜索查询。
2. **SourceSelection**：选择最优的数据源（API、数据库、外部服务）。
3. **DataFetching**：执行数据获取。
4. **ResultFiltering**：过滤与排序结果。
5. **KnowledgeIntegration**：将新知识集成到知识图谱。

### 6.3 感知（Perception）：MultiDimensionalAwareness

**职责**：感知其他智能体的状态、输出、冲突信号。

五维评分机制：
1. **信息完整性**：其他智能体的输出是否完整。
2. **逻辑一致性**：输出与已有知识的一致性。
3. **时效性**：信息的新鲜度。
4. **可信度**：基于历史准确率的信任评分。
5. **相关性**：与当前任务的相关程度。

### 6.4 协商（Negotiation）：StructuredDebateProtocol

**职责**：当多个智能体观点冲突时，发起结构化辩论，通过投票达成共识。

```typescript
class StructuredDebateProtocol {
  async initiateDebate(proposal: Proposal): Promise<DebateResult> {
    // 1. 论证阶段：各方提交支持/反对理由
    // 2. 质询阶段：互相提问与澄清
    // 3. 投票阶段：加权投票（权重基于历史准确率）
    // 4. 共识达成：输出最终决议
  }
}
```

---

## 7. 智能体编排与任务分配

### 7.1 CommandParser（命题解析器）

```typescript
class CommandParser {
  async parseProposition(proposition: string): Promise<ParsedIntents> {
    // 使用 LLM 解析命题
    // 提取关键意图、涉及的战略维度
    // 返回 { intents: [...], relevantAgents: [M1, M2, ...] }
  }
}
```

### 7.2 AgentOrchestrator（智能体编排器）

```typescript
class AgentOrchestrator {
  async orchestrate(proposition: Proposition): Promise<void> {
    // 1. 解析命题
    const intents = await this.parser.parseProposition(proposition.description);
    
    // 2. 分配智能体
    const agents = this.selectAgents(intents);
    
    // 3. 创建任务
    for (const agent of agents) {
      const task = new Task({
        propositionId: proposition.id,
        agentId: agent.agentId,
        input: intents,
      });
      await this.messageBus.publish({
        type: 'TASK_ASSIGNED',
        payload: task,
      });
    }
  }
}
```

---

## 8. 多智能体协作机制

### 8.1 协作流程

1. **并行执行**：所有分配的智能体并行执行各自的分析任务。
2. **实时感知**：通过 MessageBus，智能体实时感知其他智能体的进度与输出。
3. **冲突检测**：GlobalMemory 监控各智能体的输出，检测逻辑冲突。
4. **协商与投票**：若检测到冲突，触发 StructuredDebateProtocol。
5. **共识达成**：所有智能体达成共识后，进入报告生成阶段。

### 8.2 死锁检测与避免

```typescript
class DeadlockDetector {
  async detectDeadlock(): Promise<boolean> {
    // 检测条件：
    // 1. 智能体 A 等待 B 的输出，B 等待 A 的输出
    // 2. 循环等待超过阈值时间
    
    // 避免策略：
    // 1. 设置任务超时
    // 2. 若检测到死锁，触发强制投票
    // 3. 记录死锁事件，用于学习优化
  }
}
```

---

## 9. 前端架构

### 9.1 页面结构

```
DashboardLayout
├── Sidebar Navigation
│   ├── 新建分析
│   ├── 历史记录
│   ├── 知识库
│   └── 设置
├── Main Content Area
│   ├── PropositionInput（命题输入）
│   ├── AgentPanels（M1-M6 智能体面板）
│   ├── KnowledgeGraphVisualization（知识图谱可视化）
│   ├── AgentCollaborationLog（协作日志）
│   ├── HumanArbiterInterface（人类仲裁）
│   └── ReportGenerator（报告生成）
└── User Profile & Settings
```

### 9.2 实时更新机制

前端通过 WebSocket 或 Server-Sent Events (SSE) 实时接收：
- 智能体执行进度
- 日志流更新
- 知识图谱权重变化
- 冲突检测与辩论投票

---

## 10. 技术栈与依赖

| 组件 | 技术选型 |
| :--- | :--- |
| **消息总线** | NATS 或 Redis Streams |
| **知识图谱数据库** | Neo4j |
| **向量数据库** | Milvus 或 Weaviate |
| **业务数据库** | MySQL |
| **缓存** | Redis |
| **LLM 调用** | OpenAI API 或 Manus 内置 LLM |
| **前端框架** | React 19 + Tailwind 4 |
| **后端框架** | Express 4 + tRPC 11 |
| **测试框架** | Vitest |

---

## 11. 部署与扩展

### 11.1 部署架构

```
负载均衡器
  ├── API 服务集群（Express + tRPC）
  ├── 智能体服务集群（BaseAgent 实例）
  ├── 消息总线（NATS）
  ├── 知识图谱数据库（Neo4j）
  ├── 向量数据库（Milvus）
  └── 业务数据库（MySQL）
```

### 11.2 扩展性设计

- **新智能体添加**：继承 BaseAgent，实现 execute() 方法，注册到 AgentOrchestrator。
- **新分析模块**：作为智能体内的子模块，通过 MessageBus 与其他模块通信。
- **新数据源**：通过 AutonomousSearchEngine 的 SourceSelection 组件添加。

---

## 12. 实现状态与部署指南

### 12.1 已完成的功能

✅ **后端系统**
- M1-M6 多智能体系统（生产级实现）
- HumanArbiter 人类仲裁系统
- ReportGenerator 报告生成系统
- 24 个 tRPC API 端点
- 105 个单元测试与集成测试

✅ **前端组件**
- Dashboard 命题输入界面
- ArbiterPanel 仲裁面板
- KnowledgeGraphVisualization 知识图谱可视化
- ReportPreview 报告预览与下载

✅ **核心基础设施**
- BaseAgent 基类与生命周期管理
- MessageBus 消息总线
- GlobalMemory 全局记忆
- 四大核心能力（自知、自驱、感知、协商）

### 12.2 部署步骤

1. **环境准备**
   ```bash
   # 安装依赖
   pnpm install
   
   # 配置环境变量
   cp .env.example .env
   # 编辑 .env 文件，填入必要的 API 密钥和数据库连接信息
   ```

2. **数据库初始化**
   ```bash
   # 运行数据库迁移
   pnpm drizzle-kit generate
   # 在 Manus 管理界面执行 SQL 迁移
   ```

3. **本地开发**
   ```bash
   # 启动开发服务器
   pnpm dev
   
   # 运行测试
   pnpm test
   
   # 构建生产版本
   pnpm build
   ```

4. **部署到 Manus 云平台**
   - 在 Manus 管理界面创建新项目
   - 连接 GitHub 仓库
   - 配置环境变量
   - 点击 Publish 按钮进行部署

### 12.3 性能优化建议

1. **缓存策略**
   - 使用 Redis 缓存热点数据
   - 实现知识图谱查询缓存
   - 缓存报告生成结果

2. **数据库优化**
   - 为频繁查询的字段添加索引
   - 实现查询结果分页
   - 使用连接池管理数据库连接

3. **前端优化**
   - 实现组件代码分割
   - 使用虚拟滚动处理大列表
   - 优化图片加载与缓存

### 12.4 监控与告警

1. **关键指标**
   - API 响应时间
   - 错误率
   - 数据库查询耗时
   - 内存使用率

2. **告警规则**
   - API 响应时间 > 2s
   - 错误率 > 1%
   - 数据库连接数 > 80%
   - 内存使用率 > 85%

### 12.5 故障恢复

1. **数据备份**
   - 每日自动备份数据库
   - 知识图谱实时同步备份
   - 报告版本控制

2. **灾难恢复计划**
   - RTO (恢复时间目标)：< 1 小时
   - RPO (恢复点目标)：< 15 分钟
   - 自动故障转移

### 12.6 未来规划

**短期 (3 个月)**
- [ ] 完善前端交互体验
- [ ] 性能优化与缓存
- [ ] 更多行业知识图谱

**中期 (6 个月)**
- [ ] 实时协作分析
- [ ] 高级可视化分析
- [ ] 移动端应用

**长期 (12 个月)**
- [ ] AI 自学习能力
- [ ] 多语言支持
- [ ] 行业标准认证

---

**文档版本**：2.0  
**最后更新**：2026-04-30  
**维护者**：战略分析引擎团队  
**部署状态**：✅ 生产就绪

