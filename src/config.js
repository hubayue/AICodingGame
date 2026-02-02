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
    RADIUS: 30,                    // 碰撞半径（像素）- 匹配 Spine 动画大小
    COLOR: 0xe74c3c,               // 颜色（红色）
    KNOCKBACK_DISTANCE: 20,        // 击退距离（像素）
    SPAWN_DISTANCE: 50,            // 生成距离（屏幕边缘外）
    MAX_COUNT: 50                  // 最大数量
  },
  
  // 精英怪配置
  ELITE_ENEMY: {
    SPEED: 60,                     // 基础移动速度（比普通怪慢，但有瞬移）
    HEALTH: 250,                   // 生命值（比普通怪高5倍）
    DAMAGE: 15,                    // 伤害值（比普通怪高3倍）
    RADIUS: 40,                    // 碰撞半径（像素）- 精英怪体型较大
    COLOR: 0x9b59b6,               // 颜色（紫色 - 精英标识）
    KNOCKBACK_DISTANCE: 10,        // 击退距离（精英怪更抗击退）
    SPAWN_DISTANCE: 100,           // 生成距离（屏幕边缘更远处）
    
    // 瞬移技能配置
    TELEPORT: {
      COOLDOWN: 3000,              // 瞬移冷却时间（毫秒）
      MAX_DISTANCE: 250,           // 最大瞬移距离（像素）
      MIN_DISTANCE: 80,            // 最小瞬移距离（像素）
      ATTACK_RANGE: 60,            // 瞬移攻击判定范围（像素）
      DETECTION_RANGE: 400,        // 侦测玩家范围（超出此范围才触发追击瞬移）
      
      // 残影效果配置
      AFTERIMAGE: {
        COUNT: 5,                  // 残影数量
        FADE_DURATION: 300,        // 残影淡出时间（毫秒）
        INTERVAL: 30,              // 残影生成间隔（毫秒）
        ALPHA_START: 0.6,          // 残影初始透明度
        TINT: 0x8b00ff             // 残影颜色（紫色光效）
      },
      
      // 瞬移粒子效果
      PARTICLE: {
        COLOR: 0x9b59b6,           // 粒子颜色
        COUNT: 15,                 // 粒子数量
        SPEED: 100,                // 粒子飞散速度
        LIFESPAN: 400              // 粒子生命周期（毫秒）
      }
    }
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
          NAME: '飞剑术',
          KEY_CODE: 'Q',                  // 键位绑定
          DAMAGE: 15,
          SPEED: 400,
          PIERCE: 2,                       // 穿透次数
          COOLDOWN: 1200,
          COLOR: 0xFFD700,                 // 金色 (Fallback)
          // Spine 特效配置
          SPINE_ASSET: 'effect_one',
          ANIM_NAME: 'fly_37',
          SCALE: 0.6,
          RADIUS: 20,
          ROTATION_OFFSET: 0,
          // 等级机制 (新版)
          // Lv1: 穿透2个敌人
          // Lv2: 齐射3枚，每枚穿透2个敌人
          // Lv3: 齐射5枚，每枚穿透3个敌人
          // Lv4: 齐射5枚，追踪+弹射2次（不穿透）
          LEVELS: {
              1: { pierce: true, pierceCount: 2, tracking: false, multishot: 1 },
              2: { pierce: true, pierceCount: 2, tracking: false, multishot: 3 },
              3: { pierce: true, pierceCount: 3, tracking: false, multishot: 5 },
              4: { pierce: false, pierceCount: 1, tracking: true, multishot: 5, bounceCount: 2, bounceMode: true }
          }
      },
      WOOD: {
          ID: 'poison_dart',
          NAME: '毒镖术',
          KEY_CODE: 'R',                  // 键位绑定
          DAMAGE: 10,
          SPEED: 450,
          COOLDOWN: 1500,
          COLOR: 0x228B22,                 // 森林绿 (Fallback)
          // Spine 特效配置
          SPINE_ASSET: 'effect_one',
          ANIM_NAME: 'fly_46',
          SCALE: 0.6,
          RADIUS: 15,
          ROTATION_OFFSET: 0,
          POISON_DURATION: 3000,
          POISON_DAMAGE: 5
      },
      FIRE: {
          ID: 'fireball',
          NAME: '火球术',
          KEY_CODE: 'E',                  // 键位绑定
          DAMAGE: 20,
          SPEED: 350,
          EXPLOSION_RADIUS: 80,
          COOLDOWN: 2000,
          COLOR: 0xFF4500,                 // 橙红色 (Fallback)
          // Spine 特效配置
          SPINE_ASSET: 'effect_two',
          ANIM_NAME: 'fly_22',
          SCALE: 0.5,
          RADIUS: 25,
          ROTATION_OFFSET: 0
      }
  },

  // 普攻配置
  BASIC_ATTACK: {
      DAMAGE: 10,
      SPEED: 350,
      COOLDOWN: 500,
      SPINE_ASSET: 'effect_one',
      ANIM_NAME: 'fly_2',
      SCALE: 0.5,
      RADIUS: 12,
      ROTATION_OFFSET: 0,
      // 重箭配置（每3次普攻触发）
      HEAVY_ARROW_INTERVAL: 3,  // 每3次普攻触发重箭
  },

  // 重箭配置
  HEAVY_ARROW: {
      DAMAGE_MULTIPLIER: 2.5,   // 伤害倍率
      SPEED: 400,               // 速度稍快
      SPINE_ASSET: 'effect_one',
      ANIM_NAME: 'fly_61',      // 使用 fly_61 特效
      SCALE: 0.85,              // 更大的尺寸
      RADIUS: 25,               // 更大的碰撞范围
      ROTATION_OFFSET: 0,
      AOE_RADIUS: 50,           // AOE 范围伤害半径
      SCREEN_SHAKE: true,       // 触发屏幕震动
  },

  // 技能键位映射
  SKILL_KEY_MAP: {
      'Q': 'flying_sword',
      'E': 'fireball',
      'R': 'poison_dart'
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
              COLOR: 0xFF0000, // 正红
              SHAKE_INTENSITY: 0.02, // 震动强度
              SHAKE_DURATION: 200    // 震动持续时间
          }
      }
  },

  // 召唤技能配置
  SUMMON: {
      ID: 'spirit_cat',
      NAME: '灵猫分身',
      KEY_CODE: 'T',                       // 召唤技能键位
      COOLDOWN: 25000,                     // 召唤冷却25秒
      DURATION: 0,                         // 0 = 永久存在直到死亡
      MAX_COUNT: 3,                        // 最大同时存在3只
      
      // 灵猫基础属性
      CAT: {
          HEALTH: 80,                      // 生命值
          DAMAGE: 12,                      // 攻击伤害
          SPEED: 160,                      // 移动速度
          ATTACK_RANGE: 55,                // 近战攻击范围
          ATTACK_COOLDOWN: 1000,           // 攻击间隔(毫秒)
          DETECTION_RANGE: 220,            // 索敌范围
          FOLLOW_DISTANCE: 80,             // 跟随玩家距离
          RETURN_DISTANCE: 280,            // 超过此距离快速返回
          RADIUS: 25,                      // 碰撞半径
          
          // 等级系统 - 灵猫独立经验成长
          EXP_PER_KILL: 10,                // 每次击杀获得经验
          EXP_REQUIRED: [0, 50, 120, 250], // 各等级所需累计经验
          
          // 等级加成
          LEVEL_BONUSES: {
              1: { damageMultiplier: 1.0, speedMultiplier: 1.0, slowEffect: 0 },
              2: { damageMultiplier: 1.2, speedMultiplier: 1.15, slowEffect: 0 },
              3: { damageMultiplier: 1.4, speedMultiplier: 1.3, slowEffect: 0.1 },
              4: { damageMultiplier: 1.6, speedMultiplier: 1.3, slowEffect: 0.15, nineLives: true }
          },
          
          // 九命被动配置 (Lv4专属)
          NINE_LIVES: {
              REVIVE_DELAY: 800,           // 复活延迟(毫秒)
              REVIVE_HEALTH_PERCENT: 0.5,  // 复活血量百分比
              INVINCIBILITY_DURATION: 1500 // 复活后无敌时间(毫秒)
          }
      },
      
      // Spine 资源配置
      SPINE_ASSET: 'npc_cat',
      ANIMATIONS: {
          STAND: 'stand',
          RUN: 'run',
          ATTACK: 'attack',
          DEAD: 'dead'
      },
      SCALE: 0.3,                          // Spine缩放 (NPC资源较小，需放大)
      
      // 粒子效果配置 (无需外部资源)
      PARTICLES: {
          SPAWN: {
              COLOR: 0x7B68EE,             // 淡紫色
              COUNT: 25,
              SPEED: 80,
              LIFESPAN: 600
          },
          LEVELUP: {
              COLOR: 0xFFD700,             // 金色
              COUNT: 30,
              SPEED: 100,
              LIFESPAN: 800
          },
          ATTACK_HIT: {
              COLOR: 0xFFFFFF,             // 白色
              COUNT: 8,
              SPEED: 60,
              LIFESPAN: 300
          },
          NINE_LIVES_REVIVE: {
              COLOR: 0xFFD700,             // 金色
              COUNT: 40,
              SPEED: 120,
              LIFESPAN: 1000
          },
          DEATH: {
              COLOR: 0x87CEEB,             // 天蓝色
              COUNT: 20,
              SPEED: 50,
              LIFESPAN: 800
          }
      }
  },

  // Boss 配置
  BOSS: {
      // 龙形 Boss - 青龙
      DRAGON: {
          ID: 'qinglong',
          NAME: '青龙',
          
          // 基础属性
          HEALTH: 1000,
          DAMAGE: 30,
          SPEED: 50,
          RADIUS: 100,
          KNOCKBACK_RESISTANCE: 0.9,    // 击退抗性 (90%)
          
          // 攻击配置
          ATTACK: {
              COOLDOWN: 2500,            // 攻击冷却（毫秒）
              RANGE: 450,                // 攻击范围
              MIN_DISTANCE: 180,         // 最小攻击距离（保持远程）
          },
          
          // 技能 CD 配置
          SKILLS: {
              DRAGON_BREATH: 5000,       // 龙息 CD
              ARC_FIRE: 7000,            // 弧形火焰 CD
              TRACKING_FIRE: 10000,      // 追踪火球 CD
          },
          
          // 龙息技能（远程攻击）
          DRAGON_BREATH: {
              DAMAGE: 35,
              SPEED: 280,
              PROJECTILE_COUNT: 5,       // 连续射击次数
              INTERVAL: 1000,            // 射击间隔改为 1s
              SPINE_ASSET: 'effect_two',
              ANIM_NAME: 'fly_22',
              SCALE: 0.8,
              RADIUS: 30,
          },
          
          // 弧形火焰
          ARC_FIRE: {
              DAMAGE: 30,
              SPEED: 320,
              PROJECTILE_COUNT: 7,       // 扇形弹数
              SPREAD_ANGLE: 60,          // 扇形总角度
              SPINE_ASSET: 'effect_two',
              ANIM_NAME: 'fly_36',
              SCALE: 0.8,
              RADIUS: 30,
          },
          
          // 追踪火球 (已移除解锁机制，改为备用或特定阶段)
          TRACKING_FIRE: {
              DAMAGE: 40,
              SPEED: 220,
              TRACKING_DISTANCE: 400,    // 最大追踪距离
              SPINE_ASSET: 'effect_two',
              ANIM_NAME: 'fly_49',
              SCALE: 0.9,
              RADIUS: 35,
          },
          
          // 狂暴模式
          RAGE: {
              THRESHOLD: 0.5,            // 50% 血量触发
              ATTACK_SPEED_BONUS: 0.3,   // 普攻冷却缩减 (30%)
              SKILL_COOLDOWN_REDUCTION: 0.4, // 技能冷却缩减 (40%)
              MOVE_SPEED_BONUS: 0.2,     // 移动速度 +20%
              TINT: 0xff6666,            // 狂暴时着色（红色）
          },
          
          // 掉落配置
          DROPS: {
              EXP_ORB_COUNT: 20,
              EXP_PER_ORB: 15,
              SPIRIT_STONE_COUNT: 8,
          },
          
          // Spine 资源
          SPINE_ASSET: 'boss_dragon',
          ANIMATIONS: {
              IDLE: 'dj',
              ATTACK: 'gj',
              HURT: 'sj',
              MOVE: 'yd',
              DEATH: 'sw'
          },
          SCALE: 0.3,                    // 缩小一半
          
          // 触发条件
          SPAWN_WAVE: 10,                // 第10波次后触发
      }
  }
};
