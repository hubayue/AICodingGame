# 架构文档

## 概述

修仙幸存者 MVP 采用模块化、面向对象的架构设计，基于 Phaser 3 游戏引擎构建。

## 核心设计原则

1. **关注点分离**: 实体、管理器、场景各司其职
2. **单一职责**: 每个类只负责一个明确的功能
3. **依赖注入**: 通过构造函数传递依赖
4. **可测试性**: 所有核心逻辑都可以单元测试
5. **可扩展性**: 易于添加新功能和新系统

## 架构层次

```
┌─────────────────────────────────────┐
│         GameScene (场景层)           │
│  - 整合所有系统                      │
│  - 管理游戏循环                      │
│  - 处理输入                          │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│        Managers (管理器层)           │
│  - EnemyManager                     │
│  - ProjectileManager                │
│  - CollisionManager                 │
│  - UIManager                        │
│  - GameStateManager                 │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│        Entities (实体层)             │
│  - Player                           │
│  - Enemy                            │
│  - Projectile                       │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│         Config (配置层)              │
│  - GameConfig                       │
└─────────────────────────────────────┘
```

## 核心组件

### 1. 配置层 (Config)

**文件**: `src/config.js`

**职责**:
- 定义所有游戏常量
- 集中管理配置参数
- 便于调整游戏平衡

**特点**:
- 只读配置对象
- 分类清晰（玩家、敌人、弹幕等）
- 包含详细注释

### 2. 实体层 (Entities)

#### Player (玩家)

**文件**: `src/entities/Player.js`

**职责**:
- 处理玩家移动
- 管理玩家状态（生命值、无敌状态）
- 处理自动攻击
- 处理受伤逻辑

**关键方法**:
- `update()`: 每帧更新
- `handleMovement()`: 处理移动输入
- `handleRotation()`: 处理朝向
- `handleAutoAttack()`: 处理自动攻击
- `takeDamage()`: 受到伤害
- `isDead()`: 检查是否死亡

#### Enemy (敌人)

**文件**: `src/entities/Enemy.js`

**职责**:
- 追击玩家
- 管理敌人状态（生命值、击退状态）
- 处理受伤和死亡

**关键方法**:
- `update()`: 更新追击逻辑
- `takeDamage()`: 受到伤害
- `knockback()`: 击退效果
- `destroy()`: 销毁并播放动画

#### Projectile (弹幕)

**文件**: `src/entities/Projectile.js`

**职责**:
- 管理弹幕飞行
- 检测边界
- 处理销毁

**关键方法**:
- `update()`: 检查边界
- `isOutOfBounds()`: 判断是否飞出屏幕
- `destroy()`: 销毁弹幕

### 3. 管理器层 (Managers)

#### EnemyManager (敌人管理器)

**文件**: `src/managers/EnemyManager.js`

**职责**:
- 管理所有敌人实例
- 控制敌人生成
- 更新所有敌人

**关键方法**:
- `update()`: 更新所有敌人和生成逻辑
- `spawnEnemy()`: 生成新敌人
- `getRandomSpawnPosition()`: 获取随机生成位置
- `removeEnemy()`: 移除敌人

**生成机制**:
- 基于时间的动态生成间隔
- 屏幕边缘外随机位置
- 数量上限控制

#### ProjectileManager (弹幕管理器)

**文件**: `src/managers/ProjectileManager.js`

**职责**:
- 管理所有弹幕实例
- 创建新弹幕
- 更新和清理弹幕

**关键方法**:
- `update()`: 更新所有弹幕
- `createProjectile()`: 创建新弹幕
- `removeProjectile()`: 移除弹幕
- `clear()`: 清除所有弹幕

#### CollisionManager (碰撞管理器)

**文件**: `src/managers/CollisionManager.js`

**职责**:
- 检测所有碰撞
- 处理碰撞响应
- 协调伤害计算

**关键方法**:
- `update()`: 每帧检测碰撞
- `checkProjectileEnemyCollisions()`: 检测弹幕与敌人
- `checkPlayerEnemyCollisions()`: 检测玩家与敌人
- `handleProjectileEnemyCollision()`: 处理弹幕碰撞
- `handlePlayerEnemyCollision()`: 处理玩家碰撞

**碰撞检测策略**:
- 使用 Phaser 的 `physics.overlap()`
- 手动遍历所有实体对
- 优化：弹幕击中后立即跳出循环

#### UIManager (UI 管理器)

**文件**: `src/managers/UIManager.js`

**职责**:
- 管理所有 UI 元素
- 更新 UI 显示
- 显示游戏结束界面

**关键方法**:
- `createUI()`: 创建 UI 元素
- `update()`: 更新 UI 显示
- `showGameOver()`: 显示游戏结束界面
- `hideGameOver()`: 隐藏游戏结束界面

**UI 元素**:
- 生命值（左上角）
- 击杀数（右上角）
- 游戏时间（顶部中央）
- 游戏结束界面（遮罩、统计、按钮）

#### GameStateManager (游戏状态管理器)

**文件**: `src/managers/GameStateManager.js`

**职责**:
- 管理游戏全局状态
- 追踪游戏时间
- 管理击杀计数

**关键方法**:
- `reset()`: 重置游戏状态
- `addKill()`: 增加击杀数
- `getElapsedTime()`: 获取游戏时间
- `triggerGameOver()`: 触发游戏结束

### 4. 场景层 (Scenes)

#### GameScene (主游戏场景)

**文件**: `src/scenes/GameScene.js`

**职责**:
- 整合所有系统
- 管理游戏循环
- 处理输入
- 协调各个管理器

**生命周期**:
1. `constructor()`: 初始化场景
2. `create()`: 创建所有实体和管理器
3. `update()`: 每帧更新所有系统

**游戏循环顺序**:
1. 检查游戏是否结束
2. 更新玩家
3. 检查玩家是否死亡
4. 更新敌人
5. 更新弹幕
6. 更新碰撞检测
7. 更新 UI

## 数据流

```
用户输入 → Player → ProjectileManager → Projectile
                ↓
         GameScene.update()
                ↓
    ┌───────────┴───────────┐
    ↓                       ↓
EnemyManager          CollisionManager
    ↓                       ↓
  Enemy              检测碰撞 → 伤害计算
                            ↓
                    GameStateManager
                            ↓
                       UIManager
```

## 扩展指南

### 添加新实体类型

1. 在 `src/entities/` 创建新类
2. 实现必要的方法：`constructor`, `update`, `destroy`
3. 创建对应的管理器（如果需要）
4. 在 `GameScene` 中集成

### 添加新管理器

1. 在 `src/managers/` 创建新类
2. 在 `GameScene.create()` 中初始化
3. 在 `GameScene.update()` 中调用更新方法
4. 处理与其他管理器的交互

### 添加新场景

1. 在 `src/scenes/` 创建新场景类
2. 继承 `Phaser.Scene`
3. 在 `src/main.js` 中注册
4. 使用 `this.scene.start()` 切换场景

## 性能考虑

### 当前优化

1. **对象池**: 暂未实现，未来可优化
2. **碰撞检测**: 使用 Phaser 内置优化
3. **数组操作**: 倒序遍历以安全删除元素
4. **边界检查**: 只在必要时进行

### 未来优化方向

1. 实现对象池减少 GC 压力
2. 使用空间分区优化碰撞检测
3. 使用 Phaser Groups 简化管理
4. 添加性能监控

## 测试策略

### 单元测试

- 测试独立的类和方法
- 使用 Jest 框架
- Mock Phaser 依赖

### 属性测试

- 测试通用属性
- 使用 fast-check 库
- 验证不变量

### 集成测试

- 测试系统间交互
- 验证完整游戏流程

## 依赖关系

```
GameScene
  ├── Player
  ├── EnemyManager
  │   └── Enemy
  ├── ProjectileManager
  │   └── Projectile
  ├── CollisionManager
  │   ├── Player
  │   ├── EnemyManager
  │   ├── ProjectileManager
  │   └── GameStateManager
  ├── UIManager
  └── GameStateManager
```

## 配置管理

所有配置集中在 `src/config.js`：

- **优点**: 易于调整平衡性
- **优点**: 避免魔法数字
- **优点**: 便于测试不同配置

## 总结

这个架构设计：

✅ **模块化**: 每个模块职责清晰
✅ **可测试**: 依赖注入，易于 mock
✅ **可扩展**: 易于添加新功能
✅ **可维护**: 代码组织清晰
✅ **高性能**: 使用 Phaser 优化

适合作为更复杂游戏的基础架构。
