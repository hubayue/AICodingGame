# Boss 系统设计文档

> **设计ID**: BOSS-DESIGN-001  
> **创建日期**: 2026-01-30  
> **关联需求**: BOSS-001

---

## 1. 架构影响分析

### 1.1 受影响模块

| 模块 | 变更类型 | 风险等级 | 备注 |
|------|---------|---------|------|
| **Boss.js** | 新增 | 低 | 新实体类，参考 EliteEnemy 架构 |
| **BossManager.js** | 新增 | 低 | Boss AI、技能调度、生命周期管理 |
| **config.js** | 修改 | 低 | 新增 `BOSS` 配置块 |
| **LoadingScene.js** | 修改 | 低 | 加载 Boss Spine 资源 |
| **EnemyManager.js** | 修改 | 中 | 新增 `spawnBoss()` 方法 |
| **CollisionManager.js** | 修改 | 中 | Boss 与玩家碰撞、Boss 子弹检测 |
| **GameScene.js** | 修改 | 中 | 初始化 BossManager，绑定触发事件 |
| **WaveManager.js** | 可选修改 | 低 | Boss 出现时机（如第5波次触发） |

### 1.2 依赖链检查

```
GameScene
    └──> BossManager (新增)
              └──> Boss (新增)
              └──> ProjectileManager (复用)
                        └──> SpineProjectile (复用)

CollisionManager
    └──> Boss (新增检测目标)
    └──> BossProjectile (新增 Boss 子弹列表)
```

- `BossManager` → `Boss`: ✅ 新建，互相独立
- `BossManager` → `ProjectileManager.createSpineProjectile()`: ✅ 复用现有接口
- `CollisionManager` → 新增检测 Boss 子弹: ⚠️ 需确保与现有逻辑兼容

---

## 2. 系统架构

### 2.1 模块关系图

```mermaid
graph TD
    subgraph Scenes
        GS[GameScene]
    end
    
    subgraph Managers
        BM[BossManager - 新增]
        PM[ProjectileManager]
        CM[CollisionManager]
        WM[WaveManager]
    end
    
    subgraph Entities
        B[Boss - 新增]
        BP[BossProjectile - Boss子弹]
    end
    
    GS --> BM
    GS --> WM
    BM --> B
    BM --> PM
    PM --> BP
    CM --> B
    CM --> BP
    WM -.->|触发Boss| BM
```

### 2.2 数据流

```
┌─────────────────────────────────────────────────────────────────┐
│                      WaveManager                                 │
│  - 检测 Boss 触发条件（如第5波次完成）                            │
│  - 调用 BossManager.spawnBoss()                                  │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BossManager                                 │
│  - 初始化 Boss 实例                                              │
│  - 每帧更新 Boss AI                                              │
│  - 调度 Boss 技能释放                                            │
│  - 创建 Boss 子弹（通过 ProjectileManager）                      │
└─────────────────────────────────────────────────────────────────┘
                                │
            ┌───────────────────┴───────────────────┐
            │                                       │
            ▼                                       ▼
┌───────────────────────┐               ┌───────────────────────┐
│        Boss           │               │  ProjectileManager    │
│  - 生命值管理          │               │  - createBossFireball()│
│  - Spine 动画状态机    │               │  - Boss 子弹列表管理   │
│  - 受击/死亡逻辑       │               └───────────────────────┘
└───────────────────────┘                           │
            │                                       │
            ▼                                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                      CollisionManager                            │
│  - 检测 Projectile ↔ Boss 碰撞                                   │
│  - 检测 BossProjectile ↔ Player 碰撞 (新增)                      │
│  - 检测 Player ↔ Boss 碰撞                                       │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. 详细设计

### 3.1 Boss 实体类 (`src/entities/Boss.js`)

#### 类结构

```javascript
class Boss {
    constructor(scene, x, y)
    
    // Spine 动画
    playSpineAnimation(animName, loop = true)
    syncSpinePosition()
    
    // 生命周期
    get active()
    update(playerX, playerY, time)
    
    // AI 行为
    moveTowardsPlayer(playerX, playerY)
    shouldAttack(playerX, playerY)
    performAttack(targetX, targetY, time)
    enterRageMode()
    
    // 战斗
    takeDamage(amount)
    playHitAnimation()
    playDeathAnimation()
    knockback(fromX, fromY, time)
    
    // 销毁
    destroy()
}
```

#### 关键属性

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `health` | number | 1000 | 当前生命值 |
| `maxHealth` | number | 1000 | 最大生命值 |
| `speed` | number | 50 | 基础移动速度（较慢） |
| `attackDamage` | number | 30 | 攻击伤害 |
| `attackCooldown` | number | 2500 | 攻击冷却（ms） |
| `isRaging` | boolean | false | 是否处于狂暴模式 |
| `rageThreshold` | number | 0.5 | 狂暴触发阈值（50%血量） |

#### Spine 动画映射

| 动画名 | 用途 | 循环 |
|--------|------|------|
| `dj` | 待机 | ✅ |
| `gj` | 攻击（张嘴喷射） | ❌ |
| `sj` | 受击 | ❌ |
| `yd` | 移动 | ✅ |
| `sw` | 死亡 | ❌ |

### 3.2 BossManager (`src/managers/BossManager.js`)

#### 类结构

```javascript
class BossManager {
    constructor(scene, player, projectileManager, enemyManager)
    
    // Boss 生成
    spawnBoss(x, y)
    showSpawnWarning(x, y)
    
    // 更新
    update(time)
    
    // 技能释放
    castDragonBreath(boss, targetX, targetY, time)
    
    // Boss 子弹管理
    getBossProjectiles()
    
    // 事件
    onBossKilled(boss)
    
    // 销毁
    destroy()
}
```

#### Boss 子弹创建流程

```mermaid
sequenceDiagram
    participant BM as BossManager
    participant B as Boss
    participant PM as ProjectileManager
    participant SP as SpineProjectile

    BM->>B: update() - 检测攻击条件
    B->>B: shouldAttack() = true
    B->>B: playSpineAnimation('gj')
    B->>BM: performAttack(targetX, targetY)
    BM->>PM: createSpineProjectile(config)
    PM->>SP: new SpineProjectile()
    SP-->>PM: projectile 实例
    PM-->>BM: projectile 实例
    BM->>BM: bossProjectiles.push(projectile)
```

### 3.3 碰撞检测扩展

#### CollisionManager 新增方法

```javascript
// 检测 Boss 子弹与玩家的碰撞
checkBossProjectilePlayerCollisions(time) {
    const bossProjectiles = this.scene.bossManager?.getBossProjectiles() || [];
    
    for (const projectile of bossProjectiles) {
        if (!projectile.active) continue;
        
        const dist = Phaser.Math.Distance.Between(
            projectile.x, projectile.y,
            this.player.x, this.player.y
        );
        
        if (dist < projectile.radius + this.player.radius) {
            this.handleBossProjectileHit(projectile);
        }
    }
}

handleBossProjectileHit(projectile) {
    const damage = projectile.config.damage || 30;
    this.player.takeDamage(damage, this.scene.time.now);
    projectile.destroy();
}
```

### 3.4 配置设计 (`config.js` 新增)

```javascript
// Boss 配置
BOSS: {
    // 龙形 Boss - 青龙
    DRAGON: {
        ID: 'qinglong',
        NAME: '青龙',
        
        // 基础属性
        HEALTH: 1000,
        DAMAGE: 30,
        SPEED: 50,
        RADIUS: 80,
        
        // 攻击配置
        ATTACK: {
            COOLDOWN: 2500,              // 攻击冷却（毫秒）
            RANGE: 400,                   // 攻击范围
            MIN_DISTANCE: 150,            // 最小攻击距离（保持远程）
        },
        
        // 龙息技能（远程攻击）
        DRAGON_BREATH: {
            DAMAGE: 35,
            SPEED: 280,
            PROJECTILE_COUNT: 1,          // 基础模式单发
            RAGE_PROJECTILE_COUNT: 3,     // 狂暴模式3发扇形
            SPINE_ASSET: 'effect_one',
            ANIM_NAME: 'fly_61',          // 复用主角重箭特效
            SCALE: 1.0,
            RADIUS: 30,
            TRACKING: false,              // 基础模式不追踪
            RAGE_TRACKING: true,          // 狂暴模式追踪
        },
        
        // 狂暴模式
        RAGE: {
            THRESHOLD: 0.5,               // 50% 血量触发
            ATTACK_SPEED_BONUS: 0.3,      // 攻击速度 +30%
            MOVE_SPEED_BONUS: 0.2,        // 移动速度 +20%
        },
        
        // 掉落配置
        DROPS: {
            EXP_ORB_COUNT: 15,
            SPIRIT_STONE_COUNT: 5,
        },
        
        // Spine 资源
        SPINE_ASSET: 'boss_dragon',
        ANIMATIONS: {
            IDLE: 'dj',
            ATTACK: 'gj',
            HURT: 'sj',
            MOVE: 'yd',
            DEATH: 'sw'
        },
        SCALE: 0.5,                       // 根据实际资源调整
    }
}
```

---

## 4. 接口定义

### 4.1 BossManager 公开接口

```javascript
/**
 * @class BossManager
 * @description Boss 管理器，负责 Boss 生成、AI 更新和技能调度
 */
class BossManager {
    /**
     * @param {Phaser.Scene} scene - Phaser 场景实例
     * @param {Player} player - 玩家实例
     * @param {ProjectileManager} projectileManager - 投射物管理器
     * @param {EnemyManager} enemyManager - 敌人管理器
     */
    constructor(scene, player, projectileManager, enemyManager)
    
    /**
     * 生成 Boss
     * @param {number} x - X 坐标
     * @param {number} y - Y 坐标
     * @returns {Boss} Boss 实例
     */
    spawnBoss(x, y)
    
    /**
     * 每帧更新
     * @param {number} time - 当前游戏时间
     */
    update(time)
    
    /**
     * 获取 Boss 子弹列表
     * @returns {SpineProjectile[]}
     */
    getBossProjectiles()
    
    /**
     * 获取当前存活的 Boss
     * @returns {Boss|null}
     */
    getActiveBoss()
}
```

### 4.2 Boss 实体公开接口

```javascript
/**
 * @class Boss
 * @description Boss 实体，具备 Spine 动画和远程攻击能力
 */
class Boss {
    /**
     * @param {Phaser.Scene} scene
     * @param {number} x
     * @param {number} y
     */
    constructor(scene, x, y)
    
    /**
     * 每帧更新
     * @param {number} playerX
     * @param {number} playerY
     * @param {number} time
     */
    update(playerX, playerY, time)
    
    /**
     * 受到伤害
     * @param {number} amount - 伤害值
     * @returns {boolean} 是否被击杀
     */
    takeDamage(amount)
    
    /**
     * 检查 Boss 是否存活
     * @returns {boolean}
     */
    get active()
}
```

---

## 5. 错误处理

| 场景 | 处理方式 |
|------|---------|
| Boss Spine 资源加载失败 | 使用占位圆形，控制台警告 |
| Boss 子弹超出屏幕 | 自动销毁，回收资源 |
| Boss 在屏幕外生成 | 计算安全生成点，确保在可视范围内 |

---

## 6. 测试要点

1. **单元测试**
   - Boss 生命值正确扣减
   - 狂暴模式正确触发
   - 动画状态切换正确

2. **集成测试**
   - Boss 子弹与玩家碰撞检测
   - 玩家投射物与 Boss 碰撞检测
   - Boss 死亡后掉落物生成

3. **性能测试**
   - 60FPS 下 Boss 动画流畅
   - 多个 Boss 子弹不造成帧率下降
