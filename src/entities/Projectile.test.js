/**
 * 弹幕系统属性测试
 * Feature: cultivation-survivor-mvp
 * 使用 fast-check 进行基于属性的测试
 */

import { describe, it, expect, beforeEach } from '@jest/globals';
import fc from 'fast-check';
import { Projectile } from './Projectile.js';
import { ProjectileManager } from '../managers/ProjectileManager.js';
import { MockScene } from '../../test/mocks/phaser.mock.js';

describe('Projectile System Property Tests', () => {
  let mockScene;
  
  beforeEach(() => {
    mockScene = new MockScene();
  });
  
  /**
   * 属性 2：弹幕生命周期
   * Feature: cultivation-survivor-mvp, Property 2: 弹幕生命周期
   * 验证需求：2.4
   * 
   * 对于任何发射的弹幕，当它飞出屏幕边界时应该被销毁，不应该存在于游戏世界中
   */
  it('Property 2: Projectiles are destroyed when out of bounds', () => {
    fc.assert(
      fc.property(
        // 生成随机的弹幕起始位置（在屏幕内）
        fc.integer(100, 700),  // x position
        fc.integer(100, 500),  // y position
        // 生成随机的速度（足够大以确保飞出屏幕）
        fc.integer(-1000, 1000),  // velocityX
        fc.integer(-1000, 1000),  // velocityY
        (startX, startY, velocityX, velocityY) => {
          // 跳过速度为0的情况（弹幕不会移动）
          if (velocityX === 0 && velocityY === 0) {
            return true;
          }
          
          // 创建弹幕
          const projectile = new Projectile(
            mockScene,
            startX,
            startY,
            velocityX,
            velocityY
          );
          
          // 模拟弹幕飞行直到飞出边界
          const maxIterations = 1000;
          let iterations = 0;
          
          while (!projectile.isOutOfBounds() && iterations < maxIterations) {
            // 模拟物理更新（简化版）
            projectile.sprite.x += velocityX * 0.016; // 假设 60fps
            projectile.sprite.y += velocityY * 0.016;
            iterations++;
          }
          
          // 如果弹幕飞出边界
          if (projectile.isOutOfBounds()) {
            // 调用 update 方法，应该触发销毁
            projectile.update();
            
            // 验证弹幕已被标记为销毁
            return projectile.isDestroyed === true;
          }
          
          // 如果在最大迭代次数内没有飞出边界，测试通过
          // （这种情况下速度太小，弹幕还在屏幕内）
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
  
  /**
   * 额外测试：验证弹幕在边界内时不会被销毁
   */
  it('Property 2a: Projectiles are not destroyed when within bounds', () => {
    fc.assert(
      fc.property(
        // 生成随机的弹幕位置（确保在屏幕内）
        fc.integer(50, 750),   // x position
        fc.integer(50, 550),   // y position
        // 生成较小的速度（确保短时间内不会飞出屏幕）
        fc.integer(-50, 50),   // velocityX
        fc.integer(-50, 50),   // velocityY
        (x, y, velocityX, velocityY) => {
          // 创建弹幕
          const projectile = new Projectile(
            mockScene,
            x,
            y,
            velocityX,
            velocityY
          );
          
          // 如果弹幕在边界内
          if (!projectile.isOutOfBounds()) {
            // 调用 update 方法
            projectile.update();
            
            // 验证弹幕未被销毁
            return projectile.isDestroyed === false;
          }
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
  
  /**
   * 额外测试：验证 ProjectileManager 正确管理弹幕生命周期
   */
  it('Property 2b: ProjectileManager removes destroyed projectiles', () => {
    fc.assert(
      fc.property(
        // 生成随机数量的弹幕
        fc.integer(1, 10),
        (numProjectiles) => {
          const manager = new ProjectileManager(mockScene);
          
          // 创建多个弹幕
          for (let i = 0; i < numProjectiles; i++) {
            manager.createProjectile(400, 300, 800, 600);
          }
          
          const initialCount = manager.projectiles.length;
          
          // 验证初始数量正确
          if (initialCount !== numProjectiles) {
            return false;
          }
          
          // 手动将所有弹幕移到边界外
          manager.projectiles.forEach(p => {
            p.sprite.x = 1000; // 超出边界
            p.sprite.y = 1000;
          });
          
          // 更新管理器（应该销毁所有弹幕）
          manager.update();
          
          // 验证所有弹幕都被移除
          return manager.projectiles.length === 0;
        }
      ),
      { numRuns: 100 }
    );
  });
});
