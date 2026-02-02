/**
 * ProjectileManager 类
 * 管理所有弹幕的创建、更新和销毁
 */

import { Projectile } from '../entities/Projectile.js';
import { SpineProjectile } from '../entities/SpineProjectile.js';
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
    this.projectiles = [];          // 传统 Projectile 数组
    this.spineProjectiles = [];     // SpineProjectile 数组
  }
  
  /**
   * 更新所有弹幕
   * @param {number} time - 当前游戏时间
   */
  update(time) {
    // 获取敌人列表（用于追踪）
    const enemies = this.scene.enemyManager ? this.scene.enemyManager.getEnemies() : [];
    
    // 更新传统弹幕
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const projectile = this.projectiles[i];
      projectile.update(time);
      
      // 如果弹幕已被销毁，从数组中移除
      if (projectile.isDestroyed) {
        this.projectiles.splice(i, 1);
      }
    }
    
    // 更新 Spine 弹幕
    for (let i = this.spineProjectiles.length - 1; i >= 0; i--) {
      const projectile = this.spineProjectiles[i];
      projectile.update(time, enemies);
      
      // 如果弹幕已被销毁，从数组中移除
      if (projectile.isDestroyed) {
        this.spineProjectiles.splice(i, 1);
      }
    }
  }
  
  /**
   * 创建新弹幕（传统 Sprite 版本）
   * @param {number} x - 起始 X 坐标
   * @param {number} y - 起始 Y 坐标
   * @param {number} targetX - 目标 X 坐标
   * @param {number} targetY - 目标 Y 坐标
   * @param {object} config - 技能配置 (可选)
   * @returns {Projectile} 创建的弹幕对象
   */
  createProjectile(x, y, targetX, targetY, config = null) {
    const PhaserLib = getPhaser();
    
    // 计算从起点到目标的角度
    const angle = PhaserLib.Math.Angle.Between(x, y, targetX, targetY);
    
    // 使用配置的速度或默认速度
    const speed = config ? config.SPEED : GameConfig.PROJECTILE.SPEED;

    // 计算速度向量
    const velocityX = Math.cos(angle) * speed;
    const velocityY = Math.sin(angle) * speed;
    
    // 创建弹幕
    const projectile = new Projectile(this.scene, x, y, velocityX, velocityY, config);
    this.projectiles.push(projectile);
    
    return projectile;
  }
  
  /**
   * 创建 Spine 特效弹幕
   * @param {number} x - 起始 X 坐标
   * @param {number} y - 起始 Y 坐标
   * @param {number} targetX - 目标 X 坐标
   * @param {number} targetY - 目标 Y 坐标
   * @param {object} config - 弹幕配置
   * @returns {SpineProjectile} 创建的 Spine 弹幕对象
   */
  createSpineProjectile(x, y, targetX, targetY, config) {
    const projectile = new SpineProjectile(this.scene, x, y, targetX, targetY, config);
    this.spineProjectiles.push(projectile);
    
    // 设置碰撞检测 (Boss 子弹不与怪物碰撞)
    if (!config.isBossProjectile) {
        this.setupSpineProjectileCollision(projectile);
    }
    
    return projectile;
  }
  
  /**
   * 设置 Spine 弹幕的碰撞检测
   * @param {SpineProjectile} projectile 
   */
  setupSpineProjectileCollision(projectile) {
    const physicsBody = projectile.getPhysicsBody();
    if (!physicsBody || !this.scene.enemyManager) return;
    
    // 获取所有敌人精灵
    const enemies = this.scene.enemyManager.getEnemies();
    
    for (const enemy of enemies) {
      if (!enemy.active || !enemy.sprite) continue;
      
      // 添加重叠检测
      this.scene.physics.add.overlap(
        physicsBody,
        enemy.sprite,
        (projBody, enemySprite) => {
          this.handleSpineProjectileHit(projectile, enemy);
        },
        null,
        this
      );
    }
  }
  
  /**
   * 处理 Spine 弹幕命中敌人
   * @param {SpineProjectile} projectile 
   * @param {Enemy} enemy 
   */
  handleSpineProjectileHit(projectile, enemy) {
    if (projectile.isDestroyed || !enemy.active) return;
    
    const shouldDestroy = projectile.onHitEnemy(enemy);
    
    if (shouldDestroy) {
      projectile.destroy();
    }
  }
  
  /**
   * 移除指定弹幕
   * @param {Projectile|SpineProjectile} projectile - 要移除的弹幕对象
   */
  removeProjectile(projectile) {
    // 尝试在传统数组中移除
    let index = this.projectiles.indexOf(projectile);
    if (index > -1) {
      projectile.destroy();
      this.projectiles.splice(index, 1);
      return;
    }
    
    // 尝试在 Spine 数组中移除
    index = this.spineProjectiles.indexOf(projectile);
    if (index > -1) {
      projectile.destroy();
      this.spineProjectiles.splice(index, 1);
    }
  }
  
  /**
   * 获取所有弹幕的物理体数组（用于碰撞检测）
   * @returns {Array<Phaser.GameObjects.GameObject>} 物理体数组
   */
  getSprites() {
    const sprites = [];
    
    // 传统弹幕
    for (const p of this.projectiles) {
      if (!p.isDestroyed && p.sprite) {
        sprites.push(p.sprite);
      }
    }
    
    // Spine 弹幕
    for (const p of this.spineProjectiles) {
      if (!p.isDestroyed) {
        const body = p.getPhysicsBody();
        if (body) {
          sprites.push(body);
        }
      }
    }
    
    return sprites;
  }
  
  /**
   * 获取所有 Spine 弹幕
   * @returns {Array<SpineProjectile>}
   */
  getSpineProjectiles() {
    return this.spineProjectiles.filter(p => !p.isDestroyed);
  }
  
  /**
   * 清除所有弹幕
   */
  clear() {
    for (const projectile of this.projectiles) {
      projectile.destroy();
    }
    this.projectiles = [];
    
    for (const projectile of this.spineProjectiles) {
      projectile.destroy();
    }
    this.spineProjectiles = [];
  }
}
