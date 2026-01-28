# 集成点文档 (Integration Points)

> **最后更新**: YYYY-MM-DD

本文档记录模块间最脆弱的连接点，是排查隐蔽 Bug 的关键参考。

---

## 风险等级说明

| 等级 | 说明 | 颜色 |
|------|------|------|
| 🔴 高 | 修改此处极易引发连锁 Bug | 红色 |
| 🟡 中 | 需谨慎修改，建议同时检查依赖方 | 黄色 |
| 🟢 低 | 相对安全，影响范围可控 | 绿色 |

---

## 集成点列表

### IP-001: 敌人死亡 → 波次进度

| 属性 | 值 |
|------|-----|
| **集成点 ID** | IP-001 |
| **风险等级** | 🔴 高 |
| **涉及模块** | `CollisionManager` → `WaveManager` |
| **调用路径** | `CollisionManager.handleProjectileEnemyCollision()` → `WaveManager.onEnemyKilled()` |

#### 数据契约

```javascript
// 输入：无（直接调用）
WaveManager.onEnemyKilled()

// 返回：boolean
// true = 当前波次已完成，应触发波次切换
// false = 当前波次未完成，继续战斗
```

#### 历史问题

| 日期 | 问题描述 | 根因 | 修复方式 |
|------|---------|------|---------|
| 2026-01-24 | 天赋选择时误触发波次完成 | 经验值拾取触发天赋选择，天赋选择流程中误调用 `onEnemyKilled` | 添加 `isInTalentSelection` 状态锁 |

#### 检查清单

- [ ] 修改 `handleProjectileEnemyCollision` 时，是否保留了对 `onEnemyKilled` 的调用？
- [ ] 返回值 `true` 时是否正确触发波次切换 UI？
- [ ] 波次完成时是否暂停敌人生成？

---

### IP-002: 技能发射 → 投射物创建

| 属性 | 值 |
|------|-----|
| **集成点 ID** | IP-002 |
| **风险等级** | 🟡 中 |
| **涉及模块** | `SkillManager` → `ProjectileManager` |
| **调用路径** | `SkillManager.castSkill()` → `ProjectileManager.createSpineProjectile()` |

#### 数据契约

```javascript
// SkillManager 调用
ProjectileManager.createSpineProjectile({
    x: number,           // 起始 X 坐标
    y: number,           // 起始 Y 坐标
    direction: Vector2,  // 飞行方向（归一化）
    speed: number,       // 飞行速度
    damage: number,      // 伤害值
    config: {
        spineAsset: string,    // Spine 资源键名
        animName: string,       // 动画名称
        scale: number,          // 缩放
        radius: number,         // 碰撞半径
        rotationOffset: number, // 旋转偏移
        pierce: boolean,        // 是否穿透
        pierceCount: number,    // 穿透次数
        tracking: boolean,      // 是否追踪
        bounceCount: number,    // 弹射次数
    }
})
```

#### 历史问题

| 日期 | 问题描述 | 根因 | 修复方式 |
|------|---------|------|---------|
| 2026-01-24 | 飞剑 Lv4 弹射不生效 | `bounceMode` 未传递 | `config` 增加 `bounceMode` 字段 |

#### 检查清单

- [ ] `config` 对象是否包含所有必需字段？
- [ ] `direction` 是否归一化？
- [ ] 是否处理了对象池耗尽的情况？

---

### IP-003: 玩家受击 → UI 更新

| 属性 | 值 |
|------|-----|
| **集成点 ID** | IP-003 |
| **风险等级** | 🟢 低 |
| **涉及模块** | `Player` → `UIManager` (via 事件) |
| **调用路径** | `Player.takeDamage()` → `scene.events.emit('player-health-change')` → `UIManager/HealthBar.onHealthChange()` |

#### 数据契约

```javascript
// 事件数据
scene.events.emit('player-health-change', {
    current: number,  // 当前生命值
    max: number,      // 最大生命值
    damage: number    // 本次伤害量
})
```

#### 检查清单

- [ ] 事件名称是否一致（`player-health-change`）？
- [ ] UI 监听器是否在 `destroy()` 时正确移除？

---

### IP-004: 波次完成 → 天赋选择

| 属性 | 值 |
|------|-----|
| **集成点 ID** | IP-004 |
| **风险等级** | 🔴 高 |
| **涉及模块** | `WaveManager` → `GameStateManager` → `LevelUpPanel` |
| **调用路径** | `WaveManager.completeWave()` → `GameStateManager.pauseForTalentSelection()` → `LevelUpPanel.show()` |

#### 数据契约

```javascript
// WaveManager 调用
GameStateManager.pauseForTalentSelection()

// GameStateManager 调用
LevelUpPanel.show(talentOptions: TalentOption[])

// TalentOption 结构
{
    id: string,
    name: string,
    description: string,
    icon: string,
    type: 'new_skill' | 'upgrade_skill' | 'stat_boost'
}
```

#### 历史问题

| 日期 | 问题描述 | 根因 | 修复方式 |
|------|---------|------|---------|
| 2026-01-24 | 天赋选择时敌人仍在移动 | `pauseForTalentSelection` 未暂停 EnemyManager | 添加 `EnemyManager.pause()` 调用 |

#### 检查清单

- [ ] 暂停时是否暂停了所有战斗相关 Manager？
- [ ] 选择完成后是否正确恢复游戏状态？
- [ ] 天赋效果是否正确应用？

---

### IP-005: 碰撞检测 → 投射物回收

| 属性 | 值 |
|------|-----|
| **集成点 ID** | IP-005 |
| **风险等级** | 🟡 中 |
| **涉及模块** | `CollisionManager` → `ProjectileManager` |
| **调用路径** | `CollisionManager.handleProjectileEnemyCollision()` → `ProjectileManager.recycleProjectile()` |

#### 数据契约

```javascript
// CollisionManager 调用
ProjectileManager.recycleProjectile(projectile: Projectile)

// 条件：
// - 穿透投射物：pierceCount 耗尽后回收
// - 非穿透投射物：首次命中即回收
// - 弹射投射物：弹射次数耗尽后回收
```

#### 检查清单

- [ ] 穿透计数是否正确递减？
- [ ] 弹射逻辑是否在回收前执行？
- [ ] 投射物回收后是否立即从 `activeProjectiles` 移除？

---

## 集成点变更记录

| 日期 | 集成点 | 变更内容 | 影响评估 |
|------|--------|---------|---------|
| YYYY-MM-DD | IP-XXX | 变更描述 | 影响描述 |
| | | | |

---

## 新增集成点模板

复制以下模板添加新的集成点：

```markdown
### IP-XXX: [描述]

| 属性 | 值 |
|------|-----|
| **集成点 ID** | IP-XXX |
| **风险等级** | 🔴高 / 🟡中 / 🟢低 |
| **涉及模块** | `ModuleA` → `ModuleB` |
| **调用路径** | `ModuleA.method()` → `ModuleB.method()` |

#### 数据契约

\```javascript
// 描述数据格式
\```

#### 历史问题

| 日期 | 问题描述 | 根因 | 修复方式 |
|------|---------|------|---------|
| | | | |

#### 检查清单

- [ ] 检查项 1
- [ ] 检查项 2
```
