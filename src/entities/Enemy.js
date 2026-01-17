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
    this.sprite = scene.physics.add.sprite(x, y, 'enemy');
    this.sprite.setDisplaySize(GameConfig.ENEMY.RADIUS * 2, GameConfig.ENEMY.RADIUS * 2);
    
    // scene.physics.add.existing(this.sprite);
    // this.sprite.body.setCircle(GameConfig.ENEMY.RADIUS);
    this.sprite.body.setCircle(this.sprite.width / 2);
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

    // Y-Sorting
    this.sprite.setDepth(this.sprite.y);
  }
  
  /**
   * 受到伤害
   * @param {number} amount - 伤害值
   * @returns {boolean} 是否被击杀
   */
  takeDamage(amount) {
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
      this.destroy();
      return true; // 返回是否被击杀
    }
    return false;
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
   * 播放淡出动画后销毁精灵
   */
  destroy() {
    // 播放淡出动画
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0,
      duration: GameConfig.VISUAL.FADE_OUT_DURATION,
      onComplete: () => {
        this.sprite.destroy();
      }
    });
  }
}
