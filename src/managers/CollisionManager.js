/**
 * CollisionManager 类
 * 管理游戏中所有的碰撞检测和碰撞响应
 */

import { GameConfig } from '../config.js';

export class CollisionManager {
  /**
   * 构造函数
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {Player} player - 玩家实例
   * @param {EnemyManager} enemyManager - 敌人管理器
   * @param {ProjectileManager} projectileManager - 弹幕管理器
   * @param {GameStateManager} gameStateManager - 游戏状态管理器
   */
  constructor(scene, player, enemyManager, projectileManager, gameStateManager) {
    this.scene = scene;
    this.player = player;
    this.enemyManager = enemyManager;
    this.projectileManager = projectileManager;
    this.gameStateManager = gameStateManager;
    
    // 设置碰撞检测
    this.setupCollisions();
  }
  
  /**
   * 设置 Phaser 物理碰撞检测
   * 注意：由于敌人和弹幕是动态创建的，我们在 update 方法中手动处理碰撞检测
   */
  setupCollisions() {
    // 碰撞检测在 update 方法中手动处理
  }
  
  /**
   * 更新碰撞检测（每帧调用）
   * @param {number} time - 当前游戏时间
   */
  update(time) {
    // 检测弹幕与敌人的碰撞
    this.checkProjectileEnemyCollisions(time);
    
    // 检测玩家与敌人的碰撞
    this.checkPlayerEnemyCollisions(time);
  }
  
  /**
   * 检测弹幕与敌人的碰撞
   * @param {number} time - 当前游戏时间
   */
  checkProjectileEnemyCollisions(time) {
    const projectiles = this.projectileManager.projectiles;
    const enemies = this.enemyManager.enemies;
    
    // 遍历所有弹幕和敌人，检测碰撞
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const projectile = projectiles[i];
      
      if (projectile.isDestroyed) {
        continue;
      }
      
      for (let j = enemies.length - 1; j >= 0; j--) {
        const enemy = enemies[j];
        
        // 使用 Phaser 的碰撞检测
        if (this.scene.physics.overlap(projectile.sprite, enemy.sprite)) {
          this.handleProjectileEnemyCollision(projectile, enemy, time);
          break; // 弹幕已销毁，跳出内层循环
        }
      }
    }
  }
  
  /**
   * 检测玩家与敌人的碰撞
   * @param {number} time - 当前游戏时间
   */
  checkPlayerEnemyCollisions(time) {
    const enemies = this.enemyManager.enemies;
    
    // 遍历所有敌人，检测与玩家的碰撞
    for (const enemy of enemies) {
      if (this.scene.physics.overlap(this.player.sprite, enemy.sprite)) {
        this.handlePlayerEnemyCollision(this.player, enemy, time);
      }
    }
  }
  
  /**
   * 处理弹幕与敌人的碰撞
   * @param {Projectile} projectile - 弹幕实例
   * @param {Enemy} enemy - 敌人实例
   * @param {number} time - 当前游戏时间
   */
  handleProjectileEnemyCollision(projectile, enemy, time) {
    // 对敌人造成伤害
    const isKilled = enemy.takeDamage(projectile.damage);
    
    // 销毁弹幕
    projectile.destroy();
    this.projectileManager.removeProjectile(projectile);
    
    // 如果敌人被击杀，增加击杀数并从管理器中移除
    if (isKilled) {
      if (this.gameStateManager) {
        this.gameStateManager.addKill();
      }
      this.enemyManager.removeEnemy(enemy);
    }
  }
  
  /**
   * 处理玩家与敌人的碰撞
   * @param {Player} player - 玩家实例
   * @param {Enemy} enemy - 敌人实例
   * @param {number} time - 当前游戏时间
   */
  handlePlayerEnemyCollision(player, enemy, time) {
    // 检查玩家是否处于无敌状态
    if (player.isInvincible) {
      return;
    }
    
    // 对玩家造成伤害
    player.takeDamage(GameConfig.ENEMY.DAMAGE, time);
    
    // 击退敌人
    enemy.knockback(player.sprite.x, player.sprite.y, time);
  }
}
