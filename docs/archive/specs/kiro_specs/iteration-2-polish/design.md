# 技术设计：修仙幸存者 (第二阶段迭代)

## 1. 架构概览

本阶段在原有 Manager 架构基础上，新增 `RealmManager` (境界管理) 和 `WaveDirector` (刷怪导演)，并对 `Enemy` 和 `Projectile` 进行视觉增强。

## 2. 模块设计

### 2.1 视觉与反馈 (Visuals)
*   **SpriteEffectManager (或集成在各 Entity 中)**:
    *   `hitFlash(sprite)`: 使用 `tween` 控制 `tint` 属性。
    *   `showDamageText(x, y, amount, isCrit)`: 使用对象池管理 Text 对象，执行漂浮动画。
*   **CameraManager (扩展)**:
    *   `shake(intensity, duration)`: 封装 Phaser 的 `camera.shake()`。
*   **RenderSystem**:
    *   `updateDepth()`: 在 `update` 循环中执行 `sprite.setDepth(sprite.y)`。

### 2.2 境界系统 (RealmManager)
*   **Data Structure (`realms.json`)**:
    ```json
    [
      { "id": "qi_refining", "name": "炼气期", "multiplier": 1.0, "cost": 0, "aura": "aura_1" },
      { "id": "foundation", "name": "筑基期", "multiplier": 1.5, "cost": 1000, "aura": "aura_2" }
    ]
    ```
*   **Persistence**:
    *   `save()`: `localStorage.setItem('cultivation_save', JSON.stringify(data))`
    *   `load()`: 解析 JSON 并恢复状态。
*   **Integration**:
    *   `CollisionManager` 计算伤害时调用 `RealmManager.getMultiplier()`。

### 2.3 刷怪导演 (WaveDirector)
*   **Data Structure (`waves.json`)**:
    ```json
    [
      { "startTime": 0, "endTime": 60, "mobs": ["wolf"], "interval": 2000 },
      { "startTime": 60, "endTime": 120, "mobs": ["wolf", "boar", "bat"], "interval": 1500 },
      { "at": 120, "event": "horde", "mobs": ["elite_boar"], "count": 10 }
    ]
    ```
*   **AI Logic**:
    *   `Enemy.update()`: 增加状态机 (State Machine) 或行为树 (Behavior Tree) 简化版。
    *   `EncircleBehavior`: 计算目标位置时，增加一个围绕玩家中心的旋转偏移量。

## 3. 数据流
1.  **GameStart**: `RealmManager` load data -> Apply Multiplier -> Init Aura.
2.  **Update Loop**: `WaveDirector` checks time -> Spawns Enemy -> `Enemy` updates AI (Chase/Encircle) -> `RenderSystem` sorts depth.
3.  **Combat**: Projectile hits Enemy -> `hitFlash` -> `showDamageText` -> `ScreenShake` (if crit/explode).
4.  **GameEnd**: Save currency/progress.

## 4. 技术难点与解决方案
*   **Y-Sorting 性能**: Phaser 3 的 `setDepth` 开销较小，但在大量单位（>500）时可能需优化。解决方案：仅对视口内或移动了的单位更新深度。
*   **包围算法**: 简单的包围可以通过赋予敌人不同的“攻击角度”槽位来实现，或者让敌人与玩家保持一定距离并在圆周上移动。
