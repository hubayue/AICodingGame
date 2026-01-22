# Design: 三选一升级界面重构

## 1. Architecture (架构)

### Component Diagram (Mermaid)

```mermaid
graph TD
    subgraph UI Layer
        LevelUpPanel[LevelUpPanel<br/>升级面板容器]
        TalentCard[TalentCard<br/>天赋卡片组件]
        DescPanel[Description Panel<br/>描述面板]
    end
    
    subgraph Managers
        GameScene[GameScene]
        SkillManager[SkillManager]
    end
    
    subgraph Assets
        Talent1[Talent1.png<br/>飞剑卡面]
        Talent2[Talent2.png<br/>毒镖卡面]
        Talent3[Talent3.png<br/>火球卡面]
    end
    
    GameScene -->|handleLevelUp| LevelUpPanel
    LevelUpPanel -->|创建3个| TalentCard
    TalentCard -->|包含| DescPanel
    TalentCard -->|加载| Talent1
    TalentCard -->|加载| Talent2
    TalentCard -->|加载| Talent3
    LevelUpPanel -->|选中回调| SkillManager
```

### 文件结构

```
src/ui/
├── panels/
│   └── LevelUpPanel.js       # 重构后的主面板（继承 Panel）
├── components/
│   └── TalentCard.js         # 新增：天赋卡片组件
└── core/
    ├── UITheme.js            # 更新：添加卡片相关样式常量
    └── Panel.js              # 无需修改
```

## 2. Data Structures (数据结构)

### 2.1 技能选项数据 (Skill Option)

```javascript
// 由 SkillManager.getRandomSkillOptions() 返回
const SkillOption = {
    id: 'flying_sword',       // 技能ID
    name: '飞剑',             // 技能名称
    description: '升级至 2 级', // 描述文字
    color: 0xFFD700,          // 主题色 (HEX)
    isNew: false              // 是否为新技能
};
```

### 2.2 技能卡面映射表

```javascript
// 在 LevelUpPanel 或 TalentCard 中定义
const TALENT_CARD_ASSETS = {
    'flying_sword': 'Talent1',   // 飞剑 -> 猫影剑卡面
    'poison_dart': 'Talent2',    // 毒镖 -> 鱼骨毒刺卡面
    'fireball': 'Talent3'        // 火球术 -> 爆裂喵弹卡面
};
```

### 2.3 卡片配置常量

```javascript
// 添加到 UITheme.js
TALENT_CARD: {
    WIDTH: 200,                  // 卡片宽度
    HEIGHT: 300,                 // 卡片高度 (约 2:3 比例)
    IMAGE_RATIO: 0.75,           // 图片占比 (75%)
    DESC_RATIO: 0.25,            // 描述区占比 (25%)
    GAP: 40,                     // 卡片间距
    NORMAL_SCALE: 0.9,           // 普通状态缩放
    HOVER_SCALE: 1.05,           // 悬停状态缩放
    SELECTED_SCALE: 1.2,         // 选中状态缩放
    GLOW_COLOR: 0xFFD700,        // 呼吸光颜色 (金色)
    GLOW_MIN_ALPHA: 0.3,         // 呼吸光最小透明度
    GLOW_MAX_ALPHA: 0.8,         // 呼吸光最大透明度
    GLOW_DURATION: 1500          // 呼吸周期 (ms)
}
```

## 3. Interfaces / APIs (接口)

### 3.1 LevelUpPanel

```javascript
class LevelUpPanel extends Panel {
    /**
     * 显示升级面板，传入技能选项
     * @param {SkillOption[]} options - 技能选项数组 (3个)
     * @param {Function} onSelect - 选中回调 (skillId) => void
     */
    showWithOptions(options, onSelect);
    
    /**
     * 构建卡片
     * @private
     */
    _buildTalentCards();
    
    /**
     * 播放选中动画
     * @param {number} selectedIndex - 被选中的卡片索引
     * @param {Function} callback - 动画完成回调
     * @private
     */
    _playSelectAnimation(selectedIndex, callback);
    
    /**
     * 清理卡片资源
     * @private
     */
    _clearCards();
}
```

### 3.2 TalentCard (可选独立组件，或内嵌在 LevelUpPanel)

```javascript
class TalentCard {
    /**
     * @param {Phaser.Scene} scene
     * @param {number} x - 中心X坐标
     * @param {number} y - 中心Y坐标
     * @param {SkillOption} skillOption - 技能数据
     * @param {Function} onClick - 点击回调
     */
    constructor(scene, x, y, skillOption, onClick);
    
    // 状态控制
    setNormalState();
    setHoverState();
    playSelectAnimation(callback);
    playDismissAnimation(direction, callback); // direction: 'left' | 'right'
    
    // 资源管理
    destroy();
}
```

## 4. Logic Flow (逻辑流程)

### 4.1 升级界面显示流程

```mermaid
sequenceDiagram
    participant GS as GameScene
    participant SM as SkillManager
    participant LP as LevelUpPanel
    participant TC as TalentCard
    
    GS->>SM: getRandomSkillOptions(3)
    SM-->>GS: SkillOption[]
    GS->>LP: showWithOptions(options, callback)
    LP->>LP: _clearCards()
    LP->>LP: show() (显示遮罩 + 容器)
    LP->>LP: _buildTalentCards()
    loop 创建3张卡片
        LP->>TC: new TalentCard(...)
        TC->>TC: 加载卡面图片
        TC->>TC: 创建描述面板
        TC->>TC: 启动呼吸光动画
    end
```

### 4.2 卡片交互流程

```mermaid
sequenceDiagram
    participant User
    participant TC as TalentCard
    participant LP as LevelUpPanel
    participant GS as GameScene
    
    User->>TC: pointerover (悬停)
    TC->>TC: setHoverState() (放大 + 发光)
    
    User->>TC: pointerout (移出)
    TC->>TC: setNormalState() (恢复)
    
    User->>TC: pointerdown (点击)
    TC->>LP: onClick(skillId)
    LP->>LP: _playSelectAnimation(index)
    
    par 未选中卡片飞出
        LP->>TC: playDismissAnimation('left')
        LP->>TC: playDismissAnimation('right')
    and 选中卡片居中放大
        LP->>TC: playSelectAnimation()
    end
    
    LP->>LP: hide() (淡出)
    LP->>GS: onSelectCallback(skillId)
    GS->>SM: addSkill(skillId)
```

## 5. Visual Layout (视觉布局)

```
┌──────────────────────────────────────────────────────────────────┐
│                         [标题区 Y=80]                             │
│                     "天 道 赐 福" (金色发光)                       │
│                                                                   │
│     ┌─────────┐         ┌─────────┐         ┌─────────┐          │
│     │         │         │         │         │         │          │
│     │  卡面   │         │  卡面   │         │  卡面   │          │
│     │  图片   │         │  图片   │         │  图片   │          │
│     │ (75%)   │         │ (75%)   │         │ (75%)   │          │
│     │         │         │         │         │         │          │
│     ├─────────┤         ├─────────┤         ├─────────┤          │
│     │ 描述区  │         │ 描述区  │         │ 描述区  │          │
│     │ (25%)   │         │ (25%)   │         │ (25%)   │          │
│     └─────────┘         └─────────┘         └─────────┘          │
│      X=440               X=640               X=840                │
│                         [中心]                                    │
│                                                                   │
│                  [可选：刷新按钮 Y=650]                            │
└──────────────────────────────────────────────────────────────────┘
                    屏幕尺寸: 1280 x 720
```

**坐标计算：**
- 屏幕中心：`(640, 360)`
- 卡片中心Y：`360` (垂直居中，略高于屏幕中心)
- 卡片间距：`40px`
- 三张卡片宽度 + 间距：`200 * 3 + 40 * 2 = 680px`
- 左卡片X：`640 - 200 - 40 = 400` (实际以容器居中处理)

## 6. Animation Specifications (动画规格)

| 动画名称 | 持续时间 | 缓动函数 | 描述 |
|---------|---------|---------|------|
| 面板淡入 | 200ms | Sine.easeOut | 遮罩 + 容器同时淡入 |
| 呼吸光 | 1500ms | Sine.inOut | 边框透明度 0.3 ↔ 0.8 循环 |
| 悬停放大 | 200ms | Back.out | 0.9 → 1.05 缩放 |
| 悬停恢复 | 150ms | Sine.easeOut | 1.05 → 0.9 缩放 |
| 飞出左侧 | 300ms | Cubic.easeIn | X → -300, Alpha → 0 |
| 飞出右侧 | 300ms | Cubic.easeIn | X → 1580, Alpha → 0 |
| 选中居中 | 400ms | Back.out | 移至 (640, 360), 缩放 1.2 |
| 金光闪烁 | 200ms | Linear | 白色叠加层闪烁 |
| 面板淡出 | 200ms | Sine.easeIn | 所有元素淡出 |

## 7. Asset Requirements (素材需求)

| 素材 Key | 文件路径 | 用途 |
|----------|---------|------|
| `Talent1` | `assets/images/Talent1.png` | 飞剑技能卡面 |
| `Talent2` | `assets/images/Talent2.png` | 毒镖技能卡面 |
| `Talent3` | `assets/images/Talent3.png` | 火球术技能卡面 |

**预加载要求：** 这些素材需要在 `LoadingScene` 中预加载。
