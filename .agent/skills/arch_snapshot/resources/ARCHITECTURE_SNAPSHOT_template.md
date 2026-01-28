# 《项目名称》架构快照

> **最后更新**: YYYY-MM-DD  
> **版本**: v1.0.0  
> **维护者**: AI Assistant

---

## 1. 项目概述

<!-- 一句话描述项目核心 -->
本项目是一个 [项目类型]，核心功能是 [核心功能描述]。

---

## 2. 技术栈

| 类型 | 技术 | 版本 |
|------|------|------|
| 游戏引擎 | Phaser | 3.55.2 |
| 动画系统 | Spine | 3.8.x |
| 语言 | JavaScript | ES6+ |
| 模块系统 | ES Modules | - |

---

## 3. 目录结构

```
项目根目录/
├── src/                          # 源代码
│   ├── config.js                 # 全局配置（游戏数值、按键映射）
│   ├── main.js                   # 游戏入口
│   ├── scenes/                   # 场景（Phaser Scene）
│   │   ├── LoadingScene.js       # 资源加载
│   │   ├── MainMenuScene.js      # 主菜单
│   │   └── GameScene.js          # 核心战斗场景
│   ├── entities/                 # 游戏实体
│   │   ├── Player.js             # 玩家角色
│   │   ├── Enemy.js              # 普通敌人
│   │   ├── EliteEnemy.js         # 精英敌人
│   │   └── Projectile.js         # 投射物
│   ├── managers/                 # 管理器（业务逻辑）
│   │   ├── SkillManager.js       # 技能系统
│   │   ├── WaveManager.js        # 波次系统
│   │   ├── EnemyManager.js       # 敌人生成
│   │   └── CollisionManager.js   # 碰撞检测
│   └── ui/                       # UI 组件
│       ├── core/                 # 基础 UI 类
│       ├── components/           # 可复用组件
│       ├── panels/               # 全屏/模态面板
│       └── hud/                  # 战斗 HUD
├── assets/                       # 资源文件
│   ├── images/                   # 图片资源
│   ├── Spine/                    # Spine 动画
│   └── audio/                    # 音频资源
├── docs/                         # 文档
│   ├── architecture/             # 架构文档（本目录）
│   └── specs/                    # 功能规格文档
└── .agent/                       # AI 工具配置
    ├── skills/                   # Skill 定义
    └── workflows/                # 工作流定义
```

---

## 4. 核心模块

### 4.1 场景层 (Scenes)

| 模块 | 文件 | 单一职责 |
|------|------|---------|
| LoadingScene | `scenes/LoadingScene.js` | 资源预加载、加载进度展示 |
| MainMenuScene | `scenes/MainMenuScene.js` | 主菜单交互、场景切换 |
| GameScene | `scenes/GameScene.js` | 战斗场景编排、Manager 初始化 |

### 4.2 实体层 (Entities)

| 模块 | 文件 | 单一职责 |
|------|------|---------|
| Player | `entities/Player.js` | 玩家输入处理、移动、普攻、Spine 动画 |
| Enemy | `entities/Enemy.js` | 敌人 AI、追踪玩家、受击反馈 |
| EliteEnemy | `entities/EliteEnemy.js` | 精英敌人特殊 AI（瞬移等） |
| Projectile | `entities/Projectile.js` | 投射物飞行、碰撞、伤害 |

### 4.3 管理器层 (Managers)

| 模块 | 文件 | 单一职责 |
|------|------|---------|
| WaveManager | `managers/WaveManager.js` | 波次进度、敌人配额、波次切换 |
| EnemyManager | `managers/EnemyManager.js` | 敌人对象池、生成逻辑 |
| SkillManager | `managers/SkillManager.js` | 技能解锁、冷却、发射 |
| CollisionManager | `managers/CollisionManager.js` | 碰撞检测、伤害计算 |
| ProjectileManager | `managers/ProjectileManager.js` | 投射物对象池、生命周期 |
| UIManager | `managers/UIManager.js` | UI 面板调度、事件分发 |
| GameStateManager | `managers/GameStateManager.js` | 游戏状态机（运行/暂停/结束） |

### 4.4 UI 层

| 模块 | 文件 | 单一职责 |
|------|------|---------|
| UIComponent | `ui/core/UIComponent.js` | UI 基类（容器、显隐、销毁） |
| UITheme | `ui/core/UITheme.js` | 样式主题（颜色、字体、间距） |
| UIFactory | `ui/core/UIFactory.js` | UI 元素工厂 |
| LevelUpPanel | `ui/panels/LevelUpPanel.js` | 升级选项面板 |
| GameOverPanel | `ui/panels/GameOverPanel.js` | 游戏结束面板 |

---

## 5. 数据流

```
[用户输入] 
    │
    ▼
[Player] - 处理移动/攻击
    │
    ├──► [SkillManager] - 发射技能
    │       │
    │       ▼
    │    [ProjectileManager] - 创建投射物
    │       │
    │       ▼
    │    [CollisionManager] - 碰撞检测
    │       │
    │       ▼
    │    [Enemy/EliteEnemy] - 受击处理
    │       │
    │       ▼
    │    [EnemyManager] - 检查死亡/回收
    │       │
    │       ▼
    │    [WaveManager] - 更新波次进度
    │
    ▼
[UIManager] - 更新 HUD
```

---

## 6. 依赖图谱

```mermaid
graph TD
    subgraph Scenes
        GS[GameScene]
    end
    
    subgraph Managers
        WM[WaveManager]
        EM[EnemyManager]
        SM[SkillManager]
        CM[CollisionManager]
        PM[ProjectileManager]
        UM[UIManager]
        GSM[GameStateManager]
    end
    
    subgraph Entities
        P[Player]
        E[Enemy]
        EE[EliteEnemy]
        PJ[Projectile]
    end
    
    GS --> WM
    GS --> EM
    GS --> SM
    GS --> CM
    GS --> PM
    GS --> UM
    GS --> GSM
    GS --> P
    
    WM --> EM
    WM --> GSM
    
    SM --> PM
    SM --> P
    
    CM --> P
    CM --> E
    CM --> EE
    CM --> PJ
    
    EM --> E
    EM --> EE
    
    PM --> PJ
```

---

## 7. 关键约定

### 7.1 命名规范
- **文件名**: PascalCase（如 `SkillManager.js`）
- **类名**: PascalCase（如 `class SkillManager`）
- **方法名**: camelCase（如 `fireProjectile()`）
- **常量**: UPPER_SNAKE_CASE（如 `MAX_HEALTH`）
- **配置键**: UPPER_SNAKE_CASE 嵌套对象

### 7.2 模块通信
- **Manager → Manager**: 直接引用调用
- **Manager → Entity**: 直接引用调用
- **Entity → Manager**: 通过 Scene 中介或事件
- **跨系统**: 使用 `scene.events` 发射事件

### 7.3 对象池模式
所有频繁创建/销毁的对象必须使用对象池：
- Projectile（投射物）
- Enemy（敌人）
- FloatingText（浮动文字）
- Particle（粒子）

### 7.4 配置驱动
所有数值参数放入 `config.js`，不在代码中硬编码。

---

## 8. 变更历史

| 日期 | 版本 | 变更内容 | 影响模块 |
|------|------|---------|---------|
| YYYY-MM-DD | v1.0.0 | 初始架构快照 | 全部 |
| | | | |
| | | | |
| | | | |
| | | | |

---

## 9. 待办与技术债

- [ ] 待办事项 1
- [ ] 待办事项 2

---

## 附录：快速定位指南

| 需要做什么 | 去哪里找 |
|-----------|---------|
| 调整玩家数值 | `src/config.js` → `PLAYER` |
| 添加新技能 | `src/config.js` → `SKILLS` + `SkillManager.js` |
| 修改敌人 AI | `src/entities/Enemy.js` |
| 添加新 UI 面板 | `src/ui/panels/` + 使用 `ui_builder` Skill |
| 调整碰撞逻辑 | `src/managers/CollisionManager.js` |
| 修改波次配置 | `src/managers/WaveManager.js` |
