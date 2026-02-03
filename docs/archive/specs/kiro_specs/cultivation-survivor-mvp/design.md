# 设计文档：修仙幸存者 MVP

## 概述

本设计文档描述了修仙幸存者 MVP 版本的技术实现方案。游戏使用 Phaser 3 框架构建，采用面向对象的架构设计，将游戏逻辑分离为独立的系统和组件。

核心设计理念：
- 使用 Phaser 的 Scene 系统管理游戏状态
- 使用 Phaser 的 Physics 系统处理碰撞检测
- 将游戏逻辑模块化，便于后续扩展
- 使用简单的几何图形作为占位符，便于快速原型开发

## 架构

### 整体架构

```
游戏入口 (index.html + main.js)
    ↓
Phaser Game 实例
    ↓
GameScene (主游戏场景)
    ├── Player (玩家实体)
    ├── EnemyManager (敌人管理器)
    ├── ProjectileManager (弹幕管理器)
    ├── CollisionManager (碰撞管理器)
    ├── UIManager (UI 管理器)
    └── GameStateManager (游戏状态管理器)
```

### 技术栈

- **Phaser 3**: 游戏引擎框架
- **JavaScript (ES6+)**: 编程语言
- **HTML5 Canvas**: 渲染目标
- **Phaser Arcade Physics**: 物理引擎

### 文件结构

```
cultivation-survivor/
├── index.html              # 游戏入口 HTML
├── src/
│   ├── main.js            # Phaser 配置和启动
│   ├── config.js          # 游戏常量配置
│   ├── scenes/
│   │   └── GameScene.js   # 主游戏场景
│   ├── entities/
│   │   ├── Player.js      # 玩家类
│   │   ├── Enemy.js       # 敌人类
│   │   └── Projectile.js  # 弹幕类
│   └── managers/
│       ├── EnemyManager.js      # 敌人生成管理
│       ├── ProjectileManager.js # 弹幕管理
│       ├── CollisionManager.js  # 碰撞检测管理
│       ├── UIManager.js         # UI 管理
│       └── GameStateManager.js  # 游戏状态管理
└── assets/                # 资源文件（暂时为空）
```

## 组件与接口

### 1. 配置文件 (config.js)

定义游戏的所有常量和配置参数：

```javascript
export const GameConfig = {
  // 画布配置
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 600,
  
  // 玩家配置
  PLAYER: {
    SPEED: 150,
    MAX_HEALTH: 100,
    RADIUS: 16,
    COLOR: 0x3498db,
    INVINCIBILITY_DURATION: 500,
    BLINK_INTERVAL: 100
  },
  
  // 敌人配置
  ENEMY: {
    SPEED: 80,
    HEALTH: 30,
    DAMAGE: 5,
    RADIUS: 12,
    COLOR: 0xe74c3c,
    KNOCKBACK_DISTANCE: 20,
    SPAWN_DISTANCE: 50,
    MAX_COUNT: 50
  },
  
  // 弹幕配置
  PROJECTILE: {
    SPEED: 300,
    DAMAGE: 10,
    RADIUS: 6,
    COLOR: 0x1abc9c,
    FIRE_RATE: 1000
  },
  
  // 生成配置
  SPAWN: {
    INITIAL_INTERVAL: 2000,
    INTERVAL_TIER_1: 1500,
    INTERVAL_TIER_2: 1000,
    TIER_1_TIME: 30000,
    TIER_2_TIME: 60000
  },
  
  // 视觉配置
  VISUAL: {
    BACKGROUND_COLOR: 0x2d5016,
    FADE_OUT_DURATION: 300
  }
};
```

### 2. 主入口 (main.js)

初始化 Phaser 游戏实例：

```javascript
import { GameScene } from './scenes/GameScene.js';
import { GameConfig } from './config.js';

const config = {
  type: Phaser.AUTO,
  width: GameConfig.CANVAS_WIDTH,
  height: GameConfig.CANVAS_HEIGHT,
  backgroundColor: GameConfig.VISUAL.BACKGROUND_COLOR,
  physics: {
    default: 'arcade',
    arcade: {
      debug: false
    }
  },
  scene: [GameScene]
};

const game = new Phaser.Game(config);
```

### 3. 玩家类 (Player.js)

```javascript
class Player {
  constructor(scene, x, y) {
    this.scene = scene;
    this.health = GameConfig.PLAYER.MAX_HEALTH;
    this.isInvincible = false;
    this.lastFireTime = 0;
    
    // 创建 Phaser 精灵
    this.sprite = scene.add.circle(x, y, GameConfig.PLAYER.RADIUS, GameConfig.PLAYER.COLOR);
    scene.physics.add.existing(this.sprite);
    this.sprite.body.setCollideWorldBounds(true);
  }
  
  update(time, cursors, pointer) {
    // 处理移动输入
    // 处理朝向
    // 处理自动攻击
  }
  
  takeDamage(amount) {
    // 处理受伤逻辑
    // 触发无敌时间
    // 播放受击效果
  }
  
  fireProjectile(targetX, targetY) {
    // 发射灵气弹
  }
  
  isDead() {
    return this.health <= 0;
  }
}
```

### 4. 敌人类 (Enemy.js)

```javascript
class Enemy {
  constructor(scene, x, y) {
    this.scene = scene;
    this.health = GameConfig.ENEMY.HEALTH;
    
    // 创建 Phaser 精灵
    this.sprite = scene.add.circle(x, y, GameConfig.ENEMY.RADIUS, GameConfig.ENEMY.COLOR);
    scene.physics.add.existing(this.sprite);
  }
  
  update(playerX, playerY) {
    // 追击玩家
    const angle = Phaser.Math.Angle.Between(
      this.sprite.x, this.sprite.y,
      playerX, playerY
    );
    
    this.sprite.body.setVelocity(
      Math.cos(angle) * GameConfig.ENEMY.SPEED,
      Math.sin(angle) * GameConfig.ENEMY.SPEED
    );
  }
  
  takeDamage(amount) {
    this.health -= amount;
    if (this.health <= 0) {
      this.destroy();
      return true; // 返回是否被击杀
    }
    return false;
  }
  
  knockback(fromX, fromY) {
    // 计算击退方向并应用
  }
  
  destroy() {
    // 播放消失动画
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0,
      duration: GameConfig.VISUAL.FADE_OUT_DURATION,
      onComplete: () => this.sprite.destroy()
    });
  }
}
```

### 5. 弹幕类 (Projectile.js)

```javascript
class Projectile {
  constructor(scene, x, y, velocityX, velocityY) {
    this.scene = scene;
    this.damage = GameConfig.PROJECTILE.DAMAGE;
    
    // 创建 Phaser 精灵
    this.sprite = scene.add.circle(x, y, GameConfig.PROJECTILE.RADIUS, GameConfig.PROJECTILE.COLOR);
    scene.physics.add.existing(this.sprite);
    this.sprite.body.setVelocity(velocityX, velocityY);
  }
  
  update() {
    // 检查是否飞出屏幕
    if (this.isOutOfBounds()) {
      this.destroy();
    }
  }
  
  isOutOfBounds() {
    const bounds = this.scene.physics.world.bounds;
    return (
      this.sprite.x < bounds.x ||
      this.sprite.x > bounds.x + bounds.width ||
      this.sprite.y < bounds.y ||
      this.sprite.y > bounds.y + bounds.height
    );
  }
  
  destroy() {
    this.sprite.destroy();
  }
}
```

### 6. 敌人管理器 (EnemyManager.js)

```javascript
class EnemyManager {
  constructor(scene) {
    this.scene = scene;
    this.enemies = [];
    this.lastSpawnTime = 0;
    this.currentSpawnInterval = GameConfig.SPAWN.INITIAL_INTERVAL;
  }
  
  update(time, playerX, playerY) {
    // 更新生成间隔（基于游戏时间）
    this.updateSpawnInterval(time);
    
    // 生成新敌人
    if (time - this.lastSpawnTime > this.currentSpawnInterval) {
      if (this.enemies.length < GameConfig.ENEMY.MAX_COUNT) {
        this.spawnEnemy();
        this.lastSpawnTime = time;
      }
    }
    
    // 更新所有敌人
    this.enemies.forEach(enemy => enemy.update(playerX, playerY));
  }
  
  updateSpawnInterval(time) {
    if (time > GameConfig.SPAWN.TIER_2_TIME) {
      this.currentSpawnInterval = GameConfig.SPAWN.INTERVAL_TIER_2;
    } else if (time > GameConfig.SPAWN.TIER_1_TIME) {
      this.currentSpawnInterval = GameConfig.SPAWN.INTERVAL_TIER_1;
    }
  }
  
  spawnEnemy() {
    // 在屏幕边缘外随机位置生成
    const position = this.getRandomSpawnPosition();
    const enemy = new Enemy(this.scene, position.x, position.y);
    this.enemies.push(enemy);
  }
  
  getRandomSpawnPosition() {
    // 随机选择屏幕的一条边
    // 在该边外侧生成敌人
  }
  
  removeEnemy(enemy) {
    const index = this.enemies.indexOf(enemy);
    if (index > -1) {
      this.enemies.splice(index, 1);
    }
  }
}
```

### 7. 弹幕管理器 (ProjectileManager.js)

```javascript
class ProjectileManager {
  constructor(scene) {
    this.scene = scene;
    this.projectiles = [];
  }
  
  update() {
    this.projectiles.forEach(projectile => projectile.update());
  }
  
  createProjectile(x, y, targetX, targetY) {
    const angle = Phaser.Math.Angle.Between(x, y, targetX, targetY);
    const velocityX = Math.cos(angle) * GameConfig.PROJECTILE.SPEED;
    const velocityY = Math.sin(angle) * GameConfig.PROJECTILE.SPEED;
    
    const projectile = new Projectile(this.scene, x, y, velocityX, velocityY);
    this.projectiles.push(projectile);
    return projectile;
  }
  
  removeProjectile(projectile) {
    const index = this.projectiles.indexOf(projectile);
    if (index > -1) {
      this.projectiles.splice(index, 1);
    }
  }
}
```

### 8. 碰撞管理器 (CollisionManager.js)

```javascript
class CollisionManager {
  constructor(scene, player, enemyManager, projectileManager) {
    this.scene = scene;
    this.player = player;
    this.enemyManager = enemyManager;
    this.projectileManager = projectileManager;
    
    this.setupCollisions();
  }
  
  setupCollisions() {
    // 设置 Phaser 物理碰撞检测
    // 玩家 vs 敌人
    // 弹幕 vs 敌人
  }
  
  handlePlayerEnemyCollision(playerSprite, enemySprite) {
    // 查找对应的敌人对象
    // 对玩家造成伤害
    // 击退敌人
  }
  
  handleProjectileEnemyCollision(projectileSprite, enemySprite) {
    // 查找对应的对象
    // 对敌人造成伤害
    // 销毁弹幕
    // 如果敌人死亡，增加击杀数
  }
}
```

### 9. UI 管理器 (UIManager.js)

```javascript
class UIManager {
  constructor(scene) {
    this.scene = scene;
    this.createUI();
  }
  
  createUI() {
    // 创建生命值文本（左上角）
    this.healthText = this.scene.add.text(16, 16, '', {
      fontSize: '20px',
      fill: '#fff'
    });
    
    // 创建击杀数文本（右上角）
    this.killText = this.scene.add.text(
      GameConfig.CANVAS_WIDTH - 16, 16, '', {
      fontSize: '20px',
      fill: '#fff'
    }).setOrigin(1, 0);
    
    // 创建时间文本（顶部中央）
    this.timeText = this.scene.add.text(
      GameConfig.CANVAS_WIDTH / 2, 16, '', {
      fontSize: '20px',
      fill: '#fff'
    }).setOrigin(0.5, 0);
  }
  
  update(health, kills, time) {
    this.healthText.setText(`生命: ${health}`);
    this.killText.setText(`击杀: ${kills}`);
    this.timeText.setText(`时间: ${Math.floor(time / 1000)}秒`);
  }
  
  showGameOver(survivalTime, kills) {
    // 创建游戏结束界面
    // 显示统计信息
    // 显示重新开始按钮
  }
}
```

### 10. 游戏状态管理器 (GameStateManager.js)

```javascript
class GameStateManager {
  constructor(scene) {
    this.scene = scene;
    this.reset();
  }
  
  reset() {
    this.isGameOver = false;
    this.kills = 0;
    this.startTime = Date.now();
  }
  
  addKill() {
    this.kills++;
  }
  
  getElapsedTime() {
    return Date.now() - this.startTime;
  }
  
  triggerGameOver() {
    this.isGameOver = true;
  }
}
```

### 11. 主游戏场景 (GameScene.js)

```javascript
class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }
  
  create() {
    // 初始化所有管理器和实体
    this.player = new Player(this, 400, 300);
    this.enemyManager = new EnemyManager(this);
    this.projectileManager = new ProjectileManager(this);
    this.collisionManager = new CollisionManager(
      this, this.player, this.enemyManager, this.projectileManager
    );
    this.uiManager = new UIManager(this);
    this.gameState = new GameStateManager(this);
    
    // 设置输入
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D
    });
  }
  
  update(time, delta) {
    if (this.gameState.isGameOver) {
      return;
    }
    
    // 更新玩家
    this.player.update(time, this.cursors, this.wasd, this.input.activePointer);
    
    // 检查玩家是否死亡
    if (this.player.isDead()) {
      this.handleGameOver();
      return;
    }
    
    // 更新敌人
    this.enemyManager.update(time, this.player.sprite.x, this.player.sprite.y);
    
    // 更新弹幕
    this.projectileManager.update();
    
    // 更新 UI
    this.uiManager.update(
      this.player.health,
      this.gameState.kills,
      this.gameState.getElapsedTime()
    );
  }
  
  handleGameOver() {
    this.gameState.triggerGameOver();
    this.uiManager.showGameOver(
      this.gameState.getElapsedTime(),
      this.gameState.kills
    );
  }
  
  restart() {
    this.scene.restart();
  }
}
```

## 数据模型

### 玩家数据

```javascript
{
  health: number,           // 当前生命值
  maxHealth: number,        // 最大生命值
  x: number,                // X 坐标
  y: number,                // Y 坐标
  isInvincible: boolean,    // 是否处于无敌状态
  lastFireTime: number      // 上次发射时间戳
}
```

### 敌人数据

```javascript
{
  health: number,           // 当前生命值
  x: number,                // X 坐标
  y: number                 // Y 坐标
}
```

### 弹幕数据

```javascript
{
  x: number,                // X 坐标
  y: number,                // Y 坐标
  velocityX: number,        // X 方向速度
  velocityY: number,        // Y 方向速度
  damage: number            // 伤害值
}
```

### 游戏状态数据

```javascript
{
  isGameOver: boolean,      // 游戏是否结束
  kills: number,            // 击杀数量
  startTime: number,        // 游戏开始时间戳
  elapsedTime: number       // 已经过时间（毫秒）
}
```

## 正确性属性

*属性是一个特征或行为，应该在系统的所有有效执行中保持为真——本质上是关于系统应该做什么的形式化陈述。属性充当人类可读规范和机器可验证正确性保证之间的桥梁。*

### 属性 1：玩家移动边界约束

*对于任何*玩家移动输入，玩家的位置应该始终保持在游戏场景边界内（0 ≤ x ≤ 800 且 0 ≤ y ≤ 600）

**验证需求：1.3**

### 属性 2：弹幕生命周期

*对于任何*发射的弹幕，当它飞出屏幕边界时应该被销毁，不应该存在于游戏世界中

**验证需求：2.4**

### 属性 3：敌人数量上限

*对于任何*游戏时刻，场景中存在的敌人数量应该不超过配置的最大值（50 个）

**验证需求：3.5**

### 属性 4：生成间隔递减

*对于任何*游戏时间 t，如果 t > 60 秒，生成间隔应为 1 秒；如果 30 < t ≤ 60 秒，生成间隔应为 1.5 秒；如果 t ≤ 30 秒，生成间隔应为 2 秒

**验证需求：3.3, 3.4**

### 属性 5：伤害导致生命值减少

*对于任何*实体（玩家或敌人），当受到伤害时，其生命值应该减少对应的伤害值

**验证需求：5.2, 6.2**

### 属性 6：生命值归零导致死亡

*对于任何*实体（玩家或敌人），当其生命值降至 0 或以下时，该实体应该被标记为死亡或被销毁

**验证需求：5.3, 6.3**

### 属性 7：无敌时间内免疫伤害

*对于任何*处于无敌状态的玩家，在无敌时间内不应该受到任何伤害

**验证需求：6.4**

### 属性 8：碰撞触发伤害

*对于任何*弹幕与敌人的碰撞，应该对敌人造成弹幕的伤害值；对于任何玩家与敌人的碰撞，应该对玩家造成敌人的伤害值

**验证需求：5.1, 5.5**

### 属性 9：碰撞后弹幕销毁

*对于任何*与敌人碰撞的弹幕，碰撞后该弹幕应该被销毁

**验证需求：5.4**

### 属性 10：击杀计数单调递增

*对于任何*游戏进程，击杀数量应该是单调递增的（只增不减）

**验证需求：7.5**

### 属性 11：UI 数据一致性

*对于任何*游戏时刻，UI 显示的数据（生命值、击杀数、时间）应该与游戏状态中的实际数据一致

**验证需求：7.1, 7.2, 7.3, 7.4**

### 属性 12：游戏重启状态重置

*对于任何*游戏重启操作，所有游戏状态（玩家生命、击杀数、敌人列表、弹幕列表）应该被重置为初始值

**验证需求：8.4, 8.5**

## 错误处理

### 1. 输入错误

- **场景**：玩家同时按下冲突的方向键
- **处理**：使用向量归一化确保移动速度恒定

### 2. 物理引擎错误

- **场景**：碰撞检测可能在极端情况下失效（高速移动）
- **处理**：使用 Phaser 的 `setCollideWorldBounds` 确保实体不会穿透边界

### 3. 内存泄漏

- **场景**：大量敌人和弹幕未正确销毁
- **处理**：
  - 弹幕飞出屏幕时立即销毁
  - 敌人死亡时从管理器数组中移除
  - 使用 Phaser 的 `destroy()` 方法确保精灵被正确清理

### 4. 时间戳错误

- **场景**：系统时间异常导致游戏时间计算错误
- **处理**：使用 Phaser 的 `time` 参数而非 `Date.now()`，确保时间基于游戏循环

### 5. 除零错误

- **场景**：计算角度时玩家和目标位置重合
- **处理**：在计算角度前检查距离，如果距离为 0 则使用默认方向

## 测试策略

### 单元测试

使用 Jest 或 Mocha 进行单元测试：

1. **配置测试**：验证 `config.js` 中的所有常量定义正确
2. **数学计算测试**：测试角度计算、向量归一化等工具函数
3. **边界条件测试**：
   - 玩家移动到边界时的行为
   - 敌人数量达到上限时的生成行为
   - 生命值为 0 时的死亡判定

### 属性测试

使用 fast-check 进行属性测试（每个测试至少 100 次迭代）：

1. **属性 1 测试**：生成随机移动输入，验证玩家始终在边界内
   - **Feature: cultivation-survivor-mvp, Property 1**: 玩家移动边界约束

2. **属性 3 测试**：模拟长时间游戏，验证敌人数量不超过上限
   - **Feature: cultivation-survivor-mvp, Property 3**: 敌人数量上限

3. **属性 5 测试**：生成随机伤害值，验证生命值正确减少
   - **Feature: cultivation-survivor-mvp, Property 5**: 伤害导致生命值减少

4. **属性 7 测试**：在无敌时间内触发碰撞，验证玩家不受伤
   - **Feature: cultivation-survivor-mvp, Property 7**: 无敌时间内免疫伤害

5. **属性 10 测试**：模拟击杀序列，验证击杀数单调递增
   - **Feature: cultivation-survivor-mvp, Property 10**: 击杀计数单调递增

### 集成测试

1. **完整游戏循环测试**：
   - 启动游戏 → 移动玩家 → 击杀敌人 → 受到伤害 → 游戏结束 → 重启
   
2. **碰撞系统测试**：
   - 验证弹幕击中敌人时的完整流程
   - 验证玩家与敌人碰撞时的完整流程

3. **UI 更新测试**：
   - 验证游戏状态变化时 UI 正确更新

### 手动测试

1. **视觉测试**：验证所有图形元素正确渲染
2. **性能测试**：在大量敌人和弹幕时检查帧率
3. **用户体验测试**：验证游戏手感和难度曲线

### 测试工具配置

```javascript
// 使用 fast-check 进行属性测试示例
import fc from 'fast-check';

describe('Player Movement Properties', () => {
  it('Property 1: Player stays within bounds', () => {
    fc.assert(
      fc.property(
        fc.integer(-1000, 1000), // 随机 x 输入
        fc.integer(-1000, 1000), // 随机 y 输入
        (inputX, inputY) => {
          const player = new Player(mockScene, 400, 300);
          player.move(inputX, inputY);
          
          return (
            player.sprite.x >= 0 &&
            player.sprite.x <= 800 &&
            player.sprite.y >= 0 &&
            player.sprite.y <= 600
          );
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

## 性能考虑

1. **对象池**：后续版本可考虑为弹幕和敌人实现对象池，减少 GC 压力
2. **碰撞优化**：Phaser Arcade Physics 已经优化，但如果敌人数量过多可考虑空间分区
3. **渲染优化**：使用简单几何图形确保高帧率，后续添加精灵时注意纹理大小

## 扩展性考虑

本 MVP 设计为后续功能预留了扩展空间：

1. **技能系统**：`ProjectileManager` 可扩展支持多种弹幕类型
2. **升级系统**：可添加 `LevelUpManager` 处理经验值和技能选择
3. **境界系统**：可添加 `RealmManager` 管理永久成长
4. **数据持久化**：`GameStateManager` 可扩展支持 LocalStorage 存储
5. **多场景**：可添加菜单场景、升级场景等
