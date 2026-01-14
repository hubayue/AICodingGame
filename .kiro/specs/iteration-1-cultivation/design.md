# 技术设计文档：修仙幸存者 (第一阶段迭代)

## 1. 架构

### 1.1 技术栈
- **引擎**: Phaser 3 (JavaScript/TypeScript)
- **语言**: JavaScript (ES6+) / TypeScript (推荐)
- **状态管理**: 基于 Scene 的管理 (Boot, Preload, Menu, Game, UI, GameOver)。

### 1.2 核心系统
- **GameLoop**: 标准 Phaser 更新循环。
- **EntityManager**: 使用 Phaser Groups 进行对象池管理，管理 Player (玩家), Enemies (敌人), Projectiles (投射物), 和 XP Orbs (经验球)。
- **SkillSystem**: 基于 `SkillDefinition` 处理技能获取、冷却和执行。
- **CultivationManager**: 处理持久化数据 (保存/读取) 和境界逻辑。

## 2. 数据模型

### 2.1 玩家档案 (持久化)
```json
{
  "currency": 0, // 灵石数量
  "cultivation_exp": 0, // 当前修为
  "realm_idx": 0, // 0: 炼气, 1: 筑基, ...
  "unlocked_features": [] // 已解锁特性
}
```

### 2.2 境界配置
```javascript
const REALMS = [
  { id: 0, name: "Qi Refining (炼气期)", multiplier: 1.0, unlock: "main_artifact", bg: "bg_grass" },
  { id: 1, name: "Foundation (筑基期)", multiplier: 1.5, unlock: "sub_weapon_x2", bg: "bg_plaza" },
  { id: 2, name: "Golden Core (结丹期)", multiplier: 3.0, unlock: "aura", bg: "bg_plaza" },
  { id: 3, name: "Nascent Soul (元婴期)", multiplier: 5.0, unlock: "second_life", bg: "bg_clouds" },
  { id: 4, name: "Divinity (化神期)", multiplier: 10.0, unlock: "domain", bg: "bg_void" }
];
```

### 2.3 技能定义 (五行)
```javascript
{
  id: "flying_sword",
  name: "Flying Sword (飞剑)",
  element: "metal", // 金属性
  type: "projectile",
  stats: { damage: 10, speed: 400, pierce: 1 },
  behavior: (scene, source) => { ... } // 执行函数
}
```

## 3. 时序图

### 3.1 升级流程
```mermaid
sequenceDiagram
    participant Player
    participant GameScene
    participant UIManager
    participant SkillSystem
    
    Player->>GameScene: 收集经验球 (Collect XP Orb)
    GameScene->>Player: 增加经验 (Add XP)
    Note over Player: XP >= 阈值 (Threshold)
    Player->>GameScene: 升级事件 (Level Up Event)
    GameScene->>GameScene: 暂停物理 (Pause Physics)
    GameScene->>SkillSystem: 获取随机技能 (GetRandomSkills(3))
    SkillSystem-->>UIManager: 返回 [技能 A, 技能 B, 技能 C]
    UIManager->>Player: 显示选择 UI (Show Selection UI)
    Player->>UIManager: 选择技能 A (Select Skill A)
    UIManager->>SkillSystem: 添加技能 (AddSkill(Skill A))
    SkillSystem->>Player: 装备/升级技能 A
    UIManager->>GameScene: 隐藏 UI (Hide UI)
    GameScene->>GameScene: 恢复物理 (Resume Physics)
```

## 4. 实现细节

### 4.1 2.5D 无限地图
- 使用 `this.add.tileSprite()` 作为背景。
- 根据摄像机移动更新 `tilePositionX` 和 `tilePositionY` 以模拟无限滚动。
- **视差滚动 (Parallax)**: 在顶部添加云层，使用不同的滚动系数以产生深度感。

### 4.2 冲刺 (Dash) 实现
- **输入**: 监听 `SHIFT` 或 `SPACE` 键。
- **逻辑**: 
    1. 检查冷却时间。
    2. 在 `dashDuration` (例如 200ms) 内向移动方向施加高速度向量。
    3. 在冲刺期间每 50ms 生成“残影”精灵（逐渐降低透明度）。
    4. 如果需要，暂时禁用碰撞箱（无敌状态）。

### 4.3 五行标签系统
- 将激活的技能存储在映射中: `activeSkills = { metal: [], wood: [], ... }`。
- **羁绊检查 (Synergy Check)**: 当添加新技能时，遍历 `synergyRecipes`。
    - 例如: `if (has('fire') && has('wood')) -> 提供 'Samadhi Fire (三昧真火)'`。
