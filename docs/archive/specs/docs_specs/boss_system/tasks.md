# Boss 系统开发任务

> **任务ID**: BOSS-TASKS-001  
> **创建日期**: 2026-01-30  
> **预估总工时**: 8-10 小时  
> **关联设计**: BOSS-DESIGN-001

---

## Phase 1: 基础设施搭建 (2小时)

### 1.1 资源加载
- [ ] 在 `LoadingScene.js` 中添加 Boss Spine 资源加载
  - 资源路径: `assets/Spine/Boss/qinglongD.*`
  - 资源 Key: `boss_dragon`
- [ ] 验证资源加载成功（控制台日志）

### 1.2 配置文件更新
- [ ] 在 `config.js` 中添加 `BOSS` 配置块
  - 包含龙形 Boss 的所有属性配置
  - 包含龙息技能配置
  - 包含狂暴模式配置
  - 包含掉落配置

---

## Phase 2: Boss 实体开发 (3小时)

### 2.1 创建 Boss 类
- [ ] 创建 `src/entities/Boss.js`
- [ ] 实现构造函数
  - 初始化物理容器
  - 创建 Spine 对象
  - 设置碰撞体
  - 初始化状态属性
- [ ] 实现 Spine 动画方法
  - `playSpineAnimation(animName, loop)`
  - `syncSpinePosition()`
- [ ] 实现 `active` getter

### 2.2 实现 Boss AI
- [ ] 实现 `update(playerX, playerY, time)`
  - 移动逻辑
  - 攻击条件判断
  - 狂暴模式检测
- [ ] 实现 `moveTowardsPlayer(playerX, playerY)`
  - 缓慢追踪
  - 保持最小攻击距离
- [ ] 实现 `shouldAttack(playerX, playerY)`
  - 距离判断
  - 冷却判断
- [ ] 实现 `enterRageMode()`
  - 速度加成
  - 攻击频率加成
  - 视觉效果（可选：tint 变化）

### 2.3 实现战斗系统
- [ ] 实现 `takeDamage(amount)`
  - 扣减生命值
  - 播放受击动画
  - 检测死亡
  - 检测狂暴触发
- [ ] 实现 `playHitAnimation()`
- [ ] 实现 `playDeathAnimation()`
  - 播放 sw 动画
  - 动画完成后触发 destroy
- [ ] 实现 `knockback(fromX, fromY, time)`
  - Boss 击退效果较弱
- [ ] 实现 `destroy()`

---

## Phase 3: BossManager 开发 (2小时)

### 3.1 创建 BossManager 类
- [ ] 创建 `src/managers/BossManager.js`
- [ ] 实现构造函数
  - 注入 scene, player, projectileManager
  - 初始化 boss 引用为 null
  - 初始化 bossProjectiles 数组

### 3.2 实现 Boss 生成
- [ ] 实现 `spawnBoss(x, y)`
  - 创建 Boss 实例
  - 触发生成特效
  - 可选：暂停普通敌人生成
- [ ] 实现 `showSpawnWarning(x, y)`
  - 显示警告文字
  - 地面预警圈特效

### 3.3 实现更新循环
- [ ] 实现 `update(time)`
  - 更新 Boss AI
  - 处理攻击逻辑
  - 更新 Boss 子弹
  - 检测 Boss 死亡

### 3.4 实现龙息技能
- [ ] 实现 `castDragonBreath(boss, targetX, targetY, time)`
  - 计算发射方向
  - 调用 ProjectileManager 创建子弹
  - 标记子弹为 Boss 子弹
  - 狂暴模式下创建多发扇形子弹

### 3.5 实现事件处理
- [ ] 实现 `onBossKilled(boss)`
  - 掉落经验球
  - 掉落灵石
  - 触发胜利/波次完成事件
- [ ] 实现 `getBossProjectiles()`
- [ ] 实现 `getActiveBoss()`
- [ ] 实现 `destroy()`

---

## Phase 4: 碰撞检测集成 (1.5小时)

### 4.1 扩展 CollisionManager
- [ ] 添加 `checkBossProjectilePlayerCollisions(time)`
  - 遍历 Boss 子弹列表
  - 检测与玩家碰撞
  - 应用伤害
- [ ] 添加 `handleBossProjectileHit(projectile)`
  - 伤害计算
  - 销毁子弹
  - 浮动伤害数字

### 4.2 扩展现有碰撞检测
- [ ] 在 `checkProjectileEnemyCollisions` 中添加 Boss 检测
  - 玩家投射物击中 Boss
  - 调用 Boss.takeDamage()
- [ ] 在 `update(time)` 中调用新的碰撞检测方法

---

## Phase 5: 场景集成 (1小时)

### 5.1 GameScene 集成
- [ ] 在 `create()` 中初始化 BossManager
- [ ] 在 `update()` 中调用 BossManager.update()
- [ ] 添加 Boss 触发入口（临时：手动触发或 Debug 键）

### 5.2 WaveManager 集成（可选）
- [ ] 添加 Boss 波次触发条件
- [ ] 在特定波次调用 `scene.bossManager.spawnBoss()`

---

## Phase 6: 测试与调优 (1小时)

### 6.1 功能测试
- [ ] 测试 Boss 生成和动画播放
- [ ] 测试所有动画切换（dj→yd→gj→sj→sw）
- [ ] 测试龙息攻击命中玩家
- [ ] 测试玩家攻击 Boss
- [ ] 测试 Boss 死亡和掉落

### 6.2 数值调优
- [ ] 调整 Boss 移动速度（确保游戏平衡）
- [ ] 调整 Boss 攻击伤害和冷却
- [ ] 调整狂暴模式加成比例
- [ ] 调整掉落物数量

### 6.3 视觉调优
- [ ] 调整 Boss Spine 缩放适应场景
- [ ] 调整龙息特效大小
- [ ] 可选：添加 Boss 血条 UI

---

## Phase 7: 架构更新 (0.5小时)

- [ ] 更新 `docs/architecture/ARCHITECTURE_SNAPSHOT.md` 变更历史
- [ ] 在 `MODULE_REGISTRY.md` 中新增 Boss 和 BossManager 模块文档
- [ ] 如有新的高风险集成点，更新 `INTEGRATION_POINTS.md`

---

## 完成检查清单

- [ ] 所有代码遵循项目命名约定（PascalCase 类名，camelCase 方法名）
- [ ] 配置值均在 `config.js` 中定义，无硬编码
- [ ] Boss 子弹使用对象池或正确销毁
- [ ] 架构文档已更新
- [ ] 游戏可正常运行，无控制台错误
