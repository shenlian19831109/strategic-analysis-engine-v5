# AI Bug Buster 集成设计文档

## 1. 现状分析

### 当前问题

战略分析引擎存在以下问题：

1. **M1-M6 智能体数据收集失败**
   - 智能体已执行，但 `executeAnalysis` 返回空结果
   - GlobalMemory 中没有存储真实数据
   - 报告生成器读不到数据，只能显示模板

2. **缺少诊断机制**
   - 无法快速定位问题所在
   - 没有运行时日志和变量追踪
   - 错误信息不够详细

3. **缺少验证机制**
   - 没有单元测试验证每个智能体的输出
   - 无法确认数据流是否正常

### 根本原因

需要使用 AI Bug Buster 的 3-Round Rule 来系统地诊断和修复问题。

## 2. 集成方案

### 2.1 DebugAgent 诊断系统

创建一个新的诊断智能体，在分析失败时自动诊断：

```typescript
class DebugAgent {
  // 1. 执行测试并捕获错误
  async runTests(taskId: string): Promise<TestResult>
  
  // 2. 分类错误（A/B/C/D）
  async classifyError(error: string): Promise<ErrorClassification>
  
  // 3. 注入日志收集变量状态
  async injectLogs(agentId: string, taskId: string): Promise<DebugOutput>
  
  // 4. 生成诊断报告
  async generateDiagnosisReport(taskId: string): Promise<DiagnosisReport>
}
```

### 2.2 错误分类维度

| 维度 | 描述 | 症状 | 处理方式 |
|------|------|------|---------|
| A | 本地逻辑错误 | TypeError, ValueError | 检查代码逻辑 |
| B | 状态污染 | AssertionError, 缓存问题 | 检查全局状态 |
| C | 外部依赖 | ConnectionError, 文件不存在 | 检查配置、API |
| D | AI 盲点 | 异步、并发、竞态条件 | 需要人工介入 |

### 2.3 3-Round 重置机制

```
第1轮：自动修复 → 测试 → 成功? → 完成
                    ↓ 失败
第2轮：注入日志 → 分析 → 修复 → 测试 → 成功? → 完成
                                    ↓ 失败
第3轮：深度诊断 → 生成重置提示词 → 新会话
```

## 3. 实现步骤

### 步骤 1：创建 DebugAgent

- 集成 bug_cracker.py 的核心功能
- 实现错误分类和日志注入
- 生成诊断报告

### 步骤 2：添加测试验证

- 为每个 M1-M6 智能体添加单元测试
- 验证输出数据结构和内容
- 测试失败时触发 DebugAgent

### 步骤 3：实现日志注入

- 在 M1-M6 中添加可选的调试日志
- 收集中间变量状态
- 生成详细的执行日志

### 步骤 4：集成 3-Round 机制

- 追踪修复尝试次数
- 失败 3 次后生成重置提示词
- 支持新会话恢复

### 步骤 5：修复 M1-M6 数据收集

- 诊断为什么 `executeAnalysis` 返回空结果
- 检查知识图谱是否正确初始化
- 验证 GlobalMemory 的存储机制

## 4. 数据流

```
用户输入
  ↓
startAnalysis (创建任务)
  ↓
executeAgentAnalysis (后台执行)
  ├─ M1.executeAnalysis() → 检查输出
  ├─ M2.executeAnalysis() → 检查输出
  ├─ M3.executeAnalysis() → 检查输出
  ├─ M4.executeAnalysis() → 检查输出
  ├─ M5.executeAnalysis() → 检查输出
  └─ M6.executeAnalysis() → 检查输出
  ↓
[如果有失败]
DebugAgent.diagnose()
  ├─ runTests() → 捕获错误
  ├─ classifyError() → 分类问题
  ├─ injectLogs() → 注入日志
  └─ generateReport() → 生成诊断报告
  ↓
[如果失败 3 次]
generateResetPrompt() → 新会话
  ↓
[否则继续]
GlobalMemory.store(results)
  ↓
generateReport() → 生成分析报告
  ↓
前端显示报告
```

## 5. 文件结构

```
server/
├── agents/
│   ├── DebugAgent.ts (新增)
│   └── ... (M1-M6)
├── services/
│   ├── DebugService.ts (新增)
│   └── ... (其他服务)
└── routers/
    ├── debugRouter.ts (新增)
    └── ... (其他路由)

tests/
├── debug.test.ts (新增)
├── m1-m6-debug.test.ts (新增)
└── ... (其他测试)
```

## 6. 关键指标

| 指标 | 目标 | 当前 |
|------|------|------|
| 数据收集成功率 | 100% | 0% |
| 报告生成时间 | <5s | N/A |
| 诊断准确率 | >90% | N/A |
| 测试覆盖率 | >80% | 60% |

## 7. 风险与缓解

| 风险 | 影响 | 缓解措施 |
|------|------|---------|
| 诊断过程耗时 | 用户体验 | 异步执行，前端显示进度 |
| 日志注入影响性能 | 系统性能 | 仅在调试模式启用 |
| 重置提示词质量 | 修复效果 | 基于详细的诊断数据 |

## 8. 成功标准

1. ✅ M1-M6 智能体成功收集数据
2. ✅ 报告显示真实的分析结果（非模板）
3. ✅ DebugAgent 能够诊断和修复问题
4. ✅ 3-Round 机制正常工作
5. ✅ 所有测试通过，覆盖率 >80%

---

**版本：** 1.0  
**日期：** 2026-04-30  
**作者：** Manus AI
