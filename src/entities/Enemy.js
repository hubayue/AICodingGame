/**
 * Enemy 类
 * 表示追击玩家的敌对妖兽单位
 */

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

export class Enemy {
  /**
   * 构造函数
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {number} x - 初始 X 坐标
   * @param {number} y - 初始 Y 坐标
   */
  constructor(scene, x, y) {
    this.scene = scene;
    this.health = GameConfig.ENEMY.HEALTH;
    this.isBeingKnockedBack = false;
    this.knockbackEndTime = 0;
    
    // 创建精灵
    // this.sprite = scene.add.circle(x, y, GameConfig.ENEMY.RADIUS, GameConfig.ENEMY.COLOR);
    this.sprite = scene.physics.add.sprite(x, y, 'enemy_run');
    
    // 调整大小 (原图很大 800x516)
    // 目标高度大约 60 像素
    const targetHeight = 60;
    const scale = targetHeight / this.sprite.height;
    this.sprite.setScale(scale);
    
    // 设置锚点为底部中心，确保不同动画切换时脚底对齐
    this.sprite.setOrigin(0.5, 1);
    
    // 播放跑步动画
    this.sprite.play('enemy_run');
    
    // scene.physics.add.existing(this.sprite);
    // 设定碰撞半径 (保持 GameConfig 的数值，反向计算需要的 unscaled radius)
    const unscaledRadius = GameConfig.ENEMY.RADIUS / scale;
    // 碰撞体底部对齐
    const offsetX = (this.sprite.width - unscaledRadius * 2) / 2;
    const offsetY = this.sprite.height - unscaledRadius * 2;
    
    this.sprite.body.setCircle(unscaledRadius, offsetX, offsetY);
  }
  
  /**
   * 检查敌人是否存活/活跃
   */
  get active() {
      return this.sprite && this.sprite.active;
  }
  
  /**
   * 更新敌人状态
   * @param {number} playerX - 玩家 X 坐标
   * @param {number} playerY - 玩家 Y 坐标
   * @param {number} time - 当前游戏时间
   */
  update(playerX, playerY, time) {
    // 如果死亡或未激活，不更新
    if (this.health <= 0 || !this.active) return;

    // 如果正在被击退，检查击退是否结束
    if (this.isBeingKnockedBack) {
      if (time >= this.knockbackEndTime) {
        this.isBeingKnockedBack = false;
      } else {
        // 击退期间不追击玩家
        return;
      }
    }
    
    const PhaserLib = getPhaser();
    
    // 计算追击玩家的角度
    const angle = PhaserLib.Math.Angle.Between(
      this.sprite.x, this.sprite.y,
      playerX, playerY
    );
    
    // 设置速度向量
    this.sprite.body.setVelocity(
      Math.cos(angle) * GameConfig.ENEMY.SPEED,
      Math.sin(angle) * GameConfig.ENEMY.SPEED
    );
    
    // 面向处理
    if (this.sprite.body.velocity.x > 0) {
        this.sprite.setFlipX(false); // 向右移动，不翻转 (原图朝右)
    } else if (this.sprite.body.velocity.x < 0) {
        this.sprite.setFlipX(true); // 向左移动，翻转 (原图朝右)
    }

    // Y-Sorting
    this.sprite.setDepth(this.sprite.y);

    // 确保跑步动画循环播放 (防止被其他状态打断后未恢复)
    if (!this.isBeingKnockedBack && this.health > 0) {
        this.sprite.play('enemy_run', true);
    }
  }
  
  /**
   * 受到伤害
   * @param {number} amount - 伤害值
   * @returns {boolean} 是否被击杀
   */
  takeDamage(amount) {
    // 如果已经死亡，不再受到伤害
    if (this.health <= 0) return false;

    this.health -= amount;
    
    // 受击闪白效果
    // 纯色图片 setTint(0xffffff) 可能不会变白，因为 tint 是乘法混合
    // 使用 setTintFill(0xffffff) 可以强制填充白色
    this.sprite.setTintFill(0xffffff);
    this.scene.time.delayedCall(100, () => {
        if (this.sprite && this.sprite.active) {
            this.sprite.clearTint();
        }
    });

    if (this.health <= 0) {
      this.playDeathAnimation();
      return true; // 返回是否被击杀
    }
    return false;
  }
  
  /**
   * 播放死亡动画并销毁
   */
  playDeathAnimation() {
      // 停止移动和碰撞
      if (this.sprite.body) {
          this.sprite.body.stop();
          this.sprite.body.checkCollision.none = true;
      }
      
      // 播放死亡动画
      this.sprite.play('enemy_die');
      
      // 动画结束时销毁
      this.sprite.once('animationcomplete', () => {
          this.destroy();
      });
  }
  
  /**
   * 击退效果
   * @param {number} fromX - 击退来源 X 坐标
   * @param {number} fromY - 击退来源 Y 坐标
   * @param {number} time - 当前游戏时间
   */
  knockback(fromX, fromY, time) {
    const PhaserLib = getPhaser();
    
    // 计算击退方向（远离来源）
    const angle = PhaserLib.Math.Angle.Between(
      fromX, fromY,
      this.sprite.x, this.sprite.y
    );
    
    // 计算击退目标位置
    const targetX = this.sprite.x + Math.cos(angle) * GameConfig.ENEMY.KNOCKBACK_DISTANCE;
    const targetY = this.sprite.y + Math.sin(angle) * GameConfig.ENEMY.KNOCKBACK_DISTANCE;
    
    // 标记为击退状态
    this.isBeingKnockedBack = true;
    this.knockbackEndTime = time + 200; // 击退持续 200ms
    
    // 应用击退速度
    const knockbackSpeed = GameConfig.ENEMY.KNOCKBACK_DISTANCE / 0.2; // 200ms 内完成击退
    this.sprite.body.setVelocity(
      Math.cos(angle) * knockbackSpeed,
      Math.sin(angle) * knockbackSpeed
    );
  }
  
  /**
   * 销毁敌人
   */
  destroy() {
    if (this.sprite) {
        this.sprite.destroy();
        this.sprite = null;
    }
  }
}
