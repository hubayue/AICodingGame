/**
 * CollisionManager 属性测试
 * 使用 fast-check 进行基于属性的测试
 * 
 * Feature: cultivation-survivor-mvp
 * 验证碰撞系统的正确性属性
 */

import { describe, it, expect, beforeEach } from '@jest/globals';
import fc from 'fast-check';
import { CollisionManager } from './CollisionManager.js';
import { Player } from '../entities/Player.js';
import { Enemy } from '../entities/Enemy.js';
import { Projectile } from '../entities/Projectile.js';
import { GameConfig } from '../config.js';

/**
 * 创建模拟的 Phaser 场景
 */
function createMockScene() {
  const tweens = [];
  
  return {
    add: {
      circle(x, y, radius, color) {
        return {
          x, y, radius, color,
          alpha: 1,
          body: {
            velocity: { x: 0, y: 0 },
            setVelocity(vx, vy) {
              this.velocity.x = vx;
              this.velocity.y = vy;
            },
            setCollideWorldBounds(value) {},
            setCircle(radius) {}
          },
          destroy() {
            this.destroyed = true;
          }
        };
      },
      triangle(x, y, x1, y1, x2, y2, x3, y3, color) {
        return {
          x, y,
          alpha: 1,
          rotation: 0,
          setRotation(angle) {
            this.rotation = angle;
            return this;
          },
          setPosition(x, y) {
            this.x = x;
            this.y = y;
            return this;
          },
          destroy() {
            this.destroyed = true;
          }
        };
      }
    },
    physics: {
      add: {
        existing(sprite) {
          return sprite;
        }
      },
      overlap(sprite1, sprite2) {
        // 简单的圆形碰撞检测
        const dx = sprite1.x - sprite2.x;
        const dy = sprite1.y - sprite2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const minDistance = (sprite1.radius || 0) + (sprite2.radius || 0);
        return distance < minDistance;
      },
      world: {
        bounds: {
          x: 0,
          y: 0,
          width: GameConfig.CANVAS_WIDTH,
          height: GameConfig.CANVAS_HEIGHT
        }
      }
    },
    tweens: {
      add(config) {
        tweens.push(config);
        // 立即执行 onComplete 回调（用于测试）
        if (config.onComplete) {
          setTimeout(() => config.onComplete(), 0);
        }
      }
    }
  };
}

/**
 * 创建模拟的游戏状态管理器
 */
function createMockGameStateManager() {
  return {
    kills: 0,
    addKill() {
      this.kills++;
    }
  };
}

/**
 * 创建模拟的敌人管理器
 */
function createMockEnemyManager(scene) {
  return {
    enemies: [],
    removeEnemy(enemy) {
      const index = this.enemies.indexOf(enemy);
      if (index > -1) {
        this.enemies.splice(index, 1);
      }
    }
  };
}

/**
 * 创建模拟的弹幕管理器
 */
function createMockProjectileManager(scene) {
  return {
    projectiles: [],
    removeProjectile(projectile) {
      const index = this.projectiles.indexOf(projectile);
      if (index > -1) {
        this.projectiles.splice(index, 1);
      }
    }
  };
}

describe('CollisionManager Property Tests', () => {
  let scene;
  let player;
  let enemyManager;
  let projectileManager;
  let gameStateManager;
  let collisionManager;
  
  beforeEach(() => {
    scene = createMockScene();
    player = new Player(scene, 400, 300);
    enemyManager = createMockEnemyManager(scene);
    projectileManager = createMockProjectileManager(scene);
    gameStateManager = createMockGameStateManager();
    collisionManager = new CollisionManager(
      scene,
      player,
      enemyManager,
      projectileManager,
      gameStateManager
    );
  });
  
  /**
   * 属性 5：伤害导致生命值减少
   * Feature: cultivation-survivor-mvp, Property 5: 伤害导致生命值减少
   * 验证需求：5.2, 6.2
   */
  describe('Property 5: Damage causes health reduction', () => {
    it('should reduce health by damage amount for any damage value', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 100 }), // 随机伤害值
          (damageAmount) => {
            // 重置玩家状态
            const testScene = createMockScene();
            const testPlayer = new Player(testScene, 400, 300);
            const initialHealth = testPlayer.health;
            
            // 对玩家造成伤害
            testPlayer.takeDamage(damageAmount, 0);
            
            // 验证生命值减少
            const expectedHealth = Math.max(0, initialHealth - damageAmount);
            return testPlayer.health === expectedHealth;
          }
        ),
        { numRuns: 100 }
      );
    });
    
    it('should reduce enemy health by projectile damage', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 50 }), // 随机弹幕伤害
          fc.integer({ min: 10, max: 100 }), // 随机敌人初始生命值
          (projectileDamage, enemyHealth) => {
            const testScene = createMockScene();
            const testEnemy = new Enemy(testScene, 500, 300);
            testEnemy.health = enemyHealth;
            
            const initialHealth = testEnemy.health;
            const isKilled = testEnemy.takeDamage(projectileDamage);
            
            // 验证生命值减少或敌人被击杀
            if (initialHealth <= projectileDamage) {
              return isKilled === true;
            } else {
              return testEnemy.health === initialHealth - projectileDamage && !isKilled;
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });
  
  /**
   * 属性 7：无敌时间内免疫伤害
   * Feature: cultivation-survivor-mvp, Property 7: 无敌时间内免疫伤害
   * 验证需求：6.4
   */
  describe('Property 7: Invincibility prevents damage', () => {
    it('should not take damage during invincibility period', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 50 }), // 随机伤害值
          fc.integer({ min: 0, max: 400 }), // 随机时间（在无敌时间内）
          (damageAmount, timeOffset) => {
            const testScene = createMockScene();
            const testPlayer = new Player(testScene, 400, 300);
            
            // 触发第一次伤害，进入无敌状态
            const firstDamageTime = 1000;
            testPlayer.takeDamage(10, firstDamageTime);
            const healthAfterFirstDamage = testPlayer.health;
            
            // 在无敌时间内尝试造成第二次伤害
            const secondDamageTime = firstDamageTime + timeOffset;
            testPlayer.updateInvincibility(secondDamageTime);
            testPlayer.takeDamage(damageAmount, secondDamageTime);
            
            // 如果还在无敌时间内，生命值不应该改变
            if (secondDamageTime < firstDamageTime + GameConfig.PLAYER.INVINCIBILITY_DURATION) {
              return testPlayer.health === healthAfterFirstDamage;
            }
            // 如果无敌时间已过，生命值应该减少
            return testPlayer.health === Math.max(0, healthAfterFirstDamage - damageAmount);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
  
  /**
   * 属性 8：碰撞触发伤害
   * Feature: cultivation-survivor-mvp, Property 8: 碰撞触发伤害
   * 验证需求：5.1, 5.5
   */
  describe('Property 8: Collision triggers damage', () => {
    it('should trigger damage when projectile collides with enemy', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 100, max: 700 }), // 敌人 X 坐标
          fc.integer({ min: 100, max: 500 }), // 敌人 Y 坐标
          (enemyX, enemyY) => {
            const testScene = createMockScene();
            const testEnemyManager = createMockEnemyManager(testScene);
            const testProjectileManager = createMockProjectileManager(testScene);
            const testGameStateManager = createMockGameStateManager();
            
            // 创建敌人
            const enemy = new Enemy(testScene, enemyX, enemyY);
            testEnemyManager.enemies.push(enemy);
            const initialHealth = enemy.health;
            
            // 创建弹幕（在敌人位置，确保碰撞）
            const projectile = new Projectile(testScene, enemyX, enemyY, 100, 0);
            testProjectileManager.projectiles.push(projectile);
            
            // 创建碰撞管理器
            const testCollisionManager = new CollisionManager(
              testScene,
              player,
              testEnemyManager,
              testProjectileManager,
              testGameStateManager
            );
            
            // 触发碰撞检测
            testCollisionManager.update(0);
            
            // 验证伤害被触发
            // 敌人生命值应该减少或被击杀
            const damageDealt = initialHealth - enemy.health >= projectile.damage || 
                               testGameStateManager.kills > 0;
            
            // 弹幕应该被销毁
            const projectileDestroyed = projectile.isDestroyed;
            
            return damageDealt && projectileDestroyed;
          }
        ),
        { numRuns: 100 }
      );
    });
    
    it('should trigger damage when player collides with enemy', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 5 }), // 碰撞次数
          (collisionCount) => {
            const testScene = createMockScene();
            const testPlayer = new Player(testScene, 400, 300);
            const testEnemyManager = createMockEnemyManager(testScene);
            const testProjectileManager = createMockProjectileManager(testScene);
            const testGameStateManager = createMockGameStateManager();
            
            const initialHealth = testPlayer.health;
            
            // 创建敌人（在玩家位置，确保碰撞）
            const enemy = new Enemy(testScene, 400, 300);
            testEnemyManager.enemies.push(enemy);
            
            // 创建碰撞管理器
            const testCollisionManager = new CollisionManager(
              testScene,
              testPlayer,
              testEnemyManager,
              testProjectileManager,
              testGameStateManager
            );
            
            // 触发多次碰撞
            let currentTime = 0;
            let actualCollisions = 0;
            
            for (let i = 0; i < collisionCount; i++) {
              // 更新无敌状态
              testPlayer.updateInvincibility(currentTime);
              
              // 只有在非无敌状态时才会造成伤害
              const wasInvincible = testPlayer.isInvincible;
              
              // 触发碰撞检测
              testCollisionManager.update(currentTime);
              
              // 如果不是无敌状态，计数实际碰撞
              if (!wasInvincible) {
                actualCollisions++;
              }
              
              // 增加时间以超过无敌时间
              currentTime += GameConfig.PLAYER.INVINCIBILITY_DURATION + 100;
            }
            
            // 验证玩家受到伤害（基于实际碰撞次数）
            const expectedDamage = GameConfig.ENEMY.DAMAGE * actualCollisions;
            const expectedHealth = Math.max(0, initialHealth - expectedDamage);
            
            return testPlayer.health === expectedHealth;
          }
        ),
        { numRuns: 100 }
      );
    });
  });
  
  /**
   * 属性 9：碰撞后弹幕销毁
   * Feature: cultivation-survivor-mvp, Property 9: 碰撞后弹幕销毁
   * 验证需求：5.4
   */
  describe('Property 9: Projectile destroyed after collision', () => {
    it('should destroy projectile after hitting enemy', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 100, max: 700 }), // 敌人 X 坐标
          fc.integer({ min: 100, max: 500 }), // 敌人 Y 坐标
          fc.integer({ min: 1, max: 5 }), // 弹幕数量
          (enemyX, enemyY, projectileCount) => {
            const testScene = createMockScene();
            const testEnemyManager = createMockEnemyManager(testScene);
            const testProjectileManager = createMockProjectileManager(testScene);
            const testGameStateManager = createMockGameStateManager();
            
            // 创建敌人
            const enemy = new Enemy(testScene, enemyX, enemyY);
            enemy.health = 1000; // 高生命值确保不会被击杀
            testEnemyManager.enemies.push(enemy);
            
            // 创建多个弹幕（都在敌人位置）
            const projectiles = [];
            for (let i = 0; i < projectileCount; i++) {
              const projectile = new Projectile(testScene, enemyX, enemyY, 100, 0);
              projectiles.push(projectile);
              testProjectileManager.projectiles.push(projectile);
            }
            
            // 创建碰撞管理器
            const testCollisionManager = new CollisionManager(
              testScene,
              player,
              testEnemyManager,
              testProjectileManager,
              testGameStateManager
            );
            
            // 触发碰撞检测
            testCollisionManager.update(0);
            
            // 验证所有弹幕都被销毁
            return projectiles.every(p => p.isDestroyed);
          }
        ),
        { numRuns: 100 }
      );
    });
    
    it('should remove projectile from manager after collision', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 100, max: 700 }), // 敌人 X 坐标
          fc.integer({ min: 100, max: 500 }), // 敌人 Y 坐标
          (enemyX, enemyY) => {
            const testScene = createMockScene();
            const testEnemyManager = createMockEnemyManager(testScene);
            const testProjectileManager = createMockProjectileManager(testScene);
            const testGameStateManager = createMockGameStateManager();
            
            // 创建敌人
            const enemy = new Enemy(testScene, enemyX, enemyY);
            enemy.health = 1000;
            testEnemyManager.enemies.push(enemy);
            
            // 创建弹幕
            const projectile = new Projectile(testScene, enemyX, enemyY, 100, 0);
            testProjectileManager.projectiles.push(projectile);
            const initialCount = testProjectileManager.projectiles.length;
            
            // 创建碰撞管理器
            const testCollisionManager = new CollisionManager(
              testScene,
              player,
              testEnemyManager,
              testProjectileManager,
              testGameStateManager
            );
            
            // 触发碰撞检测
            testCollisionManager.update(0);
            
            // 验证弹幕从管理器中移除
            return testProjectileManager.projectiles.length === initialCount - 1;
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
