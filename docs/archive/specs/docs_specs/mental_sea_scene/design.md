# Design: 识海/心境场景 (MentalSeaScene)

## 1. 架构 (Architecture)

### 1.1 场景结构图 (Component Diagram)

```mermaid
graph TD
    subgraph MentalSeaScene
        BG[BackgroundParticles<br/>动态光点背景]
        CAT[CatSprite<br/>凡喵打坐]
        AURA[AuraGraphics<br/>聚灵阵光环]
        INFO[RealmInfoPanel<br/>境界信息面板]
        STATS[StatsTable<br/>属性对比表]
        BTNS[ButtonGroup<br/>交互按钮组]
        RITUAL[BreakthroughRitual<br/>突破仪式控制器]
    end
    
    RM[RealmManager<br/>境界数据管理]
    UI[UIManager<br/>UI管理器]
    
    MentalSeaScene --> RM
    MentalSeaScene --> UI
    BTNS --> RITUAL
    RITUAL --> BG
    RITUAL --> CAT
    RITUAL --> AURA
    RITUAL --> INFO
```

### 1.2 文件结构

```
src/
├── scenes/
│   └── MentalSeaScene.js          # 主场景类
├── ui/
│   └── panels/
│       └── RealmInfoPanel.js       # 境界信息面板
├── data/
│   └── realms.js                   # 境界数据（已存在，需扩展）
```

---

## 2. 数据结构 (Data Structures)

### 2.1 境界数据扩展 (realms.js)

```javascript
// 扩展现有 realms.js，增加详细属性和描述
export const realmsData = [
    {
        id: "qi_refining",
        name: "炼气期",
        title: "隔壁小花",              // 称号
        multiplier: 1.0,
        cost: 0,
        description: "初入仙途，肉体凡胎。",
        flavorText: "你隐约能感受到鱼干中的灵气，毕竟你还只是一只普通的猫。",
        color: "#a8d8ea",               // 淡蓝 - 初学者
        colorHex: 0xa8d8ea,
        auraRings: 1,                    // 光环环数
        auraRotate: false,               // 是否旋转
        auraGlow: false,                 // 是否发光
        stats: {
            health: 100,                 // 凡心（血量）
            damage: 10,                  // 喵法（伤害）
            speed: 200                   // 灵动（移速）
        }
    },
    {
        id: "foundation",
        name: "筑基期",
        title: "筑基真喵",
        multiplier: 1.5,
        cost: 100,
        description: "铸就道基，法力精进。",
        flavorText: "你的爪刃已能划破虚空，小鱼干在你面前瑟瑟发抖。",
        color: "#3498db",               // 湛蓝 - 稳固
        colorHex: 0x3498db,
        auraRings: 2,
        auraRotate: true,
        auraGlow: false,
        stats: {
            health: 150,
            damage: 25,
            speed: 220
        }
    },
    {
        id: "golden_core",
        name: "金丹期",
        title: "金丹道喵",
        multiplier: 2.5,
        cost: 500,
        description: "金丹大成，寿元千载。",
        flavorText: "丹田中一颗璀璨金丹悬浮旋转，你开始思考：是时候建立自己的喵门了。",
        color: "#f1c40f",               // 金黄 - 辉煌
        colorHex: 0xf1c40f,
        auraRings: 3,
        auraRotate: true,
        auraGlow: true,                  // 开始发光
        auraRays: 6,                     // 射线数量
        stats: {
            health: 250,
            damage: 50,
            speed: 250
        }
    },
    {
        id: "nascent_soul",
        name: "元婴期",
        title: "元婴天喵",
        multiplier: 4.0,
        cost: 2000,
        description: "碎丹成婴，神通广大。",
        flavorText: "神识化为“元神小猫”，即便肉身沉睡，灵体亦可神游太虚去偷吃天界贡品",
        color: "#9b59b6",               // 紫曜 - 神秘
        colorHex: 0x9b59b6,
        auraRings: 4,
        auraRotate: true,
        auraGlow: true,
        auraRays: 8,
        auraPulse: true,                 // 脉动效果
        stats: {
            health: 400,
            damage: 100,
            speed: 300
        }
    },
    {
        id: "spirit_severing",
        name: "化神期",
        title: "化神圣喵",
        multiplier: 7.0,
        cost: 10000,
        description: "神念通天，翻江倒海。",
        flavorText: "超脱物外，身外化身。举手投足间可唤起万猫朝宗，只需一个眼神，便能震慑天地。",
        color: "#e74c3c",               // 赤霞 - 至尊
        colorHex: 0xe74c3c,
        auraRings: 5,
        auraRotate: true,
        auraGlow: true,
        auraRays: 12,
        auraPulse: true,
        auraParticles: true,             // 光环粒子
        stats: {
            health: 700,
            damage: 200,
            speed: 400
        }
    }
];
```

### 2.2 突破仪式状态枚举

```javascript
const RitualPhase = {
    IDLE: 'idle',           // 空闲
    ACCUMULATION: 'accumulation',  // 聚气
    BREAKTHROUGH: 'breakthrough',   // 破障
    ASCENSION: 'ascension'          // 升华
};
```

---

## 3. 接口 / APIs (Interfaces)

### 3.1 MentalSeaScene 主要方法

```javascript
class MentalSeaScene extends Phaser.Scene {
    constructor()
    preload()               // 加载资源
    create()                // 初始化场景
    update(time, delta)     // 每帧更新
    
    // 私有方法
    _createBackground()     // 创建动态背景
    _createCat()            // 创建凡喵Sprite
    _createAura()           // 创建聚灵阵
    _createInfoPanel()      // 创建信息面板
    _createStatsTable()     // 创建属性表
    _createButtons()        // 创建按钮
    
    // 突破仪式
    _startBreakthroughRitual()          // 开始突破仪式
    _playAccumulationPhase()            // 播放聚气阶段
    _playBreakthroughPhase()            // 播放破障阶段
    _playAscensionPhase(newRealmData)   // 播放升华阶段
    _refreshAllUI()                     // 刷新所有UI显示
    
    // 事件处理
    _onBreakthroughClick()   // 突破按钮点击
    _onBackClick()           // 返回按钮点击
}
```

### 3.2 聚灵阵绘制接口

```javascript
/**
 * 绘制聚灵阵
 * @param {Phaser.GameObjects.Graphics} graphics - 图形对象
 * @param {number} x - 中心X坐标
 * @param {number} y - 中心Y坐标
 * @param {object} realmData - 境界数据
 * @param {number} rotation - 当前旋转角度（弧度）
 */
function drawAura(graphics, x, y, realmData, rotation)
```

---

## 4. 逻辑流程 (Logic Flow)

### 4.1 进入场景流程

```mermaid
sequenceDiagram
    participant User
    participant MainMenu
    participant MentalSeaScene
    participant RealmManager
    
    User->>MainMenu: 点击"心境"按钮
    MainMenu->>MentalSeaScene: scene.start('MentalSeaScene')
    MentalSeaScene->>RealmManager: getCurrentRealm()
    RealmManager-->>MentalSeaScene: realmData
    MentalSeaScene->>MentalSeaScene: create() 初始化所有组件
    MentalSeaScene-->>User: 显示完整识海界面
```

### 4.2 突破仪式流程 (核心)

```mermaid
sequenceDiagram
    participant User
    participant Scene as MentalSeaScene
    participant RM as RealmManager
    participant FX as Effects
    
    User->>Scene: 点击"突破"按钮
    Scene->>RM: getNextRealm()
    RM-->>Scene: nextRealmData
    Scene->>RM: 检查 spiritStones >= cost
    
    alt 灵石不足
        Scene-->>User: 显示"灵石不足"提示
    else 可以突破
        rect rgb(100, 100, 200)
            Note over Scene, FX: 第一阶段：聚气 (2秒)
            Scene->>FX: 启动粒子向中心汇聚
            Scene->>Scene: 显示"天地灵气疯狂涌入..."
        end
        
        rect rgb(200, 100, 100)
            Note over Scene, FX: 第二阶段：破障 (1.5秒)
            Scene->>FX: 显示"悟"字
            Scene->>FX: camera.shake()
            Scene->>FX: 屏幕闪烁
        end
        
        Scene->>RM: attemptBreakthrough()
        RM-->>Scene: { success: true }
        
        rect rgb(200, 200, 100)
            Note over Scene, FX: 第三阶段：升华 (2秒)
            Scene->>FX: camera.flash()
            Scene->>FX: 背景变金色
            Scene->>Scene: 显示"恭喜道友！晋升【筑基期】！"
        end
        
        Scene->>Scene: _refreshAllUI()
        Scene-->>User: 更新后的界面
    end
```

---

## 5. 视觉特效实现 (Visual Effects)

### 5.1 动态背景光点
- 使用 `Phaser.GameObjects.Particles.ParticleEmitter`
- 发射大量慢速移动的小圆形蓝色粒子
- Alpha 在 0.3-0.7 之间随机
- 运动方向随机，模拟漂浮效果

### 5.2 凡喵打坐动画
- 使用 `scene.tweens.add()` 创建无限循环 tween
- Y 轴上下移动 ±10px
- 周期 2000ms
- 缓动函数 `Sine.easeInOut`

### 5.3 聚灵阵绘制
```javascript
// 伪代码示例
function drawAura(graphics, x, y, realmData, rotation) {
    graphics.clear();
    graphics.lineStyle(2, realmData.colorHex, 0.8);
    
    for (let i = 0; i < realmData.auraRings; i++) {
        const radius = 80 + i * 30;
        const ringRotation = realmData.auraRotate ? rotation * (i % 2 === 0 ? 1 : -1) : 0;
        
        graphics.beginPath();
        graphics.arc(x, y, radius, 0, Math.PI * 2);
        graphics.strokePath();
        
        // 绘制阵纹装饰
        for (let j = 0; j < 6 + i * 2; j++) {
            const angle = ringRotation + (j / (6 + i * 2)) * Math.PI * 2;
            // 绘制小三角或符文
        }
    }
}
```

### 5.4 突破阶段特效
| 阶段 | 视觉效果 | Phaser API |
|------|----------|------------|
| 聚气 | 粒子向中心汇聚 | `emitter.setEmitZone()` + gravityWell |
| 破障 | 屏幕震动 | `camera.shake(500, 0.02)` |
| 破障 | 屏幕闪烁 | `scene.tweens.add()` 控制overlay alpha |
| 升华 | 全屏白光 | `camera.flash(1000, 255, 255, 255)` |
| 升华 | 背景变金 | 更改粒子发射器颜色配置 |

---

## 6. 性能与优化 (Performance)

- **粒子限制**: 背景粒子最多 200 个，超出时回收最早的粒子
- **Graphics 重绘**: 聚灵阵仅在动画帧更新时重绘，使用 `requestAnimationFrame` 节流
- **资源管理**: 场景销毁时调用 `destroy()` 清理所有粒子发射器和 tweens
- **Depth 分层**: 严格遵循 UITheme.DEPTH 层级，避免渲染顺序问题
