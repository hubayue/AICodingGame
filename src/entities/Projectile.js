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
    
    // 创建圆形精灵
    this.sprite = scene.add.circle(
      x, 
      y, 
      this.radius, 
      this.color
    );
    
    // 启用物理引擎
    scene.physics.add.existing(this.sprite);
    
    // 设置速度
    this.sprite.body.setVelocity(velocityX, velocityY);
    
    // 设置圆形碰撞体
    this.sprite.body.setCircle(this.radius);
    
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

    // 检查是否飞出屏幕
    // 无限地图下，可以根据距离玩家的距离来销毁
    if (this.isTooFar()) {
      this.destroy();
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
