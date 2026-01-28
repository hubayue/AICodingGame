# 《凡喵修仙传》架构快照

> **最后更新**: 2026-01-27  
> **版本**: v1.0.0  
> **维护者**: AI Assistant

---

## 1. 项目概述

《凡喵修仙传》是一款基于 Phaser 3 的 2D 修仙题材 Roguelike 生存射击游戏 Demo。玩家控制一只修仙的猫，在大地图上躲避并击杀敌人，通过波次挑战和天赋选择不断变强。

---

## 2. 技术栈

| 类型 | 技术 | 版本 |
|------|------|------|
| 游戏引擎 | Phaser | 3.55.2 |
| 动画系统 | Spine | 3.8.75 |
| 语言 | JavaScript | ES6+ (ES Modules) |
| 构建工具 | 无（直接使用 ES Modules） | - |
| 服务器 | Live Server / HTTP Server | 本地开发 |

---

## 3. 目录结构

```
d:/LearnTest/XianxiaGame/
├── src/                              # 源代码
│   ├── config.js                     # 🔧 全局配置（游戏数值、技能、按键映射）
│   ├── main.js                       # 🚀 游戏入口（Phaser 初始化）
│   │
│   ├── scenes/                       # 📍 场景层
│   │   ├── LoadingScene.js           # 资源预加载、加载进度
│   │   ├── MainMenuScene.js          # 主菜单、开始游戏
│   │   ├── GameScene.js              # ⭐ 核心战斗场景（Manager编排中心）
│   │   └── MentalSeaScene.js         # 识海场景（境界突破）
│   │
│   ├── entities/                     # 🎮 实体层
│   │   ├── Player.js                 # ⭐ 玩家角色（移动、攻击、Spine动画）
│   │   ├── Enemy.js                  # 普通敌人（AI追踪、受击）
│   │   ├── EliteEnemy.js             # 精英敌人（瞬移、特殊AI）
│   │   ├── Projectile.js             # 基础投射物
│   │   ├── SpineProjectile.js        # Spine动画投射物
│   │   ├── Summon.js                 # ⭐ 灵猫分身（召唤物AI、独立等级系统）
│   │   ├── ExpOrb.js                 # 经验球
│   │   └── SpiritStone.js            # 灵石
│   │
│   ├── managers/                     # 📊 管理器层 (核心业务逻辑)
│   │   ├── WaveManager.js            # ⭐ 波次系统（难度递增、天赋触发）
│   │   ├── EnemyManager.js           # 敌人对象池、生成逻辑
│   │   ├── SkillManager.js           # ⭐ 技能解锁/升级/CD/发射
│   │   ├── CollisionManager.js       # 碰撞检测、伤害计算
│   │   ├── ProjectileManager.js      # 投射物对象池
│   │   ├── UIManager.js              # UI面板调度
│   │   ├── GameStateManager.js       # 游戏状态机
│   │   ├── RealmManager.js           # 境界系统
│   │   ├── SummonManager.js          # ⭐ 召唤物管理（灵猫分身等级/经验）
│   │   ├── FloatingTextManager.js    # 浮动文字
│   │   └── DropManager.js            # 掉落物管理
│   │
│   ├── ui/                           # 🖼️ UI层
│   │   ├── core/                     # 基础UI类
│   │   │   ├── UIComponent.js        # UI基类
│   │   │   ├── UITheme.js            # 样式主题
│   │   │   └── UIFactory.js          # 元素工厂
│   │   ├── components/               # 可复用组件
│   │   │   ├── Button.js
│   │   │   ├── Panel.js
│   │   │   └── ProgressBar.js
│   │   ├── panels/                   # 全屏/模态面板
│   │   │   ├── LevelUpPanel.js       # 升级/天赋选择面板
│   │   │   └── GameOverPanel.js      # 游戏结束面板
│   │   └── hud/                      # 战斗HUD
│   │       ├── HealthBar.js
│   │       ├── SkillSlotPanel.js
│   │       ├── DashIndicator.js
│   │       └── SpiritStoneSlot.js
│   │
│   ├── systems/                      # 🔧 系统层
│   │   └── BackgroundSystem.js       # 背景渲染系统
│   │
│   └── data/                         # 📄 数据层
│       └── RealmData.js              # 境界配置数据
│
├── assets/                           # 🎨 资源文件
│   ├── images/                       # 图片资源
│   │   └── ui/                       # UI图片
│   ├── Spine/                        # Spine动画
│   │   ├── Character/                # 玩家角色动画
│   │   ├── NormalMonster/            # 普通怪物动画
│   │   ├── NPC/                      # NPC/召唤物动画
│   │   └── Effect/                   # 特效动画
│   └── audio/                        # 音频资源
│
├── docs/                             # 📚 文档
│   ├── architecture/                 # 架构文档（本目录）
│   ├── specs/                        # 功能规格文档
│   └── weekly_reports/               # 周报
│
└── .agent/                           # 🤖 AI工具配置
    ├── skills/                       # Skill定义
    │   ├── arch_snapshot/            # 架构快照 Skill
    │   ├── spec_writer/              # 规格编写 Skill
    │   └── ui_builder/               # UI构建 Skill
    └── workflows/                    # 工作流定义
```

---

## 4. 核心模块职责

### 4.1 场景层 (Scenes)

| 模块 | 文件 | 单一职责 | 代码量 |
|------|------|---------|--------|
| LoadingScene | `scenes/LoadingScene.js` | 资源预加载、加载进度展示 | ~7KB |
| MainMenuScene | `scenes/MainMenuScene.js` | 主菜单交互、场景切换 | ~7KB |
| **GameScene** | `scenes/GameScene.js` | ⭐ 战斗场景编排、Manager初始化、游戏循环 | ~18KB |
| MentalSeaScene | `scenes/MentalSeaScene.js` | 识海场景、境界突破动画 | ~37KB |

### 4.2 实体层 (Entities)

| 模块 | 文件 | 单一职责 | 代码量 |
|------|------|---------|--------|
| **Player** | `entities/Player.js` | ⭐ 玩家输入、移动、普攻、冲刺、Spine动画 | ~29KB |
| Enemy | `entities/Enemy.js` | 敌人AI追踪、受击、Spine动画 | ~12KB |
| EliteEnemy | `entities/EliteEnemy.js` | 精英敌人特殊AI（瞬移能力）| ~23KB |
| Projectile | `entities/Projectile.js` | 基础投射物飞行、碰撞 | ~7KB |
| SpineProjectile | `entities/SpineProjectile.js` | Spine动画投射物、追踪/弹射 | ~14KB |

### 4.3 管理器层 (Managers) - 核心业务逻辑

| 模块 | 文件 | 单一职责 | 代码量 |
|------|------|---------|--------|
| **WaveManager** | `managers/WaveManager.js` | ⭐ 波次进度、敌人配额、天赋触发 | ~16KB |
| EnemyManager | `managers/EnemyManager.js` | 敌人对象池、生成位置 | ~7KB |
| **SkillManager** | `managers/SkillManager.js` | ⭐ 技能解锁/等级/CD/发射逻辑 | ~17KB |
| CollisionManager | `managers/CollisionManager.js` | 碰撞检测、伤害计算、事件触发 | ~12KB |
| ProjectileManager | `managers/ProjectileManager.js` | 投射物对象池管理 | ~6KB |
| UIManager | `managers/UIManager.js` | UI面板生命周期 | ~9KB |
| GameStateManager | `managers/GameStateManager.js` | 游戏状态机 (运行/暂停/结束) | ~3KB |
| RealmManager | `managers/RealmManager.js` | 境界数据管理 | ~3KB |
| **SummonManager** | `managers/SummonManager.js` | ⭐ 召唤物管理、灵猫等级/经验系统 | ~8KB |

---

## 5. 数据流

```
┌──────────────────────────────────────────────────────────────────┐
│                        GameScene (编排中心)                       │
│  - 初始化所有 Manager                                             │
│  - 每帧调用 update()                                              │
│  - 事件转发                                                       │
└────────────────────────────────────────────────────────────────────┘
                                    │
        ┌───────────────────────────┼───────────────────────────┐
        │                           │                           │
        ▼                           ▼                           ▼
┌──────────────┐           ┌──────────────┐            ┌──────────────┐
│    Player    │           │ WaveManager  │            │ SkillManager │
│  - 输入处理   │           │  - 波次进度   │            │  - 技能CD    │
│  - 移动      │           │  - 难度递增   │            │  - 技能发射   │
│  - 普攻/重箭  │           │  - 天赋触发   │            │  - 等级管理   │
└──────┬───────┘           └──────┬───────┘            └──────┬───────┘
       │                          │                           │
       │ fireBasicAttack()        │ spawnEnemies()           │ castSkill()
       ▼                          ▼                           ▼
┌──────────────────────────────────────────────────────────────────┐
│                     ProjectileManager                             │
│  - createProjectile() / createSpineProjectile()                   │
│  - 对象池管理                                                      │
│  - 投射物生命周期                                                   │
└────────────────────────────────────────────────────────────────────┘
       │                          │
       │                          │ getActiveProjectiles()
       ▼                          ▼
┌──────────────────────────────────────────────────────────────────┐
│                     CollisionManager                              │
│  - 每帧检测 Projectile ↔ Enemy 碰撞                                │
│  - 每帧检测 Player ↔ Enemy 碰撞                                    │
│  - 伤害计算、击退                                                   │
│  - 通知 WaveManager: onEnemyKilled()                              │
└────────────────────────────────────────────────────────────────────┘
       │
       │ enemy.takeDamage() / player.takeDamage()
       ▼
┌──────────────────────────────────────────────────────────────────┐
│                     Enemy / Player                                │
│  - 更新生命值                                                      │
│  - 播放受击/死亡动画                                                │
│  - 触发 UI 更新事件                                                 │
└────────────────────────────────────────────────────────────────────┘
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
        RM[RealmManager]
        SUM[SummonManager]
    end
    
    subgraph Entities
        P[Player]
        E[Enemy]
        EE[EliteEnemy]
        PJ[SpineProjectile]
        S[Summon]
    end
    
    subgraph UI
        LP[LevelUpPanel]
        GOP[GameOverPanel]
    end
    
    %% GameScene 初始化依赖
    GS --> WM
    GS --> EM
    GS --> SM
    GS --> CM
    GS --> PM
    GS --> UM
    GS --> P
    GS --> LP
    GS --> GOP
    
    %% WaveManager 依赖
    WM --> EM
    WM --> GSM
    WM -.->|event| UM
    
    %% SkillManager 依赖
    SM --> PM
    SM --> P
    
    %% CollisionManager 依赖
    CM --> P
    CM --> EM
    CM --> PM
    CM --> WM
    
    %% EnemyManager 依赖
    EM --> E
    EM --> EE
    
    %% ProjectileManager 依赖
    PM --> PJ
    
    %% Player 依赖
    P --> RM
    P --> SM
    
    %% LevelUpPanel 依赖
    LP --> SM
    LP --> GSM
    
    %% SummonManager 依赖
    GS --> SUM
    SUM --> P
    SUM --> EM
    SUM --> S
    SM -.->|unlock| SUM
```

---

## 7. 关键约定

### 7.1 命名规范
| 类型 | 规范 | 示例 |
|------|------|------|
| 文件名 | PascalCase | `SkillManager.js` |
| 类名 | PascalCase | `class SkillManager` |
| 方法名 | camelCase | `fireProjectile()` |
| 常量 | UPPER_SNAKE_CASE | `MAX_HEALTH` |
| 配置键 | UPPER_SNAKE_CASE 嵌套 | `GameConfig.PLAYER.SPEED` |
| 事件名 | kebab-case | `'player-health-change'` |

### 7.2 模块通信模式
| 场景 | 模式 | 示例 |
|------|------|------|
| Manager → Manager | 直接引用调用 | `this.waveManager.onEnemyKilled()` |
| Manager → Entity | 直接引用调用 | `enemy.takeDamage(10)` |
| Entity → Manager | 通过Scene引用 | `this.scene.skillManager.castSkill()` |
| 跨系统通知 | Phaser事件 | `scene.events.emit('player-health-change')` |

### 7.3 对象池使用
以下对象**必须使用对象池**：
- ✅ Projectile / SpineProjectile
- ✅ Enemy / EliteEnemy
- ✅ FloatingText

### 7.4 配置驱动原则
所有游戏数值**必须定义在 `config.js`**，禁止硬编码：
- 玩家属性：`GameConfig.PLAYER.*`
- 敌人属性：`GameConfig.ENEMY.*`
- 技能属性：`GameConfig.SKILLS.*`
- 普攻/重箭：`GameConfig.BASIC_ATTACK.*` / `GameConfig.HEAVY_ARROW.*`

### 7.5 Spine 动画约定
| 动画名 | 用途 | 循环 |
|--------|------|------|
| `stand` | 待机 | ✅ |
| `run` | 移动 | ✅ |
| `attack` / `attack2` | 普攻 | ❌ |
| `skill` | 技能/重攻 | ❌ |
| `hurt` / `hit2` | 受击 | ❌ |
| `dead` / `die` | 死亡 | ❌ |

---

## 8. 高风险集成点 🔴

| ID | 集成点 | 模块 | 风险描述 |
|----|--------|------|---------|
| IP-001 | 敌人死亡→波次进度 | CM→WM | 误触发会导致波次提前结束 |
| IP-002 | 波次完成→天赋选择 | WM→GSM→LP | 状态管理复杂，易冲突 |
| IP-003 | 技能发射→投射物创建 | SM→PM | 配置传递需完整 |
| IP-004 | Spine动画状态机 | Player内部 | 动画优先级易错乱 |

详见 `docs/architecture/INTEGRATION_POINTS.md`

---

## 9. 变更历史

| 日期 | 版本 | 变更内容 | 影响模块 |
|------|------|---------|---------|
| 2026-01-28 | v1.1.0 | 新增灵猫分身召唤系统 | Summon, SummonManager, SkillManager, GameScene, config.js |
| 2026-01-27 | v1.0.0 | 初始架构快照创建 | 全部 |
| 2026-01-24 | - | 修复波次-天赋冲突 | WaveManager, GameStateManager |
| 2026-01-24 | - | 飞剑Lv4弹射机制 | SkillManager, SpineProjectile |
| 2026-01-23 | - | 集成Monster Spine动画 | Enemy, EliteEnemy |
| 2026-01-22 | - | 集成Player Spine动画 | Player |

---

## 10. 快速定位指南

| 需要做什么 | 去哪里找 |
|-----------|---------|
| 调整玩家数值 | `src/config.js` → `PLAYER` |
| 添加/修改技能 | `src/config.js` → `SKILLS` + `SkillManager.js` |
| 修改敌人AI | `src/entities/Enemy.js` / `EliteEnemy.js` |
| 添加新UI面板 | `src/ui/panels/` + 使用 `ui_builder` Skill |
| 调整碰撞逻辑 | `src/managers/CollisionManager.js` |
| 修改波次配置 | `src/managers/WaveManager.js` |
| 添加召唤物/灵宠 | `src/config.js` → `SUMMON` + `Summon.js` + `SummonManager.js` |
| 添加新境界 | `src/data/RealmData.js` + `RealmManager.js` |
| 修改普攻/重箭 | `src/config.js` → `BASIC_ATTACK` / `HEAVY_ARROW` + `Player.js` |

---

## 附录 A: Manager 初始化顺序

在 `GameScene.create()` 中，Manager 必须按以下顺序初始化：

```javascript
// 1. 基础系统（无依赖）
this.backgroundSystem = new BackgroundSystem(this);
this.gameStateManager = new GameStateManager(this);

// 2. 实体层
this.player = new Player(this, ...);

// 3. 对象池 Manager
this.projectileManager = new ProjectileManager(this);
this.enemyManager = new EnemyManager(this);

// 4. 业务 Manager（依赖 2/3）
this.skillManager = new SkillManager(this, this.player, this.projectileManager);
this.waveManager = new WaveManager(this, this.enemyManager);
this.collisionManager = new CollisionManager(this, this.player, this.enemyManager, this.projectileManager);

// 5. UI Manager
this.uiManager = new UIManager(this);

// 6. 召唤管理器（依赖 Player, EnemyManager）
this.summonManager = new SummonManager(this, this.player, this.enemyManager);
```

---

## 附录 B: 常见 Bug 模式

| 模式 | 症状 | 常见原因 |
|------|------|---------|
| 功能冲突 | 新功能导致旧功能失效 | 未检查模块依赖 |
| 动画错乱 | 角色卡在某动画 | 动画优先级处理不当 |
| 对象泄漏 | 性能下降、内存增长 | 未正确回收到对象池 |
| 事件重复 | 效果触发多次 | 监听器未正确移除 |
| 状态不同步 | UI与实际不符 | 状态更新遗漏 |
