/**
 * 游戏配置文件
 * 定义所有游戏常量和配置参数
 */

export const GameConfig = {
  // 画布配置 (16:9)
  CANVAS_WIDTH: 1280,
  CANVAS_HEIGHT: 720,
  
  // 玩家配置
  PLAYER: {
    SPEED: 250,                    // 移动速度（像素/秒）
    MAX_HEALTH: 100,               // 最大生命值
    RADIUS: 16,                    // 碰撞半径（像素）
    COLOR: 0x3498db,               // 颜色（蓝色）
    INVINCIBILITY_DURATION: 500,   // 无敌时间（毫秒）
    BLINK_INTERVAL: 100,           // 受击闪烁间隔（毫秒）
    DASH_SPEED: 600,               // 冲刺速度
    DASH_DURATION: 200,            // 冲刺持续时间（毫秒）
    DASH_COOLDOWN: 1000,           // 冲刺冷却时间（毫秒）
    DASH_GHOST_INTERVAL: 50        // 残影生成间隔（毫秒）
  },
  
  // 敌人配置
  ENEMY: {
    SPEED: 80,                     // 移动速度（像素/秒）
    HEALTH: 30,                    // 生命值
    DAMAGE: 5,                     // 伤害值
    RADIUS: 12,                    // 碰撞半径（像素）
    COLOR: 0xe74c3c,               // 颜色（红色）
    KNOCKBACK_DISTANCE: 20,        // 击退距离（像素）
    SPAWN_DISTANCE: 50,            // 生成距离（屏幕边缘外）
    MAX_COUNT: 50                  // 最大数量
  },
  
  // 弹幕配置
  PROJECTILE: {
    SPEED: 300,                    // 飞行速度（像素/秒）
    DAMAGE: 10,                    // 伤害值
    RADIUS: 6,                     // 碰撞半径（像素）
    COLOR: 0x1abc9c,               // 颜色（青色）
    FIRE_RATE: 1000                // 发射间隔（毫秒）
  },
  
  // 生成配置
  SPAWN: {
    INITIAL_INTERVAL: 2000,        // 初始生成间隔（毫秒）
    INTERVAL_TIER_1: 1500,         // 第一阶段生成间隔（毫秒）
    INTERVAL_TIER_2: 1000,         // 第二阶段生成间隔（毫秒）
    TIER_1_TIME: 30000,            // 第一阶段触发时间（毫秒）
    TIER_2_TIME: 60000             // 第二阶段触发时间（毫秒）
  },
  
  // 视觉配置
  VISUAL: {
    BACKGROUND_COLOR: 0x2d5016,    // 背景颜色（深绿色）
    FADE_OUT_DURATION: 300         // 淡出动画时长（毫秒）
  },

  // 五行技能配置
  SKILLS: {
      METAL: {
          ID: 'flying_sword',
          NAME: 'Flying Sword (飞剑)',
          DAMAGE: 15,
          SPEED: 400,
          PIERCE: 2, // 穿透次数
          COOLDOWN: 1200,
          COLOR: 0xFFD700, // 金色 (Fallback)
          ANIM_KEY: 'anim_flying_sword',
          SCALE: 0.3, // 148x440 -> 44x132
          RADIUS: 20,
          ROTATION_OFFSET: -Math.PI / 2 // 原图朝下，需要旋转 -90度 才能朝右
      },
      WOOD: {
          ID: 'poison_dart',
          NAME: 'Poison Dart (毒镖)',
          DAMAGE: 10, // Projectile damage
          SPEED: 450,
          COOLDOWN: 1500,
          COLOR: 0x228B22, // 森林绿 (Fallback)
          ANIM_KEY: 'anim_poison_dart',
          SCALE: 0.15, // 512x214 -> 76x32
          RADIUS: 15,
          POISON_DURATION: 3000, // 命中后中毒持续时间 (TODO: Implement status effect)
          POISON_DAMAGE: 5
      },
      WATER: {
          ID: 'ice_surface',
          NAME: 'Ice Surface (寒冰阵)',
          DAMAGE: 5, // DOT damage
          DURATION: 4000, // 存在时间
          TICK_RATE: 500, // 伤害间隔
          COOLDOWN: 3000,
          COLOR: 0x00FFFF, // 青色 (Fallback)
          ANIM_KEY: 'anim_ice_surface',
          SCALE: 0.8, // 204x204 -> 163x163
          RADIUS: 60, // 碰撞半径
          SLOW_FACTOR: 0.5,
          IS_STATIONARY: true // 标记为静止区域
      },
      FIRE: {
          ID: 'fireball',
          NAME: 'Fireball (火球)',
          DAMAGE: 20,
          SPEED: 350,
          EXPLOSION_RADIUS: 80,
          COOLDOWN: 2000,
          COLOR: 0xFF4500, // 橙红色 (Fallback)
          ANIM_KEY: 'anim_fireball',
          SCALE: 0.2, // 512x358 -> 102x71
          RADIUS: 25
      },
      EARTH: {
          ID: 'rock_shield',
          NAME: 'Rock Shield (岩盾)',
          DAMAGE: 10,
          RADIUS: 40, // 环绕半径
          ROTATION_SPEED: 0.05,
          COOLDOWN: 5000, // 重新生成时间
          COLOR: 0x8B4513 // 棕色
      }
  },

  // 融合技配方 (Synergy Recipes)
  SYNERGIES: {
      SAMADHI_FIRE: {
          ID: 'samadhi_fire',
          NAME: 'Samadhi Fire (三昧真火)',
          REQ: ['fire', 'wood'], // 需要火 + 木
          DESCRIPTION: 'Fire burns brighter with Wood! Huge explosion radius.',
          EFFECT: {
              DAMAGE_MULTIPLIER: 2.0,
              RADIUS_MULTIPLIER: 2.0,
              COLOR: 0xFF0000 // 正红
          }
      },
      FROZEN_SWORD: {
          ID: 'frozen_sword',
          NAME: 'Frozen Sword (寒冰剑)',
          REQ: ['metal', 'water'], // 需要金 + 水
          DESCRIPTION: 'Sword attacks now slow enemies.',
          EFFECT: {
              ADD_SLOW: true,
              COLOR: 0xADD8E6 // 淡蓝
          }
      }
  }
};
