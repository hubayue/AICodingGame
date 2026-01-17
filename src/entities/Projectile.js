/**
 * 弹幕类
 * 管理灵气弹的飞行、边界检测和销毁逻辑
 */

import { GameConfig } from '../config.js';

export class Projectile {
  /**
   * 构造函数
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {number} x - 初始 X 坐标
   * @param {number} y - 初始 Y 坐标
   * @param {number} velocityX - X 方向速度
   * @param {number} velocityY - Y 方向速度
   * @param {object} config - 技能配置 (可选)
   */
  constructor(scene, x, y, velocityX, velocityY, config = null) {
    this.scene = scene;
    this.config = config;
    
    // 使用配置或默认值
    this.damage = config ? config.DAMAGE : GameConfig.PROJECTILE.DAMAGE;
    this.radius = config && config.RADIUS ? config.RADIUS : GameConfig.PROJECTILE.RADIUS;
    this.color = config && config.COLOR ? config.COLOR : GameConfig.PROJECTILE.COLOR;
    
    // 穿透属性 (Metal skill)
    this.pierceCount = config && config.PIERCE ? config.PIERCE : 0;
    
    this.isDestroyed = false;
    this.creationTime = scene.time.now; // 记录创建时间
    this.hitTracker = new Map(); // 用于记录每个敌人的上次受击时间 (DOT)
    
    // 创建精灵或形状
    if (config && config.ANIM_KEY) {
        // Use the ID from config to map to texture if possible
        // GameScene loader keys: 'flying_sword', 'poison_dart', 'ice_surface', 'fireball'.
        
        this.sprite = scene.physics.add.sprite(x, y, config.ID);
        this.sprite.play(config.ANIM_KEY);
        
        // Scale
        if (config.SCALE) {
            this.sprite.setScale(config.SCALE);
        }
        
        // Ensure visibility and tint
        this.sprite.setAlpha(1); // Ensure fully opaque
        this.sprite.clearTint(); // Clear any previous tints that might darken it

        // Rotate towards velocity
        if (velocityX !== 0 || velocityY !== 0) {
             const angle = Math.atan2(velocityY, velocityX);
             // Apply rotation offset if defined (e.g., for sprites facing DOWN by default)
             const offset = config.ROTATION_OFFSET || 0;
             this.sprite.setRotation(angle + offset); 
        }
        
    } else {
        // 创建圆形精灵 (Fallback)
        this.sprite = scene.add.circle(
          x, 
          y, 
          this.radius, 
          this.color
        );
        scene.physics.add.existing(this.sprite);
    }
    
    // 设置速度
    if (config && config.IS_STATIONARY) {
        this.sprite.body.setVelocity(0, 0);
    } else {
        this.sprite.body.setVelocity(velocityX, velocityY);
    }
    
    // 设置圆形碰撞体
    this.sprite.body.setCircle(this.radius);
    
    // Adjust offset for scaled sprites?
    // setCircle works on the unscaled frame size usually, but physics body scales with sprite scale in Phaser 3?
    // Actually, usually setCircle(radius) centers it if we don't provide offset.
    // If sprite is scaled, the body radius might need to be adjusted relative to unscaled size?
    // Phaser 3 Arcade Physics: body.radius is in pixels.
    // When we setScale, the body usually scales too if we don't manually setCircle AFTER scaling?
    // Actually, safest is to setCircle with the intended radius (world space) / scale?
    // No, setCircle takes radius in local space (unscaled).
    // So if we want world radius 20, and scale is 0.5, we need setCircle(40).
    
    // Let's try to set it simply first. config.RADIUS is the intended gameplay radius.
    // If we use setCircle(config.RADIUS), and scale is 0.5, the actual collision radius might be 10.
    // We want collision radius to be config.RADIUS (world units).
    // So: setCircle(config.RADIUS / (config.SCALE || 1))
    
    const scale = (config && config.SCALE) ? config.SCALE : 1;
    this.sprite.body.setCircle(this.radius / scale);

    // Center the circle
    // Frame size: width, height.
    // setCircle(radius, offsetX, offsetY)
    // Offset is from top-left.
    const width = this.sprite.width;
    const height = this.sprite.height;
    
    const offsetX = (width - (this.radius * 2 / scale)) / 2;
    const offsetY = (height - (this.radius * 2 / scale)) / 2;
    
    this.sprite.body.setOffset(offsetX, offsetY);
    
    // 将弹幕对象绑定到精灵上，方便在碰撞检测中获取
    this.sprite.projectile = this;
  }
  
  /**
   * 更新方法（每帧调用）
   * 检查弹幕是否飞出屏幕
   */
  update(time) {
    // 如果有自定义更新逻辑，优先执行
    if (this.customUpdate) {
        this.customUpdate(time);
    }
    
    // 检查生命周期 (Duration)
    if (this.config && this.config.DURATION) {
        if (time - this.creationTime > this.config.DURATION) {
            this.destroy();
            return;
        }
    }

    // 检查是否飞出屏幕
    // 只有非静止的弹幕才检查飞出屏幕
    if ((!this.config || !this.config.IS_STATIONARY) && this.isTooFar()) {
      this.destroy();
    }
    
    // 更新层级 (Y-Sorting)
    // 地面效果 (Stationary) 应该在角色脚下 (y - 10)
    // 飞行道具 (Flying) 应该在角色上方或同层 (y + 10)
    if (this.sprite && this.sprite.active) {
        if (this.config && this.config.IS_STATIONARY) {
            this.sprite.setDepth(this.sprite.y - 10);
        } else {
            this.sprite.setDepth(this.sprite.y + 10);
        }
    }
  }

  isTooFar() {
      // 简单的距离检查，超过摄像机范围一定距离销毁
      const cam = this.scene.cameras.main;
      const margin = 200;
      const x = this.sprite.x;
      const y = this.sprite.y;

      // 使用摄像机的 worldView
      if (x < cam.worldView.x - margin || 
          x > cam.worldView.x + cam.worldView.width + margin ||
          y < cam.worldView.y - margin ||
          y > cam.worldView.y + cam.worldView.height + margin) {
          return true;
      }
      return false;
  }

  
  /**
   * 检查弹幕是否飞出屏幕边界
   * @returns {boolean} 是否飞出边界
   */
  isOutOfBounds() {
    if (this.isDestroyed) {
      return false;
    }
    
    const bounds = this.scene.physics.world.bounds;
    const x = this.sprite.x;
    const y = this.sprite.y;
    
    return (
      x < bounds.x ||
      x > bounds.x + bounds.width ||
      y < bounds.y ||
      y > bounds.y + bounds.height
    );
  }
  
  /**
   * 销毁弹幕
   */
  destroy() {
    if (this.isDestroyed) {
      return;
    }
    
    this.isDestroyed = true;
    
    if (this.sprite) {
      this.sprite.destroy();
    }
  }
}
