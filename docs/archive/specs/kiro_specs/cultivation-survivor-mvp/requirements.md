# 需求文档：修仙幸存者 MVP

## 简介

修仙幸存者是一款类似 Vampire Survivors 的 Roguelike 生存游戏，融合了中国修仙元素。本 MVP 版本专注于实现最核心的战斗循环：玩家在地图上移动，自动释放技能攻击不断生成的敌人，通过躲避和击杀敌人来生存。

本规格使用 Phaser.js 作为游戏引擎，目标是创建一个可以在浏览器中运行的 2D 游戏原型。

## 术语表

- **Player**: 玩家控制的修仙者角色
- **Enemy**: 敌对的妖兽单位
- **Skill**: 玩家可以释放的攻击技能
- **Projectile**: 技能发射的弹幕/法术
- **Game_Scene**: Phaser 游戏的主场景
- **Spawn_System**: 敌人生成系统
- **Collision_System**: 碰撞检测系统

## 需求

### 需求 1：玩家角色控制

**用户故事：** 作为玩家，我想要控制角色在地图上自由移动，以便躲避敌人和调整攻击位置。

#### 验收标准

1. WHEN 玩家按下 WASD 或方向键，THEN THE Player SHALL 向对应方向移动
2. WHEN 玩家移动鼠标，THEN THE Player SHALL 面向鼠标指针方向
3. THE Player SHALL 被限制在游戏场景边界内，不能移出屏幕
4. WHEN 玩家同时按下多个方向键，THEN THE Player SHALL 沿对角线方向移动
5. THE Player SHALL 拥有固定的移动速度（150 像素/秒）

### 需求 2：基础攻击技能

**用户故事：** 作为玩家，我想要角色自动释放攻击技能，以便在专注于移动时也能攻击敌人。

#### 验收标准

1. THE Player SHALL 每隔 1 秒自动向鼠标方向发射一个灵气弹
2. WHEN 灵气弹发射时，THEN THE Projectile SHALL 沿直线飞行
3. THE Projectile SHALL 拥有固定的飞行速度（300 像素/秒）
4. WHEN 灵气弹飞出屏幕边界，THEN THE Projectile SHALL 被销毁
5. THE Projectile SHALL 造成 10 点伤害

### 需求 3：敌人生成系统

**用户故事：** 作为玩家，我想要敌人持续生成并提供挑战，以便游戏有持续的紧张感。

#### 验收标准

1. THE Spawn_System SHALL 每隔 2 秒在屏幕边缘外随机位置生成一个敌人
2. WHEN 敌人生成时，THEN THE Enemy SHALL 出现在距离屏幕边缘 50 像素外的位置
3. WHEN 游戏时间超过 30 秒，THEN THE Spawn_System SHALL 将生成间隔缩短为 1.5 秒
4. WHEN 游戏时间超过 60 秒，THEN THE Spawn_System SHALL 将生成间隔缩短为 1 秒
5. THE Spawn_System SHALL 同时最多存在 50 个敌人

### 需求 4：敌人行为

**用户故事：** 作为玩家，我想要敌人追击我的角色，以便产生躲避和战斗的游戏体验。

#### 验收标准

1. WHEN 敌人存在时，THEN THE Enemy SHALL 持续向玩家位置移动
2. THE Enemy SHALL 拥有固定的移动速度（80 像素/秒）
3. WHEN 敌人与玩家发生碰撞，THEN THE Enemy SHALL 对玩家造成 5 点伤害
4. WHEN 敌人与玩家碰撞后，THEN THE Enemy SHALL 被击退 20 像素
5. THE Enemy SHALL 拥有 30 点生命值

### 需求 5：碰撞与伤害系统

**用户故事：** 作为玩家，我想要我的攻击能够击中并消灭敌人，以便获得游戏进展的反馈。

#### 验收标准

1. WHEN 灵气弹与敌人发生碰撞，THEN THE Collision_System SHALL 对敌人造成伤害
2. WHEN 敌人受到伤害，THEN THE Enemy SHALL 扣除对应的生命值
3. WHEN 敌人生命值降至 0 或以下，THEN THE Enemy SHALL 被销毁
4. WHEN 灵气弹击中敌人后，THEN THE Projectile SHALL 被销毁
5. WHEN 敌人与玩家碰撞，THEN THE Player SHALL 受到伤害并触发 0.5 秒无敌时间

### 需求 6：玩家生命系统

**用户故事：** 作为玩家，我想要拥有生命值系统，以便游戏有失败条件和生存挑战。

#### 验收标准

1. THE Player SHALL 初始拥有 100 点生命值
2. WHEN 玩家受到伤害，THEN THE Player SHALL 扣除对应的生命值
3. WHEN 玩家生命值降至 0 或以下，THEN THE Game_Scene SHALL 触发游戏结束
4. WHILE 玩家处于无敌时间，THE Player SHALL 不受到任何伤害
5. WHEN 玩家受到伤害时，THEN THE Player SHALL 显示受击视觉反馈（闪烁效果）

### 需求 7：游戏 UI 显示

**用户故事：** 作为玩家，我想要看到当前的游戏状态信息，以便了解自己的生存情况和游戏进度。

#### 验收标准

1. THE Game_Scene SHALL 在屏幕左上角显示玩家当前生命值
2. THE Game_Scene SHALL 在屏幕右上角显示当前击杀数量
3. THE Game_Scene SHALL 在屏幕顶部中央显示游戏已进行的时间（秒）
4. WHEN 玩家生命值变化时，THEN THE Game_Scene SHALL 实时更新生命值显示
5. WHEN 敌人被击杀时，THEN THE Game_Scene SHALL 实时更新击杀数量

### 需求 8：游戏结束与重启

**用户故事：** 作为玩家，我想要在游戏结束后能够重新开始，以便进行多次游戏尝试。

#### 验收标准

1. WHEN 玩家生命值归零，THEN THE Game_Scene SHALL 显示游戏结束界面
2. THE Game_Scene SHALL 在游戏结束界面显示本局的生存时间和击杀数量
3. THE Game_Scene SHALL 在游戏结束界面显示"重新开始"按钮
4. WHEN 玩家点击"重新开始"按钮，THEN THE Game_Scene SHALL 重置所有游戏状态并重新开始
5. WHEN 游戏重新开始时，THEN THE Game_Scene SHALL 清除所有敌人和弹幕

### 需求 9：视觉表现

**用户故事：** 作为玩家，我想要游戏有基本的视觉表现，以便能够区分不同的游戏元素。

#### 验收标准

1. THE Player SHALL 使用圆形或简单的精灵图表示（蓝色，半径 16 像素）
2. THE Enemy SHALL 使用圆形或简单的精灵图表示（红色，半径 12 像素）
3. THE Projectile SHALL 使用圆形或简单的精灵图表示（青色，半径 6 像素）
4. THE Game_Scene SHALL 使用纯色背景（深绿色，代表凡间草地）
5. WHEN 敌人被击杀时，THEN THE Game_Scene SHALL 播放简单的消失动画（淡出效果）

### 需求 10：项目结构与配置

**用户故事：** 作为开发者，我想要项目有清晰的结构和配置，以便代码易于维护和扩展。

#### 验收标准

1. THE Game_Scene SHALL 使用 Phaser 3 框架创建
2. THE Game_Scene SHALL 使用 800x600 像素的画布尺寸
3. THE Game_Scene SHALL 将游戏配置、常量定义在独立的配置文件中
4. THE Game_Scene SHALL 将不同系统（移动、战斗、生成）的逻辑分离到不同的类或模块
5. THE Game_Scene SHALL 提供 HTML 入口文件以便在浏览器中运行
