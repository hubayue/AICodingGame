/**
 * ProjectileManager 类
 * 管理所有弹幕的创建、更新和销毁
 */

import { Projectile } from '../entities/Projectile.js';
import { GameConfig } from '../config.js';

// Helper to get Phaser (handles both browser and test environments)
const getPhaser = () => {
  if (typeof Phaser !== 'undefined') {
    return Phaser;
  }
  // Fallback for testing environment
  return {
    Math: {
      Angle: {
        Between: (x1, y1, x2, y2) => Math.atan2(y2 - y1, x2 - x1)
      }
    }
  };
};

export class ProjectileManager {
  /**
   * 构造函数
   * @param {Phaser.Scene} scene - Phaser 场景实例
   */
  constructor(scene) {
    this.scene = scene;
    this.projectiles = [];
  }
  
  /**
   * 更新所有弹幕
   */
  update() {
    // 更新所有弹幕
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const projectile = this.projectiles[i];
      projectile.update();
      
      // 如果弹幕已被销毁，从数组中移除
      if (projectile.isDestroyed) {
        this.projectiles.splice(i, 1);
      }
    }
  }
  
  /**
   * 创建新弹幕
   * @param {number} x - 起始 X 坐标
   * @param {number} y - 起始 Y 坐标
   * @param {number} targetX - 目标 X 坐标
   * @param {number} targetY - 目标 Y 坐标
   * @returns {Projectile} 创建的弹幕对象
   */
  createProjectile(x, y, targetX, targetY) {
    const PhaserLib = getPhaser();
    
    // 计算从起点到目标的角度
    const angle = PhaserLib.Math.Angle.Between(x, y, targetX, targetY);
    
    // 计算速度向量
    const velocityX = Math.cos(angle) * GameConfig.PROJECTILE.SPEED;
    const velocityY = Math.sin(angle) * GameConfig.PROJECTILE.SPEED;
    
    // 创建弹幕
    const projectile = new Projectile(this.scene, x, y, velocityX, velocityY);
    this.projectiles.push(projectile);
    
    return projectile;
  }
  
  /**
   * 移除指定弹幕
   * @param {Projectile} projectile - 要移除的弹幕对象
   */
  removeProjectile(projectile) {
    const index = this.projectiles.indexOf(projectile);
    if (index > -1) {
      projectile.destroy();
      this.projectiles.splice(index, 1);
    }
  }
  
  /**
   * 获取所有弹幕的精灵数组（用于碰撞检测）
   * @returns {Array<Phaser.GameObjects.GameObject>} 精灵数组
   */
  getSprites() {
    return this.projectiles
      .filter(p => !p.isDestroyed && p.sprite)
      .map(p => p.sprite);
  }
  
  /**
   * 清除所有弹幕
   */
  clear() {
    for (const projectile of this.projectiles) {
      projectile.destroy();
    }
    this.projectiles = [];
  }
}
