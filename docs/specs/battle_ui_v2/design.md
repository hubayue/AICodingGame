# Design: 局内战斗UI界面 V2

## 1. Architecture (架构)

本次迭代在现有 UI 架构基础上扩展，新增多个 HUD 组件和视觉特效系统。

### 1.1 Component Diagram (Mermaid)

```mermaid
graph TD
    subgraph UIManager
        A[UIManager.js] --> B[ExperienceBar]
        A --> C[HealthBarSystem]
        A --> D[DashIndicator]
        A --> E[ScrollStatsFrame]
        A --> F[SpiritStoneSlot]
        A --> G[SkillSlotPanel]
        A --> H[DamageVignette]
    end

    subgraph HUD Components
        B[ExperienceBar.js] --> B1[灵气流光特效]
        B --> B2[升级金光动效]
        
        C[HealthBarSystem.js] --> C1[玉石血条]
        C --> C2[护盾条预留]
        
        D[DashIndicator.js] --> D1[猫爪图标 x3]
        
        E[ScrollStatsFrame.js] --> E1[卷轴边框]
        E --> E2[境界图标]
        
        F[SpiritStoneSlot.js] --> F1[灵石槽]
        F --> F2[飞行动画]
        
        G[SkillSlotPanel.js] --> G1[技能槽位 x4]
        G1 --> G2[CD遮罩]
        G1 --> G3[等级标注]
    end
    
    subgraph Effects
        H[DamageVignette.js] --> H1[心魔侵蚀滤镜]
    end
```

### 1.2 File Structure (文件结构)

```
src/ui/
├── hud/
│   ├── ExperienceBar.js       # 经验进度条（聚灵条）
│   ├── HealthBarSystem.js     # 玉石血条系统
│   ├── DashIndicator.js       # 冲刺次数指示器
│   ├── ScrollStatsFrame.js    # 卷轴统计框
│   ├── SpiritStoneSlot.js     # 灵石槽
│   ├── SkillSlotPanel.js      # 技能槽位面板
│   └── DamageVignette.js      # 受伤滤镜特效
└── ...

assets/images/ui/
├── ui_bar_exp_bg.png          # 经验条背景
├── ui_bar_exp_fill.png        # 经验条填充
├── ui_bar_hp_jade.png         # 玉石血条
├── ui_icon_paw.png            # 猫爪图标
├── ui_frame_scroll.png        # 卷轴边框
├── ui_icon_realm.png          # 境界图标
├── ui_slot_spirit_stone.png   # 灵石槽
├── ui_slot_skill.png          # 技能槽位背景
└── ui_vignette_red.png        # 红色边缘滤镜
```

---

## 2. Data Structures (数据结构)

### 2.1 Config: `BattleUIConfig`

在 `UITheme.js` 中扩展战斗 UI 专用配置：

```javascript
export const BattleUIConfig = {
    // 经验条配置
    EXP_BAR: {
        HEIGHT: 12,
        Y_OFFSET: 20,        // 距离屏幕底部的偏移量
        BG_ALPHA: 0.4,
        FILL_COLORS: {
            START: 0x00FFFF, // 青色
            END: 0x9966FF    // 紫色
        },
        GLOW_DURATION: 300,
        LEVEL_UP_FLASH_DURATION: 500
    },

    // 血条配置
    HEALTH_BAR: {
        WIDTH: 200,
        HEIGHT: 24,
        X: 20,
        Y: 20,
        JADE_COLOR: 0xE74C3C,
        LOW_HEALTH_THRESHOLD: 0.3
    },

    // 冲刺指示器配置
    DASH_INDICATOR: {
        ICON_SIZE: 28,
        GAP: 8,
        MAX_CHARGES: 3
    },

    // 卷轴统计框配置
    SCROLL_STATS: {
        WIDTH: 180,
        HEIGHT: 80,
        X: 'center-right', // 屏幕右上区域
        Y: 20
    },

    // 灵石槽配置
    SPIRIT_STONE: {
        WIDTH: 60,
        HEIGHT: 80,
        FLY_DURATION: 500,
        FLY_ARC_HEIGHT: 100
    },

    // 技能槽配置
    SKILL_SLOT: {
        SIZE: 64,
        GAP: 12,
        COUNT: 4,
        CD_MASK_COLOR: 0x333333,
        CD_MASK_ALPHA: 0.7,
        READY_GLOW_COLOR: 0xFFD700
    },

    // 境界等级颜色
    REALM_COLORS: {
        1: 0xFFFFFF, // 白
        2: 0x2ECC71, // 绿
        3: 0x3498DB, // 蓝
        4: 0x9B59B6, // 紫
        5: 0xFFD700  // 金
    }
};
```

### 2.2 Interface: `SkillSlotData`

```javascript
/**
 * 技能槽位数据结构
 * @typedef {Object} SkillSlotData
 * @property {string} skillId - 技能ID
 * @property {string} iconKey - 技能图标资源键
 * @property {number} level - 技能等级
 * @property {number} cooldown - 冷却时间（毫秒）
 * @property {number} cooldownRemaining - 剩余冷却时间
 * @property {boolean} isReady - 是否可用
 */
```

### 2.3 Interface: `DashChargeState`

```javascript
/**
 * 冲刺次数状态
 * @typedef {Object} DashChargeState
 * @property {number} current - 当前可用次数
 * @property {number} max - 最大次数
 * @property {number[]} cooldowns - 每个充能的剩余冷却时间
 */
```

---

## 3. Interfaces / APIs (接口)

### 3.1 ExperienceBar

```javascript
class ExperienceBar extends UIComponent {
    /**
     * 更新经验值
     * @param {number} current - 当前经验
     * @param {number} max - 升级所需经验
     */
    updateExp(current, max);

    /**
     * 播放经验获取动效
     */
    playGainEffect();

    /**
     * 播放升级金光动效
     * @returns {Promise} 动效完成时 resolve
     */
    playLevelUpEffect();
}
```

### 3.2 HealthBarSystem

```javascript
class HealthBarSystem extends UIComponent {
    /**
     * 更新血量
     * @param {number} current - 当前血量
     * @param {number} max - 最大血量
     */
    updateHealth(current, max);

    /**
     * 设置护盾值（预留接口）
     * @param {number} shield - 护盾值
     */
    setShield(shield);

    /**
     * 检查是否触发低血量滤镜
     * @returns {boolean}
     */
    isLowHealth();
}
```

### 3.3 DashIndicator

```javascript
class DashIndicator extends UIComponent {
    /**
     * 更新冲刺状态
     * @param {DashChargeState} state
     */
    updateCharges(state);

    /**
     * 消耗一个冲刺，播放熄灭动画
     */
    consumeCharge();

    /**
     * 恢复一个冲刺，播放点亮动画
     */
    restoreCharge();
}
```

### 3.4 SpiritStoneSlot

```javascript
class SpiritStoneSlot extends UIComponent {
    /**
     * 更新灵石数量
     * @param {number} count
     */
    updateCount(count);

    /**
     * 播放灵石飞入动画
     * @param {number} fromX - 起始 X 坐标
     * @param {number} fromY - 起始 Y 坐标
     */
    playFlyInAnimation(fromX, fromY);
}
```

### 3.5 SkillSlotPanel

```javascript
class SkillSlotPanel extends UIComponent {
    /**
     * 设置槽位的技能
     * @param {number} slotIndex - 槽位索引 (0-3)
     * @param {SkillSlotData} data
     */
    setSkill(slotIndex, data);

    /**
     * 更新技能冷却状态
     * @param {number} slotIndex
     * @param {number} cooldownProgress - 0-1，0为刚开始CD，1为CD完成
     */
    updateCooldown(slotIndex, cooldownProgress);

    /**
     * 触发技能就绪发光
     * @param {number} slotIndex
     */
    playReadyGlow(slotIndex);
}
```

### 3.6 DamageVignette

```javascript
class DamageVignette extends UIComponent {
    /**
     * 显示受伤滤镜
     * @param {number} intensity - 强度 0-1
     */
    show(intensity);

    /**
     * 隐藏滤镜
     */
    hide();

    /**
     * 根据血量百分比自动调整
     * @param {number} healthPercent - 0-1
     */
    updateFromHealth(healthPercent);
}
```

---

## 4. Logic Flow (逻辑流程)

### 4.1 经验获取与升级流程

```mermaid
sequenceDiagram
    participant Drop as 灵石掉落
    participant Player as 玩家
    participant GameState as GameStateManager
    participant ExpBar as ExperienceBar
    participant Panel as LevelUpPanel

    Drop->>Player: 玩家拾取灵石
    Player->>GameState: addExp(amount)
    GameState->>ExpBar: updateExp(current, max)
    ExpBar->>ExpBar: playGainEffect()
    
    alt 经验达到升级阈值
        GameState->>ExpBar: playLevelUpEffect()
        ExpBar-->>GameState: 动效完成
        GameState->>Panel: showWithOptions(skills)
    end
```

### 4.2 灵石飞行动画流程

```mermaid
sequenceDiagram
    participant World as 游戏世界
    participant Collision as CollisionManager
    participant GemSlot as SpiritStoneSlot
    participant UI as UIManager

    World->>Collision: 玩家碰到灵石
    Collision->>GemSlot: playFlyInAnimation(dropX, dropY)
    Note over GemSlot: 创建金光粒子
    Note over GemSlot: 弧形飞行 Tween
    GemSlot->>GemSlot: updateCount(+1)
    GemSlot->>GemSlot: playArriveGlow()
```

### 4.3 技能冷却遮罩流程

```mermaid
sequenceDiagram
    participant Skill as SkillManager
    participant Slot as SkillSlotPanel
    participant Timer as Phaser.Timer

    Skill->>Slot: 技能释放, updateCooldown(index, 0)
    Note over Slot: 遮罩覆盖整个槽位
    
    loop 每帧更新
        Timer->>Skill: delta time
        Skill->>Slot: updateCooldown(index, progress)
        Note over Slot: 遮罩从下往上减少
    end
    
    Skill->>Slot: CD完成, updateCooldown(index, 1)
    Slot->>Slot: playReadyGlow()
```

---

## 5. Layout Design (布局设计)

### 5.1 屏幕布局图

```
┌─────────────────────────────────────────────────────────────────┐
│ ┌──────────┐                          ┌────────────────────┐    │
│ │ [玉石血条] │                          │  ┌──────────────┐  │    │
│ │ ████████░░│                          │  │  时间: 120秒  │  │    │
│ │ [🐾][🐾][🐾]│                         │  │  击杀: 45     │  │    │
│ └──────────┘                          │  │  [境界图标]    │  │    │
│                                       │  └──────────────┘  │    │
│           ┌─────────────┐             └────────────────────┘    │
│           │  [灵石槽]    │                                       │
│           │   💎 128    │                                       │
│           └─────────────┘                                       │
│                                                                 │
│                                                                 │
│                         [游戏区域]                               │
│                                                                 │
│                                                                 │
│                                                                 │
│                                                                 │
│ ┌──────────────────────┐                                        │
│ │ ┌──┐ ┌──┐ ┌──┐ ┌──┐ │                                        │
│ │ │⚔️│ │🔥│ │💧│ │🌿│ │  技能槽位                                │
│ │ │L3│ │L2│ │L1│ │L1│ │                                        │
│ │ └──┘ └──┘ └──┘ └──┘ │                                        │
│ └──────────────────────┘                                        │
├─────────────────────────────────────────────────────────────────┤
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░ (聚灵条 - 经验进度条)      │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 坐标参考

| 组件 | X 坐标 | Y 坐标 | 对齐方式 |
|------|--------|--------|----------|
| 玉石血条 | 20 | 20 | 左上 |
| 冲刺指示器 | 20 | 50 | 左上 |
| 卷轴统计框 | CANVAS_WIDTH - 200 | 20 | 右上 |
| 灵石槽 | CANVAS_WIDTH - 100 | CANVAS_HEIGHT / 2 | 右中 |
| 技能槽位 | 20 | CANVAS_HEIGHT - 100 | 左下 |
| 经验进度条 | 0 | CANVAS_HEIGHT - 20 | 底部全宽 |

---

## 6. Visual Design (视觉设计)

### 6.1 配色方案

| 元素 | 颜色 | 用途 |
|------|------|------|
| 灵气流光 | `#00FFFF` → `#9966FF` | 经验条渐变 |
| 升级金光 | `#FFD700` | 升级闪光 |
| 玉石红 | `#E74C3C` 带光泽 | 血条填充 |
| 心魔红 | `rgba(139, 0, 0, 0.3)` | 低血量滤镜 |
| CD遮罩 | `rgba(50, 50, 50, 0.7)` | 技能冷却 |

### 6.2 动效时间

| 动效 | 时长 | 缓动 |
|------|------|------|
| 经验获取闪光 | 300ms | Sine.easeOut |
| 升级金光 | 500ms | Cubic.easeOut |
| 血量变化 | 200ms | Linear |
| 灵石飞行 | 500ms | Cubic.easeOut |
| CD遮罩更新 | 每帧 | Linear |
| 技能就绪发光 | 400ms | Sine.easeInOut (循环) |

---

## 7. Security & Performance (安全与性能)

### 7.1 性能优化

- **对象池**: 灵石飞行粒子使用对象池，避免频繁创建销毁。
- **批量渲染**: 技能槽位使用 RenderTexture 或 Container 统一管理。
- **按需更新**: 滤镜效果仅在血量变化时更新，非每帧。
- **图片压缩**: 所有 UI 资源使用 WebP 格式，减少加载时间。

### 7.2 兼容性

- **分辨率适配**: 所有坐标基于 `GameConfig.CANVAS_WIDTH/HEIGHT`，支持不同画布尺寸。
- **字体回退**: 使用 `"Microsoft YaHei", "SimHei", sans-serif` 字体栈。
