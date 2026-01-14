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
   */
  constructor(scene, x, y, velocityX, velocityY) {
    this.scene = scene;
    this.damage = GameConfig.PROJECTILE.DAMAGE;
    this.isDestroyed = false;
    
    // 创建圆形精灵
    this.sprite = scene.add.circle(
      x, 
      y, 
      GameConfig.PROJECTILE.RADIUS, 
      GameConfig.PROJECTILE.COLOR
    );
    
    // 启用物理引擎
    scene.physics.add.existing(this.sprite);
    
    // 设置速度
    this.sprite.body.setVelocity(velocityX, velocityY);
    
    // 设置圆形碰撞体
    this.sprite.body.setCircle(GameConfig.PROJECTILE.RADIUS);
  }
  
  /**
   * 更新方法（每帧调用）
   * 检查弹幕是否飞出屏幕
   */
  update() {
    // 检查是否飞出屏幕
    if (this.isOutOfBounds()) {
      this.destroy();
    }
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
