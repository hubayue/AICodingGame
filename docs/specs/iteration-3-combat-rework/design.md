# Design: 角色战斗系统重构（Iteration 3）

## 1. 架构概览 (Architecture Overview)

本次重构涉及多个系统的协同改造，主要模块及其交互如下：

### 系统组件图

```mermaid
graph TD
    subgraph 输入层
        A[KeyboardInput] --> B[InputManager]
        A1[MouseInput] --> B
    end

    subgraph 玩家系统
        B --> C[Player]
        C --> D[PlayerAnimationController]
        C --> E[PlayerSkillController]
    end

    subgraph 技能系统
        E --> F[SkillManager]
        F --> G[SkillSlot Q - 飞剑术]
        F --> H[SkillSlot E - 火球术]
        F --> I[SkillSlot R - 毒镖术]
        F --> J[CooldownManager]
    end

    subgraph 弹幕系统
        E --> K[ProjectileManager]
        K --> L[SpineProjectile]
        L --> M[SpineEffectPool]
    end

    subgraph UI系统
        J --> N[SkillSlotPanel]
        N --> O[CDMask]
        N --> P[CDTimer]
    end

    subgraph 战斗系统
        L --> Q[CollisionManager]
        Q --> R[Enemy]
        L --> S[TrackingSystem]
    end
```

---

## 2. 数据结构 (Data Structures)

### 2.1 技能配置 (SkillConfig)

```javascript
const SkillConfig = {
    FLYING_SWORD: {
        id: 'flying_sword',
        name: '飞剑术',
        keyCode: 'Q',
        cooldown: 1200,        // 毫秒
        damage: 15,
        speed: 400,
        spineAsset: 'effect_one',
        animationName: 'fly_37',
        pierce: true,
        pierceCount: 3,        // 最大穿透数
        levels: {
            1: { pierce: true, tracking: false, multishot: 1 },
            2: { pierce: true, tracking: true, trackingCount: 2, damageDecay: [1.0, 0.7, 0.5] },
            3: { pierce: true, tracking: true, trackingCount: 2, multishot: 3, damageDecay: [1.0, 0.7, 0.5] }
        }
    },
    FIREBALL: {
        id: 'fireball',
        name: '火球术',
        keyCode: 'E',
        cooldown: 2000,
        damage: 20,
        speed: 350,
        spineAsset: 'effect_two',
        animationName: 'fly_22',
        explosionRadius: 80
    },
    POISON_DART: {
        id: 'poison_dart',
        name: '毒镖术',
        keyCode: 'R',
        cooldown: 1500,
        damage: 10,
        speed: 450,
        spineAsset: 'effect_one',
        animationName: 'fly_46',
        poisonDuration: 3000,
        poisonDamage: 5
    }
};
```

### 2.2 技能槽位状态 (SkillSlotState)

```javascript
class SkillSlotState {
    constructor() {
        this.skillId = null;           // 技能ID，未解锁时为 null
        this.level = 0;                // 技能等级 (0 = 未解锁)
        this.cooldownEnd = 0;          // CD 结束时间戳
        this.isReady = true;           // 是否可用
    }
}
```

### 2.3 Spine 弹幕配置 (SpineProjectileConfig)

```javascript
class SpineProjectileConfig {
    constructor(options) {
        this.spineKey = options.spineKey;         // Spine 资产 key
        this.animationName = options.animationName; // 动画名称
        this.scale = options.scale || 0.3;
        this.speed = options.speed;
        this.damage = options.damage;
        this.pierce = options.pierce || false;
        this.pierceCount = options.pierceCount || 1;
        this.tracking = options.tracking || false;
        this.trackingCount = options.trackingCount || 0;
        this.damageDecay = options.damageDecay || [1.0];
    }
}
```

---

## 3. 接口定义 (Interfaces / APIs)

### 3.1 Player 类扩展

```javascript
class Player {
    // 新增动画方法
    playHurtAnimation()              // 播放受击动画
    
    // 远程普攻
    fireBasicAttack(targetX, targetY)  // 发射普攻子弹
    
    // 技能释放
    castSkill(skillSlot: 'Q' | 'E' | 'R')  // 通过按键释放技能
    
    // 技能解锁
    unlockSkill(skillId: string)     // 解锁/升级技能
    hasSkill(skillId: string): boolean
    getSkillLevel(skillId: string): number
}
```

### 3.2 SkillManager 类重构

```javascript
class SkillManager {
    // 槽位管理
    slots: Map<string, SkillSlotState>  // 'Q', 'E', 'R'
    
    // 技能解锁
    unlockSkill(skillId: string): void
    upgradeSkill(skillId: string): void
    
    // 技能释放
    castSkill(keyCode: string, time: number, targetX: number, targetY: number): boolean
    
    // CD 管理
    isSkillReady(keyCode: string): boolean
    getRemainingCooldown(keyCode: string): number  // 返回剩余毫秒
    getCooldownProgress(keyCode: string): number   // 返回 0-1 进度
    
    // 更新
    update(time: number): void
}
```

### 3.3 ProjectileManager 扩展

```javascript
class ProjectileManager {
    // 创建 Spine 弹幕
    createSpineProjectile(
        x: number, 
        y: number, 
        targetX: number, 
        targetY: number, 
        config: SpineProjectileConfig
    ): SpineProjectile
    
    // 弹幕池管理
    spineProjectilePool: Map<string, SpineProjectile[]>
}
```

### 3.4 SpineProjectile 类（新增）

```javascript
class SpineProjectile {
    constructor(scene, x, y, config)
    
    // 核心属性
    spineObject: Phaser.SpineGameObject
    velocity: Phaser.Math.Vector2
    hitCount: number              // 已穿透次数
    damageFalloff: number[]       // 伤害衰减系数
    
    // 追踪相关
    isTracking: boolean
    trackingTarget: Enemy | null
    remainingTrackingCount: number
    
    // 方法
    update(time: number, enemies: Enemy[]): void
    onHitEnemy(enemy: Enemy): boolean  // 返回是否销毁
    findNextTrackingTarget(enemies: Enemy[], excludeList: Set<Enemy>): Enemy | null
    destroy(): void
}
```

### 3.5 SkillSlotPanel 扩展

```javascript
class SkillSlotPanel {
    // 新增 CD 数字显示
    updateCooldownWithTimer(slotIndex: number, remainingMs: number, totalMs: number): void
    
    // 内部新增
    _cdTimerTexts: Phaser.GameObjects.Text[]  // CD 秒数文本
}
```

---

## 4. 逻辑流程 (Logic Flow)

### 4.1 主动技能释放流程

```mermaid
sequenceDiagram
    participant Input as KeyboardInput
    participant Player as Player
    participant SM as SkillManager
    participant PM as ProjectileManager
    participant UI as SkillSlotPanel

    Input->>Player: keyDown('Q')
    Player->>SM: castSkill('Q', time, targetX, targetY)
    
    alt 技能未解锁
        SM-->>Player: return false
    else CD 未就绪
        SM-->>Player: return false
    else 可以释放
        SM->>SM: startCooldown('Q')
        SM->>PM: createSpineProjectile(config)
        PM->>PM: 创建 SpineProjectile 实例
        SM-->>Player: return true
        Player->>Player: playSpineAnimation('attack', false)
    end

    loop 每帧更新
        SM->>SM: update(time)
        SM->>UI: updateCooldownWithTimer(slotIndex, remainingMs, totalMs)
    end
```

### 4.2 飞剑术追踪穿透流程 (Lv2+)

```mermaid
sequenceDiagram
    participant Proj as SpineProjectile
    participant CM as CollisionManager
    participant Enemy1 as Enemy #1
    participant Enemy2 as Enemy #2
    participant Enemy3 as Enemy #3

    Proj->>Enemy1: 碰撞检测
    CM->>Proj: onHitEnemy(Enemy1)
    Proj->>Proj: hitCount++, damage * damageDecay[0]
    Proj->>Enemy1: takeDamage(15)
    
    alt hitCount < pierceCount && tracking
        Proj->>Proj: findNextTrackingTarget(excludeList)
        Proj->>Proj: trackingTarget = Enemy2
        Proj->>Proj: 调整速度方向指向 Enemy2
    end

    Proj->>Enemy2: 碰撞检测 (追踪命中)
    CM->>Proj: onHitEnemy(Enemy2)
    Proj->>Proj: hitCount++, damage * damageDecay[1]
    Proj->>Enemy2: takeDamage(10.5)

    alt hitCount < pierceCount && remainingTrackingCount > 0
        Proj->>Proj: findNextTrackingTarget(excludeList)
        Proj->>Proj: trackingTarget = Enemy3
    else
        Proj->>Proj: destroy()
    end
```

### 4.3 升级三选一流程

```mermaid
sequenceDiagram
    participant Game as GameScene
    participant LU as LevelUpPanel
    participant SM as SkillManager
    participant UI as SkillSlotPanel

    Game->>Game: player.gainExp(amount)
    Game->>Game: checkLevelUp()
    
    alt 达到升级经验
        Game->>LU: show()
        Game->>Game: 暂停游戏
        LU->>LU: 生成三个技能/天赋选项
        
        LU-->>Game: onSkillSelected(skillId)
        Game->>SM: unlockSkill(skillId) 或 upgradeSkill(skillId)
        SM->>UI: setSkill(slotIndex, skillData)
        Game->>LU: hide()
        Game->>Game: 恢复游戏
    end
```

---

## 5. 资产加载 (Asset Loading)

### 5.1 Spine 资产预加载

```javascript
// LoadingScene.js
preload() {
    // 角色 Spine
    this.load.spine('hero_spine', 
        'assets/Spine/Hero/Heilongjun.json',
        'assets/Spine/Hero/Heilongjun.atlas'
    );
    
    // 特效 Spine (One)
    this.load.spine('effect_one',
        'assets/Spine/Effect/One/fly1.json',
        'assets/Spine/Effect/One/fly1.atlas'
    );
    
    // 特效 Spine (Two)
    this.load.spine('effect_two',
        'assets/Spine/Effect/Two/fly2.json',
        'assets/Spine/Effect/Two/fly2.atlas'
    );
}
```

### 5.2 动画名称映射

| 用途 | Spine Key | Animation Name |
|------|-----------|----------------|
| 普攻子弹 | effect_one | fly_2 |
| 飞剑术 | effect_one | fly_37 |
| 火球术 | effect_two | fly_22 |
| 毒镖术 | effect_one | fly_46 |
| 角色站立 | hero_spine | stand |
| 角色移动 | hero_spine | run |
| 角色攻击 | hero_spine | attack |
| 角色受击 | hero_spine | hurt |
| 角色死亡 | hero_spine | dead |

---

## 6. 边界情况与错误处理 (Edge Cases & Error Handling)

### 6.1 动画名称不存在
- 在创建 SpineProjectile 时，检查动画是否存在
- 如不存在，回退到使用圆形 Graphics 作为 Fallback

### 6.2 追踪目标死亡
- 每帧更新时检查 trackingTarget 是否仍然存活
- 如目标已死亡，立即寻找下一个目标或改为直线飞行

### 6.3 无敌人可追踪
- 如果场上无有效敌人，SpineProjectile 保持当前方向直线飞行
- 飞出屏幕后销毁

### 6.4 技能 CD 期间切换场景
- 场景切换时保存 CD 状态到 GameState
- 返回战斗场景时恢复 CD 状态

---

## 7. 性能优化 (Performance)

### 7.1 Spine 对象池
- 预创建一定数量的 SpineProjectile 实例放入对象池
- 释放技能时从池中取用，销毁时归还

### 7.2 追踪目标搜索优化
- 使用空间分区（如四叉树）加速最近敌人搜索
- 限制搜索半径（如 500 像素）

### 7.3 动画共享
- 相同 Spine 资产的多个弹幕共享 Skeleton Data
- 避免重复解析 JSON
