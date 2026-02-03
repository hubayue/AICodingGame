# Implementation Plan: 角色战斗系统重构（Iteration 3）

## 阶段 1：准备工作 (Preparation)

### TASK-01: 资产验证与预加载配置 ✅
- [x] 确认 `Heilongjun` Spine 资产包含所有必需动画（stand, run, attack, hurt, dead）
- [x] 确认 `Effect/One/fly1` Spine 资产包含动画（fly_2, fly_37, fly_46）
- [x] 确认 `Effect/Two/fly2` Spine 资产包含动画（fly_22）
- [x] 更新 `LoadingScene.js`，添加新 Spine 资产加载代码
- [x] 测试资产加载无报错

**预计时间**: 1 小时
**依赖**: 无

### TASK-02: 更新配置文件 ✅
- [x] 在 `config.js` 中更新技能配置结构
- [x] 添加 Spine 动画名称映射
- [x] 添加技能等级配置（飞剑术 Lv1/2/3）
- [x] 添加键位 -> 技能 ID 映射 (Q/E/R)

**预计时间**: 1 小时
**依赖**: 无

---

## 阶段 2：角色动画系统 (Player Animation)

### TASK-03: 切换玩家 Spine 资产 ✅
- [x] 修改 `Player.js` 构造函数，使用 `Heilongjun` 资产
- [x] 更新 Spine 加载 key 从 `hero_spine` 到新资产
- [x] 调整缩放值以匹配游戏视觉

**预计时间**: 30 分钟
**依赖**: TASK-01

### TASK-04: 完善动画状态机 ✅
- [x] 添加 `hurt` 动画播放逻辑（受击时触发）
- [x] 修改 `takeDamage()` 方法，播放受击动画
- [x] 添加动画 Mix Time 配置（stand/run/attack/hurt/dead 之间）
- [x] 确保动画优先级：dead > hurt > attack > run > stand

**预计时间**: 1.5 小时
**依赖**: TASK-03
**验证**: 角色在各状态下播放正确动画

---

## 阶段 3：远程普攻系统 (Ranged Basic Attack)

### TASK-05: 创建 SpineProjectile 类 ✅
- [x] 新建 `src/entities/SpineProjectile.js`
- [x] 实现构造函数（创建 Spine 对象、设置速度）
- [x] 实现 `update()` 方法（位置更新、边界检测）
- [x] 实现 `destroy()` 方法
- [x] 实现旋转逻辑（根据速度方向旋转 Spine 对象）

**预计时间**: 2 小时
**依赖**: TASK-01

### TASK-06: 重构普攻逻辑 ✅
- [x] 删除 `Player.js` 中的 `performMeleeAttack()` 近战逻辑
- [x] 新增 `fireBasicAttack()` 方法，创建 SpineProjectile
- [x] 使用 `effect_one` 资产的 `fly_2` 动画
- [x] 修改 `attemptAttack()` 调用新方法
- [x] 保持攻击 CD 逻辑

**预计时间**: 1.5 小时
**依赖**: TASK-05
**验证**: 左键点击发射子弹，子弹朝鼠标方向飞行

### TASK-07: 扩展 ProjectileManager ✅
- [x] 添加 `createSpineProjectile()` 方法
- [x] 管理 SpineProjectile 数组
- [x] 在 `update()` 中更新所有 SpineProjectile
- [x] 添加碰撞检测支持

**预计时间**: 1 小时
**依赖**: TASK-05

---

## 阶段 4：主动技能系统 (Active Skill System)

### TASK-08: 重构 SkillManager ✅
- [x] 重构 `slots` 为 Map<keyCode, SkillSlotState>
- [x] 删除自动施法逻辑
- [x] 实现 `castSkill(keyCode, time, targetX, targetY)` 方法
- [x] 实现 CD 检查和启动逻辑
- [x] 实现 `isSkillReady()`, `getRemainingCooldown()`, `getCooldownProgress()`

**预计时间**: 2 小时
**依赖**: TASK-02

### TASK-09: 实现技能解锁机制 ✅
- [x] 实现 `unlockSkill(skillId)` 方法
- [x] 根据 skillId 自动分配到正确键位槽
- [x] 实现 `upgradeSkill(skillId)` 方法，增加等级
- [x] 更新 UI 显示

**预计时间**: 1 小时
**依赖**: TASK-08

### TASK-10: 添加键盘输入监听 ✅
- [x] 在 `GameScene.js` 中添加 Q/E/R 键监听
- [x] 键按下时调用 `SkillManager.castSkill()`
- [x] 传递鼠标世界坐标作为目标位置

**预计时间**: 1 小时
**依赖**: TASK-08

### TASK-11: 集成升级面板 ✅
- [x] 修改 `LevelUpPanel` 的技能选择回调
- [x] 调用 `SkillManager.unlockSkill()` 或 `upgradeSkill()`
- [x] 移除自动技能触发逻辑

**预计时间**: 1 小时
**依赖**: TASK-09

---

## 阶段 5：技能 CD UI (Skill Cooldown UI)

### TASK-12: 添加 CD 秒数显示 ✅
- [x] 在 `SkillSlotPanel._createSlotWithSize()` 中添加 CD 文本对象
- [x] 居中显示在槽位中央
- [x] 设置字体样式（白色、粗体、描边）
- [x] CD 结束时隐藏

**预计时间**: 1 小时
**依赖**: TASK-08

### TASK-13: 优化 CD 遮罩动画 ✅
- [x] 确认现有 `_drawCDMask()` 逻辑正确（从下往上）
- [x] 添加 `updateCooldownTimer()` 方法
- [x] 同时更新遮罩进度和秒数文本
- [x] 每帧从 SkillManager 获取 CD 状态并更新

**预计时间**: 1 小时
**依赖**: TASK-12

### TASK-14: 技能就绪反馈 ✅
- [x] 确认 `playReadyGlow()` 动画正常触发
- [ ] 可选：添加音效提示
- [ ] 可选：技能图标轻微缩放动画

**预计时间**: 30 分钟
**依赖**: TASK-13

---

## 阶段 6：技能 Spine 子弹 (Skill Spine Projectiles)

### TASK-15: 实现飞剑术 Spine 子弹 ✅
- [x] 创建飞剑术 ProjectileConfig
- [x] 使用 `effect_one` 资产的 `fly_37` 动画
- [x] 实现穿透逻辑（Lv1）
- [x] 调整子弹大小、速度

**预计时间**: 1.5 小时
**依赖**: TASK-07

### TASK-16: 实现火球术 Spine 子弹 ✅
- [x] 创建火球术 ProjectileConfig
- [x] 使用 `effect_two` 资产的 `fly_22` 动画
- [x] 保持爆炸溅射逻辑
- [x] 调整子弹大小、速度

**预计时间**: 1 小时
**依赖**: TASK-07

### TASK-17: 实现毒镖术 Spine 子弹 ✅
- [x] 创建毒镖术 ProjectileConfig
- [x] 使用 `effect_one` 资产的 `fly_46` 动画
- [x] 保持中毒 DOT 逻辑
- [x] 调整子弹大小、速度

**预计时间**: 1 小时
**依赖**: TASK-07

---

## 阶段 7：飞剑术高级机制 (Flying Sword Advanced Mechanics)

### TASK-18: 实现追踪系统 (Lv2) ✅
- [x] 在 SpineProjectile 中添加追踪逻辑
- [x] 实现 `findNextTrackingTarget()` 方法 (通过 startTracking)
- [x] 穿透第一个敌人后开始追踪
- [x] 实现伤害衰减（damageDecay 数组）
- [x] 限制追踪次数（2 个敌人）

**预计时间**: 2.5 小时
**依赖**: TASK-15

### TASK-19: 实现齐射 (Lv3) ✅
- [x] 修改飞剑术释放逻辑 (castFlyingSword)
- [x] Lv3 时同时创建 3 枚子弹
- [x] 子弹方向呈扇形分布（-15°, 0°, +15°）
- [x] 每枚子弹独立追踪

**预计时间**: 1.5 小时
**依赖**: TASK-18

### TASK-20: 追踪目标失效处理 ✅
- [x] 每帧检查 trackingTarget 存活状态 (updateTracking)
- [x] 目标死亡后立即寻找下一个
- [x] 无目标时改为直线飞行

**预计时间**: 1 小时
**依赖**: TASK-18

---

## 阶段 8：打磨与集成 (Polish & Integration)

### TASK-21: 视觉调优
- [ ] 调整 Spine 子弹缩放、旋转偏移
- [ ] 添加子弹拖尾效果（可选）
- [ ] 调整命中特效（复用现有击中效果）

**预计时间**: 1.5 小时
**依赖**: TASK-15, TASK-16, TASK-17

### TASK-22: 碰撞系统集成 ✅
- [x] 确保 SpineProjectile 与 CollisionManager 正确交互
- [x] 处理穿透时的多次碰撞 (hitEnemies Set)
- [x] 避免同一敌人被同一子弹多次命中（使用 hitSet）

**预计时间**: 1 小时
**依赖**: TASK-05

### TASK-23: 全流程测试
- [ ] 测试初始无技能状态
- [ ] 测试升级选择技能后 Q/E/R 可用
- [ ] 测试技能 CD 显示和倒计时
- [ ] 测试飞剑术 Lv1/2/3 各效果
- [ ] 测试火球术和毒镖术正常工作
- [ ] 测试角色各动画状态切换

**预计时间**: 2 小时
**依赖**: 所有任务

## Bug 修复记录 (Bug Fixes)
- [x] Bug 1: 修复受击后无法攻击的问题 (添加 isHurt 超时保护)
- [x] Bug 2: 修复 Lv2 飞剑术可能导致卡死的问题 (添加防御性代码和默认值)
- [x] Bug 3: 修复 CD 倒计时数字不消失的问题 (允许 updateCooldownTimer 处理 0 值)


---

## 验证清单 (Verification Checklist)

- [ ] 角色使用 Heilongjun Spine 动画正常显示
- [ ] 所有动画切换平滑无跳帧
- [ ] 左键普攻发射 Spine 子弹
- [ ] 初始无技能，升级后解锁
- [ ] Q/E/R 按键正确触发对应技能
- [ ] CD 遮罩和倒计时正确显示
- [ ] 飞剑术 Lv1 穿透生效
- [ ] 飞剑术 Lv2 追踪生效，伤害递减
- [ ] 飞剑术 Lv3 齐射 3 枚
- [ ] 火球术和毒镖术使用 Spine 特效

---

## 时间估算 (Time Estimation)

| 阶段 | 预计时间 |
|------|----------|
| 阶段 1: 准备工作 | 2 小时 |
| 阶段 2: 角色动画系统 | 2 小时 |
| 阶段 3: 远程普攻系统 | 4.5 小时 |
| 阶段 4: 主动技能系统 | 5 小时 |
| 阶段 5: 技能 CD UI | 2.5 小时 |
| 阶段 6: 技能 Spine 子弹 | 3.5 小时 |
| 阶段 7: 飞剑术高级机制 | 5 小时 |
| 阶段 8: 打磨与集成 | 4.5 小时 |
| **总计** | **约 29 小时** |

---

## 优先级建议 (Priority)

1. **高优先级 (必须完成)**
   - TASK-01 ~ TASK-07: 基础动画和普攻系统
   - TASK-08 ~ TASK-11: 主动技能核心逻辑
   - TASK-15 ~ TASK-17: Spine 子弹表现

2. **中优先级 (强烈建议)**
   - TASK-12 ~ TASK-14: CD UI 表现
   - TASK-18 ~ TASK-20: 飞剑术高级机制

3. **低优先级 (可后续迭代)**
   - TASK-21: 视觉调优
   - 对象池优化
