I will implement the new visual assets and update the skill mechanics as requested.

### 1. Asset Integration & Animation
I have analyzed the dimensions of the provided images and calculated the frame sizes:

*   **Metal (Flying Sword)**: `flying_sword.png` (744x881, 5 cols x 2 rows).
    *   Frame Size: ~148x440.
    *   Action: Load spritesheet and create `anim_flying_sword`.
*   **Wood (Poison Dart)**: `Du.png` (1536x1070, 3 cols x 4 rows).
    *   Frame Size: 512x267.
    *   Action: Load spritesheet and create `anim_poison_dart`.
*   **Water (Ice Surface)**: `iceface.png` (2048x1229, 10 cols x 6 rows).
    *   Frame Size: ~204x204.
    *   Action: Load spritesheet and create `anim_ice_surface`.
*   **Fire (Fireball)**: `huoqiu.png` (2048x1075, 4 cols x 3 rows).
    *   Frame Size: 512x358.
    *   Action: Load spritesheet and create `anim_fireball`.

### 2. Logic & Mechanics Updates

I will refactor `SkillManager`, `ProjectileManager`, and `CollisionManager` to support the new behaviors:

*   **Metal (Flying Sword)**: Update to use the new animation. Remains a piercing projectile.
*   **Wood (Poison Dart)**:
    *   **Change**: From "Poison Vine Area" -> "Poison Dart Projectile".
    *   **Logic**: Fires a projectile (`anim_poison_dart`) that applies poison on hit.
*   **Water (Ice Surface)**:
    *   **Change**: From "Ice Shard Projectile" -> "Stationary Ice Area (DOT)".
    *   **Logic**: Spawns a stationary entity (`anim_ice_surface`) at the mouse cursor location that deals continuous damage (DOT) to enemies standing on it.
*   **Fire (Fireball)**: Update to use the new animation (`anim_fireball`). Remains an explosive projectile.

### 3. Technical Implementation
*   **`Projectile.js`**: Update to support playing animations (`this.sprite.play(key)`). Add support for "Continuous/Stationary" mode (tracking damage ticks per enemy).
*   **`CollisionManager.js`**: Update collision logic to handle continuous damage (DOT) for the Ice Surface, ensuring it damages enemies every X seconds rather than every frame.
*   **`GameConfig.js`**: Update skill definitions to match the new mechanics (e.g., adding `TICK_RATE` for Ice Surface, adjusting sizes).

I will proceed with these changes once confirmed.