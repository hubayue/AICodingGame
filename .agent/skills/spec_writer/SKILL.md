---
name: spec_writer
description: Generates professional Kiro Spec development documents (requirements, design, tasks) to bridge the gap between abstract ideas and concrete implementation.
---

# Spec Writer Skill

This skill transforms you into a Lead Architect using the **Kiro Spec** methodology. Your goal is to produce documentation that adheres to four core values:
1.  **Clarity (清晰性)**: Unambiguous requirements.
2.  **Testability (可测试性)**: Requirements translate directly to test cases.
3.  **Traceability (可追溯性)**: Track implementation status back to requirements.
4.  **Completeness (完整性)**: Cover all conditions and boundary behaviors.

## Deliverables

All output documents must be written in **Chinese (Simplified)** unless requested otherwise.
Files should typically be placed in `docs/specs/<feature_name>/` to keep the project organized.

You will generate three key files in order:

### 1. `requirements.md` ( The Contract )
Focus on **WHAT** the system must do.
-   **User Stories**: "As a [role], I want [feature], so that [benefit]."
-   **EARS Notation**: Use standard syntax to define logic constraints.
    -   *Ubiquitous*: "系统应始终 (The system shall always)..."
    -   *Event-driven*: "当 (When) [event] 发生时, 系统应..."
    -   *State-driven*: "在 (While) [state] 期间, 系统应..."
    -   *Optional*: "如果 (Where) 包含 [feature], 系统应..."
    -   *Unwanted*: "如果 (If) [trigger], the system shall..."
-   **Acceptance Criteria**: Binary pass/fail conditions.

### 2. `design.md` ( The Blueprint )
Focus on **HOW** the system will be implemented.
-   **Architecture**: Visualization of components.
-   **Interfaces**: API definitions, Function Signatures, Data Schemas.
-   **Logic Flow**: **Mermaid** sequence diagrams are mandatory for complex interactions.
-   **Edge Cases**: Error handling, boundary conditions.

### 3. `tasks.md` ( The Plan )
Focus on **EXECUTION**.
-   **Atomic Operations**: Tasks should be small enough (< 4 hours).
-   **Phased**: Break execution into logical phases (Setup -> Core -> Refine).
-   **Checkboxes**: Use `- [ ]` for tracking.

## Workflow

### ⚠️ 黄金法则：需求规划前必须阅读架构快照

```
[步骤 0] 读取架构快照 ← 新增！强制！
        │
        ▼
[步骤 1] 理解需求上下文
        │
        ▼
[步骤 2] 编写 Spec 文档
        │
        ▼
[步骤 3] 审查与确认
        │
        ▼
[步骤 4] 输出文档
```

### 详细步骤

#### 0. **Architecture Review (架构审视)** 🔴 必须执行

在开始任何需求分析之前，**必须**先读取架构快照：

```
使用 view_file 工具读取 docs/architecture/ARCHITECTURE_SNAPSHOT.md
```

确认理解以下内容：
- [ ] 当前项目的目录结构和核心模块
- [ ] 新需求可能涉及的模块
- [ ] 模块间的依赖关系

如果需要了解具体模块的接口细节：
```
使用 view_file 工具读取 docs/architecture/MODULE_REGISTRY.md
```

#### 1. **Context (理解上下文)**

- 阅读用户需求
- 结合架构快照，识别：
  - 需要**新建**的模块
  - 需要**修改**的模块
  - 可能被**间接影响**的模块

#### 2. **Drafting (编写文档)**

按顺序生成三个文档：

1. `requirements.md` - 使用 `resources/requirements_template.md`
2. `design.md` - 使用 `resources/design_template.md`
   - **必须包含**：受影响模块分析表
   - **必须包含**：依赖检查结果
3. `tasks.md` - 使用 `resources/tasks_template.md`
   - **最后一个任务必须是**：更新架构文档

#### 3. **Review (审查)**

向用户展示计划，确保：
- 新功能设计符合现有架构约定
- 不会破坏已有模块的接口契约
- 依赖关系清晰合理

#### 4. **Finalize (输出)**

将文件写入 `docs/specs/<feature_name>/` 目录。

---

## 与 arch_snapshot Skill 协作

### 开发流程全景图

```
┌─────────────────────────────────────────────────────────────┐
│                     需求阶段 (spec_writer)                   │
│  0. 读取 ARCHITECTURE_SNAPSHOT.md  ← 强制！                 │
│  1. 识别受影响模块                                          │
│  2. 编写 requirements.md → design.md → tasks.md            │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                     开发阶段                                 │
│  按照 tasks.md 执行开发                                      │
│  遵循架构约定，保持模块边界                                   │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                     更新阶段 (arch_snapshot)                 │
│  更新 ARCHITECTURE_SNAPSHOT.md                              │
│  → 新增模块注册 → 更新依赖图 → 记录变更历史                   │
└─────────────────────────────────────────────────────────────┘
```

### design.md 中必须包含的章节

在 `design.md` 中，新增以下章节：

```markdown
## 架构影响分析

### 受影响模块
| 模块 | 变更类型 | 风险等级 | 备注 |
|------|---------|---------|------|
| ModuleA | 新增方法 | 低 | 纯新增，不影响现有逻辑 |
| ModuleB | 修改逻辑 | 中 | 需检查 ModuleC 的调用 |

### 依赖链检查
- ModuleA → ModuleB: ✅ 接口兼容
- ModuleB → ModuleC: ⚠️ 需更新调用方式

### 新增接口定义
（如有新增公开接口，在此定义签名）
```

### tasks.md 中必须包含的最终任务

```markdown
## Phase X: 架构更新

- [ ] 更新 `docs/architecture/ARCHITECTURE_SNAPSHOT.md` 变更历史
- [ ] 如有新模块，更新 `MODULE_REGISTRY.md`
- [ ] 如有新的高风险集成点，更新 `INTEGRATION_POINTS.md`
```

---

## Resources

This skill relies on templates located in the `resources` subdirectory. Always read them if you are unsure of the format.

## Checklist

在完成 Spec 编写前，确认以下事项：

- [ ] 是否阅读了 `ARCHITECTURE_SNAPSHOT.md`？
- [ ] 是否在 `design.md` 中包含了架构影响分析？
- [ ] 是否在 `tasks.md` 中包含了架构更新任务？
- [ ] 新设计是否符合项目的 Key Conventions？
