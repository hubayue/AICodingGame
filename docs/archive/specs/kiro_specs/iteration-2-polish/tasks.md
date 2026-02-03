# 实施任务清单：修仙幸存者 (第二阶段迭代)

## 阶段 1: 视觉与反馈 (Visuals & Juice)
- [ ] **打击感基础**
    - [ ] 实现 `Enemy.takeDamage` 中的受击闪白 (Tint 0xffffff, 0.1s)。
    - [ ] 创建 `FloatingTextManager` 或在 `UIManager` 中实现伤害飘字系统。
    - [ ] 实现暴击逻辑与特殊的飘字样式（放大、变色）。
- [ ] **屏幕震动**
    - [ ] 在 `Fireball` 爆炸逻辑中添加摄像机震动调用。
    - [ ] 在 `SkillManager` 融合技激活或触发时添加震动。
- [ ] **深度排序 (Y-Sorting)**
    - [ ] 在 `GameScene.update` 或各 Entity 的 update 中添加 `setDepth(y)` 逻辑。

## 阶段 2: 境界系统 (Cultivation)
- [ ] **数据与管理**
    - [ ] 创建 `src/data/realms.json` 配置文件。
    - [ ] 创建 `src/managers/RealmManager.js` 类。
    - [ ] 实现 `RealmManager` 的加载与全局伤害倍率计算接口。
- [ ] **存档系统**
    - [ ] 实现 `SaveSystem` (LocalStorage 读写)。
    - [ ] 在游戏结束时保存灵石，游戏启动时读取。
- [ ] **视觉表现**
    - [ ] 实现 `AuraSystem` 或在 `Player` 中根据境界加载不同的光环/特效。

## 阶段 3: 刷怪导演 (Wave Director)
- [ ] **导演系统**
    - [ ] 创建 `src/data/waves.json` 配置文件。
    - [ ] 创建 `src/managers/WaveDirector.js` 类，替代原有的简单生成逻辑。
    - [ ] 实现基于时间的波次控制逻辑。
- [ ] **敌人 AI 升级**
    - [ ] 扩展 `Enemy` 类，支持多种行为模式配置。
    - [ ] 实现“包围 (Encircling)”行为逻辑（计算目标点偏移）。
    - [ ] 添加新敌人类型（野猪、蝙蝠、精英怪）的属性配置。
