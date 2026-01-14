/**
 * 敌人系统属性测试
 * Feature: cultivation-survivor-mvp
 * 使用 fast-check 进行基于属性的测试
 */

import { describe, it, expect, beforeEach } from '@jest/globals';
import fc from 'fast-check';
import { Enemy } from './Enemy.js';
import { EnemyManager } from '../managers/EnemyManager.js';
import { MockScene } from '../../test/mocks/phaser.mock.js';
import { GameConfig } from '../config.js';
import PhaserMock from '../../test/mocks/phaser.mock.js';

// 设置全局 Phaser 对象用于测试
global.Phaser = PhaserMock;

describe('Enemy System Property Tests', () => {
  let mockScene;
  
  beforeEach(() => {
    mockScene = new MockScene();
  });
  
  /**
   * 属性 3：敌人数量上限
   * Feature: cultivation-survivor-mvp, Property 3: 敌人数量上限
   * 验证需求：3.5
   * 
   * 对于任何游戏时刻，场景中存在的敌人数量应该不超过配置的最大值（50 个）
   */
  it('Property 3: Enemy count never exceeds maximum limit', () => {
    fc.assert(
      fc.property(
        // 生成随机的游戏时长（毫秒）
        fc.integer(0, 300000), // 0 到 5 分钟
        (gameDuration) => {
          const manager = new EnemyManager(mockScene);
          
          // 模拟游戏运行，每 100ms 更新一次
          const updateInterval = 100;
          let currentTime = 0;
          
          while (currentTime <= gameDuration) {
            manager.update(currentTime, 400, 300);
            
            // 验证敌人数量不超过上限
            if (manager.enemies.length > GameConfig.ENEMY.MAX_COUNT) {
              return false;
            }
            
            currentTime += updateInterval;
          }
          
          // 最终验证
          return manager.enemies.length <= GameConfig.ENEMY.MAX_COUNT;
        }
      ),
      { numRuns: 100 }
    );
  });
  
  /**
   * 属性 4：生成间隔递减
   * Feature: cultivation-survivor-mvp, Property 4: 生成间隔递减
   * 验证需求：3.3, 3.4
   * 
   * 对于任何游戏时间 t，如果 t > 60 秒，生成间隔应为 1 秒；
   * 如果 30 < t ≤ 60 秒，生成间隔应为 1.5 秒；
   * 如果 t ≤ 30 秒，生成间隔应为 2 秒
   */
  it('Property 4: Spawn interval decreases over time', () => {
    fc.assert(
      fc.property(
        // 生成随机的游戏时间（毫秒）
        fc.integer(0, 120000), // 0 到 2 分钟
        (gameTime) => {
          const manager = new EnemyManager(mockScene);
          
          // 更新生成间隔
          manager.updateSpawnInterval(gameTime);
          
          // 验证生成间隔符合预期
          if (gameTime > GameConfig.SPAWN.TIER_2_TIME) {
            // 超过 60 秒，应该是 1 秒间隔
            return manager.currentSpawnInterval === GameConfig.SPAWN.INTERVAL_TIER_2;
          } else if (gameTime > GameConfig.SPAWN.TIER_1_TIME) {
            // 30-60 秒之间，应该是 1.5 秒间隔
            return manager.currentSpawnInterval === GameConfig.SPAWN.INTERVAL_TIER_1;
          } else {
            // 0-30 秒，应该是 2 秒间隔
            return manager.currentSpawnInterval === GameConfig.SPAWN.INITIAL_INTERVAL;
          }
        }
      ),
      { numRuns: 100 }
    );
  });
  
  /**
   * 额外测试：验证敌人追击玩家
   */
  it('Property: Enemies move towards player', () => {
    fc.assert(
      fc.property(
        // 生成随机的敌人和玩家位置
        fc.integer(0, 800),  // enemy x
        fc.integer(0, 600),  // enemy y
        fc.integer(0, 800),  // player x
        fc.integer(0, 600),  // player y
        (enemyX, enemyY, playerX, playerY) => {
          // 跳过敌人和玩家位置相同的情况
          if (enemyX === playerX && enemyY === playerY) {
            return true;
          }
          
          const enemy = new Enemy(mockScene, enemyX, enemyY);
          
          // 更新敌人（追击玩家）
          enemy.update(playerX, playerY, 0);
          
          // 计算预期的移动方向
          const dx = playerX - enemyX;
          const dy = playerY - enemyY;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          // 归一化方向向量
          const expectedVelX = (dx / distance) * GameConfig.ENEMY.SPEED;
          const expectedVelY = (dy / distance) * GameConfig.ENEMY.SPEED;
          
          // 验证速度方向正确（允许小的浮点误差）
          const velX = enemy.sprite.body.velocity.x;
          const velY = enemy.sprite.body.velocity.y;
          
          const epsilon = 0.1;
          return (
            Math.abs(velX - expectedVelX) < epsilon &&
            Math.abs(velY - expectedVelY) < epsilon
          );
        }
      ),
      { numRuns: 100 }
    );
  });
  
  /**
   * 额外测试：验证敌人受伤后生命值减少
   */
  it('Property: Enemy health decreases when taking damage', () => {
    fc.assert(
      fc.property(
        // 生成随机的伤害值
        fc.integer(1, 50),
        (damage) => {
          const enemy = new Enemy(mockScene, 400, 300);
          const initialHealth = enemy.health;
          
          // 造成伤害
          const wasKilled = enemy.takeDamage(damage);
          
          // 如果伤害小于初始生命值，敌人应该还活着
          if (damage < initialHealth) {
            return !wasKilled && enemy.health === initialHealth - damage;
          } else {
            // 如果伤害大于等于初始生命值，敌人应该被击杀
            return wasKilled && enemy.health <= 0;
          }
        }
      ),
      { numRuns: 100 }
    );
  });
  
  /**
   * 额外测试：验证击退效果
   */
  it('Property: Knockback applies velocity away from source', () => {
    fc.assert(
      fc.property(
        // 生成随机的敌人和击退来源位置
        fc.integer(100, 700),  // enemy x
        fc.integer(100, 500),  // enemy y
        fc.integer(100, 700),  // source x
        fc.integer(100, 500),  // source y
        (enemyX, enemyY, sourceX, sourceY) => {
          // 跳过位置相同的情况
          if (enemyX === sourceX && enemyY === sourceY) {
            return true;
          }
          
          const enemy = new Enemy(mockScene, enemyX, enemyY);
          
          // 应用击退
          enemy.knockback(sourceX, sourceY, 0);
          
          // 验证敌人被标记为击退状态
          if (!enemy.isBeingKnockedBack) {
            return false;
          }
          
          // 计算预期的击退方向（远离来源）
          const dx = enemyX - sourceX;
          const dy = enemyY - sourceY;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          // 归一化方向向量
          const dirX = dx / distance;
          const dirY = dy / distance;
          
          // 获取实际速度方向
          const velX = enemy.sprite.body.velocity.x;
          const velY = enemy.sprite.body.velocity.y;
          const velMagnitude = Math.sqrt(velX * velX + velY * velY);
          
          if (velMagnitude === 0) {
            return false;
          }
          
          const actualDirX = velX / velMagnitude;
          const actualDirY = velY / velMagnitude;
          
          // 验证方向一致（允许小的浮点误差）
          const epsilon = 0.1;
          return (
            Math.abs(actualDirX - dirX) < epsilon &&
            Math.abs(actualDirY - dirY) < epsilon
          );
        }
      ),
      { numRuns: 100 }
    );
  });
  
  /**
   * 额外测试：验证敌人在屏幕边缘外生成
   */
  it('Property: Enemies spawn outside screen bounds', () => {
    fc.assert(
      fc.property(
        fc.integer(1, 20), // 生成数量
        (numSpawns) => {
          const manager = new EnemyManager(mockScene);
          
          for (let i = 0; i < numSpawns; i++) {
            const position = manager.getRandomSpawnPosition();
            
            // 验证位置在屏幕边缘外
            const isOutside = (
              position.x < 0 ||
              position.x > GameConfig.CANVAS_WIDTH ||
              position.y < 0 ||
              position.y > GameConfig.CANVAS_HEIGHT
            );
            
            if (!isOutside) {
              return false;
            }
          }
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
