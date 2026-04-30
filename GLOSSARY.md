# Strategic Analysis Engine V5.0 - 项目术语表

## 核心概念命名规范

| 业务术语 | 代码命名 | 禁用命名 | 说明 |
|--------|--------|--------|------|
| 战略命题 | proposition | problem, task, query | 用户输入的战略分析问题 |
| 智能体 | agent | module, analyzer, processor | 执行战略分析的独立单元 |
| 市场与客户洞察智能体 | M1Agent | MarketAgent, CustomerAgent | 对应 M1 模块 |
| 宏观环境与行业趋势智能体 | M2Agent | MacroAgent, IndustryAgent | 对应 M2 模块 |
| 价值链与内部能力智能体 | M3Agent | ValueChainAgent, InternalAgent | 对应 M3 模块 |
| 竞争与标杆研究智能体 | M4Agent | CompetitorAgent, BenchmarkAgent | 对应 M4 模块 |
| 战略选择与生成智能体 | M5Agent | StrategyAgent, SelectionAgent | 对应 M5 模块 |
| 战略落地与解码智能体 | M6Agent | ExecutionAgent, DecodingAgent | 对应 M6 模块 |
| 消息总线 | messageBus | eventBus, messageQueue | 智能体间的异步通信 |
| 全局记忆 | globalMemory | sharedMemory, knowledgeBase | 三层记忆系统 |
| 自知能力 | selfAwareness | gapDetection, capabilityDetection | 检测能力缺口 |
| 自驱能力 | autonomy | autonomousSearch, selfInitiation | 自主搜索与数据获取 |
| 感知能力 | perception | crossModuleAwareness, multiDimensionalAwareness | 跨模块感知 |
| 协商能力 | negotiation | debate, consensus | 结构化辩论与共识 |
| 人类仲裁 | humanArbiter | humanReview, userFeedback | 人类在环决策 |
| 分析报告 | analysisReport | strategicReport, result | 最终输出报告 |
| 知识图谱 | knowledgeGraph | entityGraph, relationshipGraph | 实体-关系网络 |
| 实体 | entity | node, concept | 知识图谱中的节点 |
| 关系 | relation | edge, link | 知识图谱中的边 |
| 权重 | weight | score, confidence | 实体或关系的重要程度 |
| 任务 | task | job, work | 智能体执行的单位工作 |
| 任务结果 | taskResult | output, result | 智能体执行的输出 |
| 执行日志 | executionLog | log, record | 智能体执行过程的记录 |
| 能力缺口 | capabilityGap | gap, deficiency | 自知能力检测的结果 |
| 搜索结果 | searchResult | queryResult, fetchResult | 自驱能力的搜索结果 |
| 跨模块洞察 | crossModuleInsight | insight, observation | 感知能力的输出 |
| 辩论提案 | debateProposal | proposal, argument | 协商能力的输入 |
| 辩论结果 | debateResult | negotiationResult, consensus | 协商能力的输出 |
| 会话上下文 | sessionContext | sessionMemory, context | 短期记忆 |
| 向量记忆 | vectorMemory | longTermMemory, embedding | 长期记忆 |
| 用户 | user | account, profile | 系统使用者 |
| 用户角色 | userRole | role, permission | 用户权限等级（user/admin） |
| 管理员 | admin | administrator, superuser | 系统管理员 |
| 普通用户 | regularUser | normalUser, standardUser | 普通用户 |
| 分析历史 | analysisHistory | history, records | 历史分析记录 |
| 知识积累 | knowledgeAccumulation | learningRecord, evolution | 系统学习与进化 |

## 命名风格规范

### TypeScript/JavaScript
- **类名**：PascalCase（如 `M1Agent`, `MessageBus`）
- **函数/方法**：camelCase（如 `executeAnalysis`, `detectGaps`）
- **常量**：UPPER_SNAKE_CASE（如 `MAX_HISTORY_SIZE`）
- **接口**：PascalCase 前缀 I（如 `ITask`, `ITaskResult`）
- **私有属性**：camelCase 前缀 #（如 `#agentId`）

### 数据库字段
- **字段名**：snake_case（如 `task_id`, `execution_log`）
- **表名**：snake_case 复数（如 `tasks`, `execution_logs`）

### API 端点
- **路由**：kebab-case（如 `/api/strategic-analysis`, `/api/human-arbiter`）

## 禁用命名清单

以下命名在本项目中**严格禁用**：

- ❌ `problem`, `issue` - 使用 `proposition`
- ❌ `module`, `processor` - 使用 `agent`
- ❌ `eventBus`, `messageQueue` - 使用 `messageBus`
- ❌ `sharedMemory`, `knowledgeBase` - 使用 `globalMemory`
- ❌ `gapDetection`, `capabilityDetection` - 使用 `selfAwareness`
- ❌ `autonomousSearch`, `selfInitiation` - 使用 `autonomy`
- ❌ `crossModuleAwareness` - 使用 `perception`
- ❌ `debate`, `consensus` - 使用 `negotiation`
- ❌ `humanReview`, `userFeedback` - 使用 `humanArbiter`
- ❌ `strategicReport` - 使用 `analysisReport`
- ❌ `uid`, `userId` - 使用 `user_id`（数据库）或 `userId`（代码）

## 版本历史

- **v1.0** (2026-04-30)：初始版本，基于 V5.0 全景式框架
