---
description: AI开发快速入门 - 新模型或新会话的标准初始化流程
---

# 快速入门工作流 (Quick Start)

本工作流在以下情况下**必须**执行：
- 切换到新的AI模型
- 开始新的开发会话
- 长时间未接触项目后重新开始

---

## 步骤

### 1. 阅读入门指南

// turbo
```
使用 view_file 工具读取 .agent/ONBOARDING.md
```

### 2. 阅读架构快照

// turbo
```
使用 view_file 工具读取 docs/architecture/ARCHITECTURE_SNAPSHOT.md
```

### 3. 确认理解

向用户确认以下信息：
- 当前使用的游戏引擎版本
- 项目的核心模块数量
- 最近一次架构变更的内容

### 4. 询问任务

询问用户本次会话需要完成的任务。

---

## 预期输出

完成本工作流后，AI应能够回答：
1. "这个项目使用什么游戏引擎？" → Phaser 3.55.2
2. "玩家实体在哪个文件？" → src/entities/Player.js
3. "碰撞检测由谁管理？" → CollisionManager.js

---

## 注意事项

- 如果架构快照文件不存在，使用 `arch_snapshot` Skill 创建
- 如果用户表示"我是新来的"或类似表述，也应触发本工作流
