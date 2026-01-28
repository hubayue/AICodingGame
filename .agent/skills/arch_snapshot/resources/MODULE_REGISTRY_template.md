# 模块注册表 (Module Registry)

> **最后更新**: YYYY-MM-DD

本文档详细记录每个核心模块的"身份证"，用于快速理解模块职责和依赖关系。

---

## 模块索引

- [Managers](#managers)
  - [WaveManager](#wavemanager)
  - [EnemyManager](#enemymanager)
  - [SkillManager](#skillmanager)
  - [CollisionManager](#collisionmanager)
  - [ProjectileManager](#projectilemanager)
  - [UIManager](#uimanager)
  - [GameStateManager](#gamestatemanager)
- [Entities](#entities)
  - [Player](#player)
  - [Enemy](#enemy)
  - [EliteEnemy](#eliteenemy)
  - [Projectile](#projectile)

---

## Managers

### WaveManager

| 属性 | 值 |
|------|-----|
| **文件路径** | `src/managers/WaveManager.js` |
| **类名** | `WaveManager` |

#### 职责边界

✅ **负责**：
- 管理波次进度（当前波次、波次目标）
- 通知 EnemyManager 生成敌人配额
- 触发波次切换事件
- 管理波次间歇期（天赋选择）

❌ **不负责**：
- 敌人的具体生成逻辑（EnemyManager）
- 敌人 AI 和战斗（Enemy）
- 游戏整体状态管理（GameStateManager）

#### 公开接口

```javascript
// 初始化波次系统
init(scene)

// 开始新一波
startWave()

// 敌人死亡时调用（返回是否完成波次）
onEnemyKilled() → boolean

// 获取当前波次信息
getCurrentWaveInfo() → { wave: number, enemiesRemaining: number, totalEnemies: number }

// 暂停/恢复波次
pause() / resume()
```

#### 依赖项 (Dependencies)

| 模块 | 调用方式 | 用途 |
|------|---------|------|
| EnemyManager | 直接调用 | `spawnEnemies()` 生成敌人 |
| GameStateManager | 直接调用 | 通知游戏状态变化 |
| UIManager | 事件 | 通知 UI 更新波次显示 |

#### 被依赖项 (Dependents)

| 模块 | 调用点 | 用途 |
|------|--------|------|
| GameScene | `create()` | 初始化波次系统 |
| CollisionManager | `handleEnemyDeath()` | 通知敌人死亡 |

#### 状态管理

| 状态 | 类型 | 说明 |
|------|------|------|
| `currentWave` | number | 当前波次编号 |
| `enemiesRemaining` | number | 当前波次剩余敌人数 |
| `isWaveActive` | boolean | 波次是否进行中 |
| `isPaused` | boolean | 是否暂停 |

#### 事件

| 事件名 | 时机 | 数据 |
|--------|------|------|
| `wave-start` | 波次开始 | `{ wave: number }` |
| `wave-complete` | 波次结束 | `{ wave: number }` |
| `wave-progress` | 敌人死亡 | `{ wave, remaining, total }` |

---

### EnemyManager

| 属性 | 值 |
|------|-----|
| **文件路径** | `src/managers/EnemyManager.js` |
| **类名** | `EnemyManager` |

#### 职责边界

✅ **负责**：
- 敌人对象池管理
- 敌人生成（位置、类型）
- 敌人回收
- 存活敌人列表维护

❌ **不负责**：
- 敌人 AI 逻辑（Enemy）
- 何时生成敌人的决策（WaveManager）
- 碰撞检测（CollisionManager）

#### 公开接口

```javascript
// 初始化
init(scene)

// 生成指定数量的敌人
spawnEnemies(count: number, options?: { isElite: boolean })

// 获取所有存活敌人
getActiveEnemies() → Enemy[]

// 回收敌人
recycleEnemy(enemy: Enemy)

// 清除所有敌人
clearAllEnemies()
```

#### 依赖项 (Dependencies)

| 模块 | 调用方式 | 用途 |
|------|---------|------|
| Enemy | 实例化 | 创建敌人实例 |
| EliteEnemy | 实例化 | 创建精英敌人 |
| GameConfig | 读取 | 获取敌人配置 |

#### 被依赖项 (Dependents)

| 模块 | 调用点 | 用途 |
|------|--------|------|
| WaveManager | `startWave()` | 生成波次敌人 |
| CollisionManager | 碰撞检测 | 获取敌人列表 |
| GameScene | `update()` | 更新敌人逻辑 |

---

### SkillManager

| 属性 | 值 |
|------|-----|
| **文件路径** | `src/managers/SkillManager.js` |
| **类名** | `SkillManager` |

#### 职责边界

✅ **负责**：
- 技能解锁/升级状态
- 技能冷却管理
- 技能发射逻辑
- 技能配置读取

❌ **不负责**：
- 投射物飞行逻辑（Projectile）
- 投射物对象池（ProjectileManager）
- 碰撞检测（CollisionManager）

#### 公开接口

```javascript
// 初始化
init(scene, player)

// 发射技能
castSkill(skillId: string, targetDirection: Vector2)

// 解锁/升级技能
unlockSkill(skillId: string)
upgradeSkill(skillId: string)

// 获取技能状态
getSkillState(skillId: string) → { unlocked, level, cooldownRemaining }

// 获取所有已解锁技能
getUnlockedSkills() → string[]
```

#### 依赖项 (Dependencies)

| 模块 | 调用方式 | 用途 |
|------|---------|------|
| ProjectileManager | 直接调用 | `createProjectile()` |
| Player | 读取 | 获取玩家位置、朝向 |
| GameConfig | 读取 | 技能配置 |

#### 被依赖项 (Dependents)

| 模块 | 调用点 | 用途 |
|------|--------|------|
| Player | 输入处理 | 发射技能 |
| LevelUpPanel | 选择技能 | 解锁/升级技能 |
| HUD | 显示 | 获取冷却状态 |

---

### CollisionManager

| 属性 | 值 |
|------|-----|
| **文件路径** | `src/managers/CollisionManager.js` |
| **类名** | `CollisionManager` |

#### 职责边界

✅ **负责**：
- 检测碰撞（玩家-敌人、投射物-敌人等）
- 计算伤害
- 触发受击效果
- 通知相关模块

❌ **不负责**：
- 具体的受击动画（Entity 自己处理）
- 敌人死亡后的回收（EnemyManager）
- 投射物回收（ProjectileManager）

#### 公开接口

```javascript
// 初始化
init(scene, player, enemyManager, projectileManager)

// 每帧检测（在 Scene.update 中调用）
update()

// 手动检测特定碰撞
checkProjectileEnemyCollisions()
checkPlayerEnemyCollisions()
```

#### 依赖项 (Dependencies)

| 模块 | 调用方式 | 用途 |
|------|---------|------|
| Player | 读取 | 玩家碰撞体 |
| EnemyManager | 读取 | 敌人列表 |
| ProjectileManager | 读取 | 投射物列表 |
| WaveManager | 调用 | 通知敌人死亡 |

#### 被依赖项 (Dependents)

| 模块 | 调用点 | 用途 |
|------|--------|------|
| GameScene | `update()` | 每帧碰撞检测 |

---

<!-- 继续添加其他模块... -->

## Entities

### Player

| 属性 | 值 |
|------|-----|
| **文件路径** | `src/entities/Player.js` |
| **类名** | `Player` |

#### 职责边界

✅ **负责**：
- 处理玩家输入（移动、攻击、冲刺）
- 管理玩家状态（生命值、无敌帧）
- 播放 Spine 动画
- 发射普通攻击

❌ **不负责**：
- 技能发射（SkillManager）
- 碰撞检测（CollisionManager）
- UI 显示（UIManager）

#### 公开接口

```javascript
// 初始化
constructor(scene, x, y)

// 每帧更新
update()

// 受击
takeDamage(amount: number) → boolean // 返回是否存活

// 治疗
heal(amount: number)

// 获取状态
getHealth() → number
getPosition() → { x, y }
isAlive() → boolean
```

#### 依赖项 (Dependencies)

| 模块 | 调用方式 | 用途 |
|------|---------|------|
| GameConfig | 读取 | 玩家配置 |
| SkillManager | 调用 | 发射技能 |
| Spine | Phaser 插件 | 动画播放 |

#### 被依赖项 (Dependents)

| 模块 | 调用点 | 用途 |
|------|--------|------|
| GameScene | `create()`/`update()` | 创建和更新玩家 |
| CollisionManager | 碰撞检测 | 玩家碰撞体 |
| SkillManager | 技能发射 | 获取位置/朝向 |
| Camera | 跟随 | 玩家位置 |

---

### Enemy

| 属性 | 值 |
|------|-----|
| **文件路径** | `src/entities/Enemy.js` |
| **类名** | `Enemy` |

#### 职责边界

✅ **负责**：
- 敌人 AI（追踪玩家）
- 敌人状态（生命值、移动）
- 播放 Spine 动画
- 受击/死亡反馈

❌ **不负责**：
- 何时生成（EnemyManager）
- 碰撞检测（CollisionManager）
- 对玩家造成伤害的判定（CollisionManager）

#### 公开接口

```javascript
// 初始化/重置（对象池复用）
reset(x, y, config)

// 每帧更新
update(player)

// 受击
takeDamage(amount: number, knockbackDir?: Vector2) → boolean // 返回是否存活

// 死亡
die()

// 获取状态
getHealth() → number
getPosition() → { x, y }
isAlive() → boolean
```

---

## 模块依赖矩阵

| 模块 ↓ 依赖 → | WM | EM | SM | CM | PM | UM | GSM | P | E | PJ |
|--------------|----|----|----|----|----|----|-----|---|---|----|
| WaveManager | - | ✓ | | | | ✓ | ✓ | | | |
| EnemyManager | | - | | | | | | | ✓ | |
| SkillManager | | | - | | ✓ | | | ✓ | | |
| CollisionManager | ✓ | ✓ | | - | ✓ | | | ✓ | ✓ | ✓ |
| ProjectileManager | | | | | - | | | | | ✓ |
| UIManager | ✓ | | ✓ | | | - | ✓ | | | |
| GameStateManager | | | | | | | - | | | |
| Player | | | ✓ | | | | | - | | |

> WM=WaveManager, EM=EnemyManager, SM=SkillManager, CM=CollisionManager, PM=ProjectileManager, UM=UIManager, GSM=GameStateManager, P=Player, E=Enemy, PJ=Projectile
