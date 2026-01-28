# 《凡喵修仙传》模块注册表

> **最后更新**: 2026-01-27  
> **版本**: v1.0.0  
> **维护者**: AI Assistant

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
  - [SpineProjectile](#spineprojectile)

---

## Managers

---

### WaveManager

| 属性 | 值 |
|------|-----|
| **文件路径** | `src/managers/WaveManager.js` |
| **类名** | `WaveManager` |
| **代码量** | ~16KB / 472行 |

#### 职责边界

✅ **负责**：
- 波次进度管理（当前波次、敌人配额）
- 敌人生成调度（通知 EnemyManager 生成）
- 波次 UI 显示（波次标题、进度条）
- 波次间歇期触发（天赋选择入口）
- 难度递增计算

❌ **不负责**：
- 敌人的具体生成逻辑（→ EnemyManager）
- 敌人 AI 和战斗行为（→ Enemy）
- 游戏整体状态管理（→ GameStateManager）
- 天赋选择 UI 具体展示（→ LevelUpPanel）

#### 公开接口

```javascript
// 构造函数
constructor(scene, enemyManager)

// 创建波次 UI（波次标题、进度条）
createUI()

// 开始新的波次
startWave()

// 显示波次开始动画
showWaveStart()

// 开始生成敌人
startSpawning()

// 生成一只敌人（内部调度）
spawnEnemy()

// ⚠️ 核心接口：记录敌人死亡（返回是否完成波次）
onEnemyKilled()

// 完成当前波次
completeWave()

// 清除场上所有剩余敌人（波次完成时调用）
clearRemainingEnemies()

// 触发天赋选择
triggerTalentSelection()

// 天赋选择完成后调用
onTalentSelected()

// 获取当前波次编号
getCurrentWave() → number

// 获取波次进度信息
getProgress() → { current, killed, total }

// 获取当前难度系数
getDifficultyMultiplier() → number

// 更新方法（每帧，主要更新 UI）
update(time)

// 销毁
destroy()
```

#### 依赖项 (Dependencies)

| 模块 | 调用方式 | 用途 |
|------|---------|------|
| `EnemyManager` | 构造注入 | `spawnNormalEnemy()` / `spawnEliteEnemy()` 生成敌人 |
| `GameConfig` | 静态导入 | 读取画布尺寸、敌人配置 |

#### 被依赖项 (Dependents)

| 模块 | 调用点 | 用途 |
|------|--------|------|
| `GameScene` | `create()` | 初始化波次系统、绑定事件 |
| `GameScene` | `update()` | 每帧更新波次状态 |
| `CollisionManager` | `handleEnemyDeath()` | 🔴 通知敌人死亡 (`onEnemyKilled()`) |

#### 状态管理

| 状态 | 类型 | 说明 |
|------|------|------|
| `currentWave` | `number` | 当前波次编号（从0开始） |
| `enemiesKilled` | `number` | 当前波次已击杀敌人数 |
| `totalEnemiesForWave` | `number` | 当前波次总敌人数 |
| `isWaveActive` | `boolean` | 波次是否进行中 |
| `isSpawning` | `boolean` | 是否正在生成敌人 |
| `enemiesSpawned` | `number` | 当前波次已生成敌人数 |

#### 事件（通过 Scene 传递）

| 事件名 | 时机 | 触发方式 |
|--------|------|---------|
| `handleLevelUp(level, true)` | 波次完成 | 调用 `scene.handleLevelUp()` |

---

### EnemyManager

| 属性 | 值 |
|------|-----|
| **文件路径** | `src/managers/EnemyManager.js` |
| **类名** | `EnemyManager` |
| **代码量** | ~7KB / 239行 |

#### 职责边界

✅ **负责**：
- 敌人实例创建与销毁
- 普通怪/精英怪列表维护
- 随机生成位置计算（屏幕边缘外）
- 精英怪出现警告特效

❌ **不负责**：
- 何时生成敌人的决策（→ WaveManager）
- 敌人 AI 逻辑（→ Enemy）
- 碰撞检测（→ CollisionManager）

#### 公开接口

```javascript
// 构造函数
constructor(scene)

// 更新所有敌人（包含自动生成逻辑，非波次模式使用）
update(time, playerX, playerY)

// ⭐ 只更新敌人行为（不生成新敌人，波次模式专用）
updateEnemyBehavior(time, playerX, playerY)

// 生成普通敌人（返回 Enemy 实例）
spawnEnemy() → Enemy
spawnNormalEnemy() → Enemy  // 别名，WaveManager 调用

// 生成精英怪
spawnEliteEnemy()

// 显示精英怪出现警告
showEliteSpawnWarning(x, y)

// 获取随机生成位置（屏幕边缘外）
getRandomSpawnPosition(isElite = false) → { x, y }

// 移除敌人（从数组中删除）
removeEnemy(enemy)

// ⭐ 获取所有敌人（包括精英怪）
getEnemies() → (Enemy | EliteEnemy)[]

// 获取所有精英怪
getEliteEnemies() → EliteEnemy[]
```

#### 依赖项 (Dependencies)

| 模块 | 调用方式 | 用途 |
|------|---------|------|
| `Enemy` | 实例化 | `new Enemy(scene, x, y)` |
| `EliteEnemy` | 实例化 | `new EliteEnemy(scene, x, y)` |
| `GameConfig` | 静态导入 | 敌人配置、生成距离 |

#### 被依赖项 (Dependents)

| 模块 | 调用点 | 用途 |
|------|--------|------|
| `GameScene` | `create()` | 初始化敌人管理器 |
| `GameScene` | `update()` | 更新敌人行为 |
| `WaveManager` | `spawnEnemy()` | 生成波次敌人 |
| `CollisionManager` | 构造注入 | 获取敌人列表用于碰撞检测 |

#### 状态管理

| 状态 | 类型 | 说明 |
|------|------|------|
| `enemies` | `Enemy[]` | 普通敌人列表 |
| `eliteEnemies` | `EliteEnemy[]` | 精英敌人列表 |
| `lastSpawnTime` | `number` | 上次生成时间 |
| `currentSpawnInterval` | `number` | 当前生成间隔 |

---

### SkillManager

| 属性 | 值 |
|------|-----|
| **文件路径** | `src/managers/SkillManager.js` |
| **类名** | `SkillManager` |
| **代码量** | ~17KB / 517行 |

#### 职责边界

✅ **负责**：
- 技能解锁与升级状态管理
- 技能冷却计算
- 技能发射逻辑（飞剑、火球、毒镖）
- 技能等级效果（穿透、齐射、追踪、弹射）
- UI 技能槽同步

❌ **不负责**：
- 投射物飞行逻辑（→ SpineProjectile）
- 投射物对象池管理（→ ProjectileManager）
- 碰撞检测与伤害（→ CollisionManager）

#### 公开接口

```javascript
// 构造函数
constructor(scene, player, projectileManager)

// ⭐ 解锁或升级技能
unlockSkill(skillId) → boolean

// 通知 UI 更新技能槽位
notifyUIUpdate(keyCode)

// 检查技能是否已解锁
hasSkill(keyCode) → boolean

// 获取技能等级
getSkillLevel(skillId) → number

// ⭐ 主动释放技能
castSkill(keyCode, time, targetX, targetY) → boolean

// 执行具体技能逻辑（内部）
executeSkill(skillId, level, config, targetX, targetY)

// 释放飞剑术（Lv1-4 不同效果）
castFlyingSword(level, config, playerX, playerY, targetX, targetY)

// 释放火球术
castFireball(level, config, playerX, playerY, targetX, targetY)

// 释放毒镖术
castPoisonDart(level, config, playerX, playerY, targetX, targetY)

// 检查技能 CD 是否就绪
isSkillReady(keyCode) → boolean

// 获取剩余 CD 时间（毫秒）
getRemainingCooldown(keyCode) → number

// 获取 CD 进度（0-1，1=就绪）
getCooldownProgress(keyCode) → number

// ⭐ 获取随机技能选项（用于升级面板）
getRandomSkillOptions(count = 3) → SkillOption[]

// 检查并激活融合技
checkSynergies()

// 更新方法（每帧，更新 UI CD 显示）
update(time)

// 兼容旧接口
addSkill(skillId)  // @deprecated
```

#### 依赖项 (Dependencies)

| 模块 | 调用方式 | 用途 |
|------|---------|------|
| `ProjectileManager` | 构造注入 | `createSpineProjectile()` 创建技能投射物 |
| `Player` | 构造注入 | 获取玩家位置、发射点 |
| `GameConfig` | 静态导入 | 技能配置（伤害、CD、等级效果） |

#### 被依赖项 (Dependents)

| 模块 | 调用点 | 用途 |
|------|--------|------|
| `GameScene` | `create()` | 初始化技能管理器 |
| `GameScene` | `handleSkillInput()` | 调用 `castSkill()` |
| `GameScene` | `updateSkillSlotsUI()` | 获取 CD 进度 |
| `LevelUpPanel` | 选择技能 | 调用 `unlockSkill()` |
| `Player` | 技能键输入 | 通过 Scene 中介调用 |

#### 状态管理

| 状态 | 类型 | 说明 |
|------|------|------|
| `skillSlots` | `Map<keyCode, SkillSlotState>` | 技能槽位状态 |
| `skillLevels` | `Map<skillId, number>` | 技能等级 |
| `lastCastTime` | `Map<keyCode, number>` | 上次释放时间 |

---

### CollisionManager

| 属性 | 值 |
|------|-----|
| **文件路径** | `src/managers/CollisionManager.js` |
| **类名** | `CollisionManager` |
| **代码量** | ~12KB / 346行 |

#### 职责边界

✅ **负责**：
- 投射物与敌人碰撞检测
- 玩家与敌人碰撞检测
- 玩家与掉落物碰撞检测
- 伤害计算与应用
- 敌人死亡后的处理流程

❌ **不负责**：
- 具体的受击动画（→ Entity 自己处理）
- 敌人死亡后的回收（→ EnemyManager）
- 投射物回收（→ ProjectileManager）
- 波次进度管理（→ WaveManager，仅通知）

#### 公开接口

```javascript
// 构造函数（依赖注入较多）
constructor(scene, player, enemyManager, projectileManager, gameStateManager, dropManager, floatingTextManager)

// 设置 Phaser 物理碰撞检测
setupCollisions()

// ⭐ 更新碰撞检测（每帧调用）
update(time)

// 检测投射物与敌人的碰撞
checkProjectileEnemyCollisions(time)

// 检测玩家与敌人的碰撞
checkPlayerEnemyCollisions(time)

// 检测玩家与掉落物的碰撞
checkPlayerDropCollisions()

// ⭐ 处理敌人死亡逻辑（击杀统计、掉落、移除）
handleEnemyDeath(enemy)

// 处理投射物与敌人的碰撞
handleProjectileEnemyCollision(projectile, enemy, time)

// 处理火球爆炸
handleFireballExplosion(projectile, time)

// 处理玩家与敌人的碰撞
handlePlayerEnemyCollision(player, enemy, time)
```

#### 依赖项 (Dependencies)

| 模块 | 调用方式 | 用途 |
|------|---------|------|
| `Player` | 构造注入 | 玩家碰撞体、`takeDamage()` |
| `EnemyManager` | 构造注入 | `getEnemies()` 获取敌人列表 |
| `ProjectileManager` | 构造注入 | `getSpineProjectiles()` 获取投射物 |
| `GameStateManager` | 构造注入 | `addKill()` / `addExp()` |
| `DropManager` | 构造注入 | 掉落物检测 |
| `FloatingTextManager` | 构造注入 | 显示伤害数字 |
| `WaveManager` | 通过 Scene | 🔴 `onEnemyKilled()` 通知敌人死亡 |
| `RealmManager` | 静态导入 | 获取玩家伤害加成 |

#### 被依赖项 (Dependents)

| 模块 | 调用点 | 用途 |
|------|--------|------|
| `GameScene` | `create()` | 初始化碰撞管理器 |
| `GameScene` | `update()` | 每帧碰撞检测 |

#### 🔴 高风险集成点

**IP-001: 敌人死亡 → 波次进度**
```javascript
// 在 handleEnemyDeath() 中
if (this.scene.waveManager) {
    this.scene.waveManager.onEnemyKilled();
}
```
⚠️ **风险**：此处调用是波次系统的核心触发点，修改需谨慎！

---

### ProjectileManager

| 属性 | 值 |
|------|-----|
| **文件路径** | `src/managers/ProjectileManager.js` |
| **类名** | `ProjectileManager` |
| **代码量** | ~6KB / 228行 |

#### 职责边界

✅ **负责**：
- 投射物实例创建
- 投射物列表维护
- 投射物生命周期更新
- 投射物销毁与回收

❌ **不负责**：
- 投射物飞行逻辑（→ SpineProjectile）
- 碰撞检测（→ CollisionManager）
- 何时创建投射物（→ Player / SkillManager）

#### 公开接口

```javascript
// 构造函数
constructor(scene)

// 更新所有投射物（每帧）
update(time)

// 创建传统弹幕（Sprite 版本）
createProjectile(x, y, targetX, targetY, config = null) → Projectile

// ⭐ 创建 Spine 特效弹幕
createSpineProjectile(x, y, targetX, targetY, config) → SpineProjectile

// 设置 Spine 弹幕的碰撞检测
setupSpineProjectileCollision(projectile)

// 处理 Spine 弹幕命中敌人
handleSpineProjectileHit(projectile, enemy)

// 移除指定弹幕
removeProjectile(projectile)

// 获取所有弹幕的物理体数组（用于碰撞检测）
getSprites() → GameObject[]

// ⭐ 获取所有 Spine 弹幕
getSpineProjectiles() → SpineProjectile[]

// 清除所有弹幕
clear()
```

#### 依赖项 (Dependencies)

| 模块 | 调用方式 | 用途 |
|------|---------|------|
| `Projectile` | 实例化 | 传统弹幕 |
| `SpineProjectile` | 实例化 | Spine 特效弹幕 |
| `GameConfig` | 静态导入 | 投射物配置 |

#### 被依赖项 (Dependents)

| 模块 | 调用点 | 用途 |
|------|--------|------|
| `GameScene` | `create()` | 初始化投射物管理器 |
| `GameScene` | `update()` | 更新投射物 |
| `Player` | `fireBasicAttack()` | 创建普攻投射物 |
| `SkillManager` | `castXxx()` | 创建技能投射物 |
| `CollisionManager` | 碰撞检测 | 获取投射物列表 |

---

### UIManager

| 属性 | 值 |
|------|-----|
| **文件路径** | `src/managers/UIManager.js` |
| **类名** | `UIManager` |
| **代码量** | ~9KB / 315行 |

#### 职责边界

✅ **负责**：
- HUD 组件创建与布局
- 血条、经验条更新
- 技能槽 CD 显示
- 冲刺指示器状态
- 灵石槽动画
- 游戏结束面板显示

❌ **不负责**：
- 具体组件实现（→ `ui/hud/*`）
- 升级面板逻辑（→ LevelUpPanel）
- 游戏状态管理（→ GameStateManager）

#### 公开接口

```javascript
// 构造函数
constructor(scene)

// 创建 UI 元素
createUI()

// ⭐ 更新 UI 显示
update(health, kills, time, level = 1, exp = 0, nextLevelExp = 100)

// 更新冲刺状态
updateDashState(state) // { current, max }
consumeDash()
restoreDash()
setDashCharges(charges)

// 灵石管理
addSpiritStones(amount, fromX, fromY) // 带飞行动画
setSpiritStones(count) // 直接设置

// 技能槽管理
setSkillSlot(slotIndex, skillData)
setSkill(slotIndex, skillData) // 快捷方法
updateSkillCooldown(slotIndex, progress, remainingMs = 0)

// 播放升级动效
playLevelUpEffect() → Promise

// 游戏结束界面
showGameOver(survivalTime, kills, restartCallback)
hideGameOver()

// 销毁
destroy()
```

#### 依赖项 (Dependencies)

| 模块 | 调用方式 | 用途 |
|------|---------|------|
| `UITheme` | 静态导入 | 样式主题 |
| `HealthBar` | 实例化 | 血条组件 |
| `ExpBar` | 实例化 | 经验条组件 |
| `ScrollStatsFrame` | 实例化 | 卷轴统计框 |
| `SpiritStoneSlot` | 实例化 | 灵石槽组件 |
| `SkillSlotPanel` | 实例化 | 技能槽面板 |
| `DashIndicator` | 实例化 | 冲刺指示器 |
| `DamageVignette` | 实例化 | 受伤暗角 |
| `GameOverPanel` | 实例化 | 游戏结束面板 |

#### 被依赖项 (Dependents)

| 模块 | 调用点 | 用途 |
|------|--------|------|
| `GameScene` | `create()` | 初始化 UI |
| `GameScene` | `update()` | 每帧更新 HUD |
| `GameScene` | `handleGameOver()` | 显示游戏结束 |
| `SkillManager` | `notifyUIUpdate()` | 更新技能槽 |

---

### GameStateManager

| 属性 | 值 |
|------|-----|
| **文件路径** | `src/managers/GameStateManager.js` |
| **类名** | `GameStateManager` |
| **代码量** | ~3KB / 122行 |

#### 职责边界

✅ **负责**：
- 游戏状态管理（运行/结束）
- 击杀数统计
- 经验值与等级管理
- 游戏时间记录
- 升级事件触发

❌ **不负责**：
- UI 显示（→ UIManager）
- 波次管理（→ WaveManager）
- 具体的升级 UI（→ LevelUpPanel）

#### 公开接口

```javascript
// 构造函数
constructor(scene)

// 重置游戏状态
reset()

// 增加击杀数
addKill()

// 增加经验值（自动检查升级）
addExp(amount)

// 触发升级
levelUp()

// 获取已经过的游戏时间（毫秒）
getElapsedTime() → number

// 触发游戏结束
triggerGameOver()
handleGameOver()

// 检查游戏是否结束
isGameEnded() → boolean

// 获取当前击杀数
getKills() → number
```

#### 状态管理

| 状态 | 类型 | 说明 |
|------|------|------|
| `isGameOver` | `boolean` | 游戏是否结束 |
| `kills` | `number` | 击杀数量 |
| `startTime` | `number` | 游戏开始时间 |
| `level` | `number` | 当前等级 |
| `exp` | `number` | 当前经验 |
| `nextLevelExp` | `number` | 升级所需经验 |

---

## Entities

---

### Player

| 属性 | 值 |
|------|-----|
| **文件路径** | `src/entities/Player.js` |
| **类名** | `Player` |
| **代码量** | ~29KB / 853行 |

#### 职责边界

✅ **负责**：
- 玩家输入处理（移动、攻击、冲刺）
- 玩家状态管理（生命值、无敌帧）
- Spine 动画播放与状态机
- 普通攻击与重箭发射
- 冲刺充能与残影特效

❌ **不负责**：
- 技能发射（→ SkillManager）
- 碰撞检测（→ CollisionManager）
- UI 显示（→ UIManager）

#### 公开接口

```javascript
// 构造函数
constructor(scene, x, y)

// Spine 动画控制
playSpineAnimation(animName, loop = true)
playHurtAnimation()
playSkillAnimation()

// 获取子弹发射位置
getProjectileSpawnPosition() → { x, y }

// ⭐ 每帧更新
update(time, cursors, wasd, pointer, projectileManager = null, dashKey = null)

// 同步 Spine 对象位置
syncSpinePosition()

// 冲刺相关
handleDash(time, dashKey, cursors, wasd)
consumeDashCharge(time)
updateDashCooldowns(time)
updateDash(time)
createDashGhost()

// 攻击相关
handleAutoAttack(time, pointer, projectileManager)
handleRotation(pointer)
attemptAttack(time, pointer = null)
fireBasicAttack(targetX, targetY)
fireNormalArrow(startX, startY, targetX, targetY)
fireHeavyArrow(startX, startY, targetX, targetY)
performMeleeAttack() // @deprecated

// 移动处理
handleMovement(cursors, wasd)

// 受击与状态
takeDamage(amount, time) → boolean  // 返回是否存活
die()
startBlinkEffect(time)
updateInvincibility(time)
setVisible(visible)
```

#### 依赖项 (Dependencies)

| 模块 | 调用方式 | 用途 |
|------|---------|------|
| `GameConfig` | 静态导入 | 玩家配置 |
| `RealmManager` | 静态导入 | 获取境界属性 |
| `ProjectileManager` | 通过 Scene | 创建普攻投射物 |
| `Spine Plugin` | Phaser 插件 | 动画播放 |

#### 状态管理

| 状态 | 类型 | 说明 |
|------|------|------|
| `health` / `maxHealth` | `number` | 生命值 |
| `baseDamage` | `number` | 基础伤害（来自境界） |
| `moveSpeed` | `number` | 移动速度 |
| `isInvincible` | `boolean` | 无敌状态 |
| `isDead` | `boolean` | 死亡状态 |
| `isDashing` | `boolean` | 冲刺状态 |
| `dashCharges` | `number` | 冲刺充能数 |
| `currentAnimation` | `string` | 当前动画名 |
| `isAttacking` | `boolean` | 攻击动画中 |
| `isPlayingSkillAnim` | `boolean` | 技能动画中 |
| `attackCounter` | `number` | 普攻计数（触发重箭） |

---

### Enemy

| 属性 | 值 |
|------|-----|
| **文件路径** | `src/entities/Enemy.js` |
| **类名** | `Enemy` |
| **代码量** | ~12KB / 397行 |

#### 职责边界

✅ **负责**：
- 敌人 AI（追踪玩家）
- 敌人状态管理（生命值、移动）
- Spine 动画播放
- 受击/死亡反馈
- 攻击范围判定

❌ **不负责**：
- 何时生成（→ EnemyManager）
- 碰撞检测（→ CollisionManager）
- 对玩家造成伤害的判定（→ CollisionManager）

#### 公开接口

```javascript
// 构造函数
constructor(scene, x, y)

// Spine 动画控制
playSpineAnimation(animName, loop = true)
syncSpinePosition()

// 检查敌人是否存活/活跃
get active() → boolean

// ⭐ 每帧更新（追踪玩家）
update(playerX, playerY, time)

// 播放攻击动画
playAttackAnimation()

// ⭐ 受到伤害（返回是否被击杀）
takeDamage(amount) → boolean

// 动画反馈
playHitAnimation()
playDeathAnimation()

// 击退效果
knockback(fromX, fromY, time)

// 销毁敌人
destroy()
```

#### 状态管理

| 状态 | 类型 | 说明 |
|------|------|------|
| `health` | `number` | 当前生命值 |
| `isElite` | `boolean` | 是否精英（Enemy 始终为 false） |
| `isBeingKnockedBack` | `boolean` | 击退状态 |
| `isPlayingHitAnim` | `boolean` | 受击动画中 |
| `isPlayingDeathAnim` | `boolean` | 死亡动画中 |
| `lastAttackTime` | `number` | 上次攻击时间 |
| `attackCooldown` | `number` | 攻击冷却 |

---

### EliteEnemy

| 属性 | 值 |
|------|-----|
| **文件路径** | `src/entities/EliteEnemy.js` |
| **类名** | `EliteEnemy` |
| **代码量** | ~23KB / 约600行 |

#### 职责边界

继承自 `Enemy`，额外负责：
- 瞬移能力（靠近/远离瞬移）
- 残影特效
- 更高的属性值

#### 公开接口（额外）

```javascript
// 瞬移相关
tryTeleport(playerX, playerY, time)
teleportTo(x, y)
performTeleportAttack(targetX, targetY)
createAfterimage()
createTeleportParticles(x, y)
```

---

### SpineProjectile

| 属性 | 值 |
|------|-----|
| **文件路径** | `src/entities/SpineProjectile.js` |
| **类名** | `SpineProjectile` |
| **代码量** | ~14KB / 约400行 |

#### 职责边界

✅ **负责**：
- 投射物飞行逻辑
- Spine 动画播放
- 追踪目标逻辑
- 弹射逻辑
- 穿透计数

❌ **不负责**：
- 何时创建（→ ProjectileManager / SkillManager）
- 碰撞检测（→ CollisionManager）
- 伤害计算（→ CollisionManager）

#### 公开接口

```javascript
// 构造函数
constructor(scene, x, y, targetX, targetY, config)

// 每帧更新
update(time, enemies)

// 获取物理体
getPhysicsBody() → GameObject

// 命中敌人时调用（返回是否应销毁）
onHitEnemy(enemy) → boolean

// 查找下一个弹射目标
findBounceTarget(enemies, currentEnemy) → Enemy | null

// 销毁
destroy()
```

---

## 模块依赖矩阵

| 模块 ↓ 依赖 → | WM | EM | SM | CM | PM | UM | GSM | P | E | SP |
|--------------|----|----|----|----|----|----|-----|---|---|----|
| WaveManager | - | ✓ | | | | | | | | |
| EnemyManager | | - | | | | | | | ✓ | |
| SkillManager | | | - | | ✓ | | | ✓ | | |
| CollisionManager | ✓ | ✓ | | - | ✓ | | ✓ | ✓ | ✓ | ✓ |
| ProjectileManager | | | | | - | | | | | ✓ |
| UIManager | | | | | | - | | | | |
| GameStateManager | | | | | | | - | | | |
| Player | | | ✓ | | ✓ | | | - | | |

> WM=WaveManager, EM=EnemyManager, SM=SkillManager, CM=CollisionManager  
> PM=ProjectileManager, UM=UIManager, GSM=GameStateManager  
> P=Player, E=Enemy, SP=SpineProjectile

---

## 快速查找表

| 我想要... | 查找模块 | 关键方法 |
|----------|---------|---------|
| 生成敌人 | `EnemyManager` | `spawnEnemy()` / `spawnEliteEnemy()` |
| 发射技能 | `SkillManager` | `castSkill()` |
| 检测碰撞 | `CollisionManager` | `update()` |
| 创建投射物 | `ProjectileManager` | `createSpineProjectile()` |
| 更新 HUD | `UIManager` | `update()` |
| 处理敌人死亡 | `CollisionManager` | `handleEnemyDeath()` → `WaveManager.onEnemyKilled()` |
| 触发升级 | `GameStateManager` | `addExp()` → `levelUp()` |
| 开始新波次 | `WaveManager` | `startWave()` |
| 播放玩家动画 | `Player` | `playSpineAnimation()` |
